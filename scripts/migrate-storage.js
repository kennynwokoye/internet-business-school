const admin = require('firebase-admin');
const { createClient } = require('@supabase/supabase-js');
const fs = require('fs');
const path = require('path');
const axios = require('axios');

// Initialize Firebase Admin
const serviceAccount = {
  "type": "service_account",
  "project_id": "ibs-launchpad",
  "private_key_id": process.env.FIREBASE_ADMIN_PRIVATE_KEY_ID,
  "private_key": process.env.FIREBASE_ADMIN_PRIVATE_KEY?.replace(/\\n/g, '\n'),
  "client_email": "firebase-adminsdk-fbsvc@ibs-launchpad.iam.gserviceaccount.com",
  "client_id": process.env.FIREBASE_ADMIN_CLIENT_ID,
  "auth_uri": "https://accounts.google.com/o/oauth2/auth",
  "token_uri": "https://oauth2.googleapis.com/token",
  "auth_provider_x509_cert_url": "https://www.googleapis.com/oauth2/v1/certs",
  "client_x509_cert_url": "https://www.googleapis.com/service_accounts/v1/metadata/x509/firebase-adminsdk-fbsvc%40ibs-launchpad.iam.gserviceaccount.com"
};

admin.initializeApp({
  credential: admin.credential.cert(serviceAccount),
  storageBucket: 'ibs-launchpad.firebasestorage.app'
});

// Initialize Supabase
const supabaseUrl = process.env.SUPABASE_URL;
const supabaseServiceKey = process.env.SUPABASE_SERVICE_ROLE_KEY;

if (!supabaseUrl || !supabaseServiceKey) {
  console.error('Missing Supabase configuration');
  process.exit(1);
}

const supabase = createClient(supabaseUrl, supabaseServiceKey, {
  auth: {
    autoRefreshToken: false,
    persistSession: false,
  },
});

const firebaseBucket = admin.storage().bucket();

async function downloadAndUploadFile(firebaseFile, supabasePath) {
  try {
    // Download from Firebase
    const [buffer] = await firebaseFile.download();
    
    // Get file metadata
    const [metadata] = await firebaseFile.getMetadata();
    const contentType = metadata.contentType || 'application/octet-stream';
    
    console.log(`  Downloading ${firebaseFile.name} (${formatBytes(buffer.length)})`);
    
    // Upload to Supabase
    const { data, error } = await supabase.storage
      .from('course-materials')
      .upload(supabasePath, buffer, {
        contentType: contentType,
        upsert: true
      });
    
    if (error) {
      throw error;
    }
    
    // Get public URL
    const { data: urlData } = supabase.storage
      .from('course-materials')
      .getPublicUrl(supabasePath);
    
    return {
      originalPath: firebaseFile.name,
      newPath: supabasePath,
      newUrl: urlData.publicUrl,
      size: buffer.length,
      contentType: contentType
    };
  } catch (error) {
    console.error(`  Error migrating ${firebaseFile.name}:`, error.message);
    return null;
  }
}

async function migrateStorageFiles() {
  console.log('Starting Firebase Storage to Supabase Storage migration...\n');
  
  try {
    // Get all files from Firebase Storage
    const [files] = await firebaseBucket.getFiles();
    
    console.log(`Found ${files.length} files in Firebase Storage\n`);
    
    const migrations = [];
    let migrated = 0;
    let failed = 0;
    
    for (const file of files) {
      const fileName = file.name;
      
      // Skip system files
      if (fileName.startsWith('.') || fileName.includes('/__')) {
        continue;
      }
      
      // Determine new path structure
      let newPath = fileName;
      
      // Map Firebase paths to Supabase paths
      if (fileName.startsWith('users/')) {
        // Profile images: users/{userId}/profile/{file} -> profile-images/{userId}/{file}
        const parts = fileName.split('/');
        if (parts.length >= 3 && parts[2] === 'profile') {
          newPath = `profile-images/${parts[1]}/${parts.slice(3).join('/')}`;
        }
      } else if (fileName.startsWith('courses/')) {
        // Course files: courses/{courseId}/{...} -> course-materials/{courseId}/{...}
        newPath = fileName.replace('courses/', 'course-materials/');
      } else if (fileName.startsWith('certificates/')) {
        // Certificates: keep the same structure
        newPath = fileName;
      } else {
        // Other files: put in misc folder
        newPath = `misc/${fileName}`;
      }
      
      console.log(`Migrating: ${fileName} -> ${newPath}`);
      
      const result = await downloadAndUploadFile(file, newPath);
      
      if (result) {
        migrations.push(result);
        migrated++;
        console.log(`  ✓ Success`);
      } else {
        failed++;
        console.log(`  ✗ Failed`);
      }
      
      console.log(''); // Empty line for readability
    }
    
    // Save migration log
    const migrationLog = {
      timestamp: new Date().toISOString(),
      totalFiles: files.length,
      migrated: migrated,
      failed: failed,
      migrations: migrations
    };
    
    const logPath = path.join(__dirname, '../data/storage-migration-log.json');
    fs.writeFileSync(logPath, JSON.stringify(migrationLog, null, 2));
    
    console.log('\n✓ Storage migration completed!');
    console.log(`  Total files: ${files.length}`);
    console.log(`  Migrated: ${migrated}`);
    console.log(`  Failed: ${failed}`);
    console.log(`  Migration log: ${logPath}`);
    
    // Generate URL update queries
    if (migrations.length > 0) {
      await generateUpdateQueries(migrations);
    }
    
  } catch (error) {
    console.error('Error in storage migration:', error);
    process.exit(1);
  }
}

async function generateUpdateQueries(migrations) {
  console.log('\nGenerating database update queries...');
  
  const updates = [];
  
  // Update user profile images
  for (const migration of migrations) {
    if (migration.newPath.startsWith('profile-images/')) {
      const userId = migration.newPath.split('/')[1];
      updates.push({
        table: 'users',
        column: 'profile_image_url',
        condition: `id = '${userId}'`,
        newValue: migration.newUrl
      });
    }
    
    // Update course thumbnails
    if (migration.newPath.startsWith('course-materials/') && 
        (migration.originalPath.includes('thumbnail') || migration.originalPath.includes('thumb'))) {
      const courseId = migration.newPath.split('/')[1];
      updates.push({
        table: 'courses',
        column: 'thumbnail_url',
        condition: `course_id = '${courseId}'`,
        newValue: migration.newUrl
      });
    }
  }
  
  // Generate SQL update statements
  const sqlUpdates = updates.map(update => 
    `UPDATE ${update.table} SET ${update.column} = '${update.newValue}' WHERE ${update.condition};`
  );
  
  if (sqlUpdates.length > 0) {
    const sqlPath = path.join(__dirname, '../data/storage-url-updates.sql');
    fs.writeFileSync(sqlPath, sqlUpdates.join('\n'));
    console.log(`  Generated ${sqlUpdates.length} SQL update statements: ${sqlPath}`);
    
    // Execute updates
    console.log('\nExecuting URL updates...');
    for (const update of updates) {
      try {
        const { error } = await supabase
          .from(update.table)
          .update({ [update.column]: update.newValue })
          .eq(update.condition.split(' = ')[0], update.condition.split("'")[1]);
        
        if (error) {
          console.error(`  Error updating ${update.table}:`, error);
        } else {
          console.log(`  ✓ Updated ${update.table}.${update.column}`);
        }
      } catch (error) {
        console.error(`  Error executing update:`, error);
      }
    }
  }
}

function formatBytes(bytes, decimals = 2) {
  if (bytes === 0) return '0 Bytes';
  
  const k = 1024;
  const dm = decimals < 0 ? 0 : decimals;
  const sizes = ['Bytes', 'KB', 'MB', 'GB', 'TB', 'PB', 'EB', 'ZB', 'YB'];
  
  const i = Math.floor(Math.log(bytes) / Math.log(k));
  
  return parseFloat((bytes / Math.pow(k, i)).toFixed(dm)) + ' ' + sizes[i];
}

// Run migration
migrateStorageFiles().catch(console.error);