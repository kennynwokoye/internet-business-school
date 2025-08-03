const admin = require('firebase-admin');
const fs = require('fs');
const path = require('path');

// Initialize Firebase Admin with service account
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
  databaseURL: `https://ibs-launchpad-default-rtdb.firebaseio.com`
});

const db = admin.firestore();
const auth = admin.auth();

// Collections to export
const COLLECTIONS = [
  'users',
  'courses',
  'enrollments',
  'transactions',
  'affiliates',
  'affiliate_clicks',
  'abandoned_carts',
  'coupons',
  'audit_logs',
  'orders'
];

async function exportCollection(collectionName) {
  console.log(`Exporting ${collectionName}...`);
  
  try {
    const snapshot = await db.collection(collectionName).get();
    const documents = [];
    
    for (const doc of snapshot.docs) {
      const data = doc.data();
      
      // Convert Firestore timestamps to ISO strings
      const convertedData = convertFirestoreData(data);
      
      documents.push({
        id: doc.id,
        ...convertedData
      });

      // Export subcollections for courses
      if (collectionName === 'courses') {
        const sectionsSnapshot = await doc.ref.collection('sections').get();
        const sections = [];
        
        for (const sectionDoc of sectionsSnapshot.docs) {
          const sectionData = convertFirestoreData(sectionDoc.data());
          const section = {
            id: sectionDoc.id,
            ...sectionData,
            course_id: doc.id
          };

          // Export modules
          const modulesSnapshot = await sectionDoc.ref.collection('modules').get();
          const modules = [];
          
          for (const moduleDoc of modulesSnapshot.docs) {
            const moduleData = convertFirestoreData(moduleDoc.data());
            const module = {
              id: moduleDoc.id,
              ...moduleData,
              section_id: sectionDoc.id
            };

            // Export lessons
            const lessonsSnapshot = await moduleDoc.ref.collection('lessons').get();
            const lessons = [];
            
            for (const lessonDoc of lessonsSnapshot.docs) {
              const lessonData = convertFirestoreData(lessonDoc.data());
              lessons.push({
                id: lessonDoc.id,
                ...lessonData,
                module_id: moduleDoc.id
              });
            }
            
            if (lessons.length > 0) {
              await saveToFile(`lessons_${moduleDoc.id}`, lessons);
            }
            
            modules.push(module);
          }
          
          if (modules.length > 0) {
            await saveToFile(`modules_${sectionDoc.id}`, modules);
          }
          
          sections.push(section);
        }
        
        if (sections.length > 0) {
          await saveToFile(`sections_${doc.id}`, sections);
        }
      }
    }
    
    await saveToFile(collectionName, documents);
    console.log(`✓ Exported ${documents.length} documents from ${collectionName}`);
    
    return documents.length;
  } catch (error) {
    console.error(`Error exporting ${collectionName}:`, error);
    return 0;
  }
}

async function exportUsers() {
  console.log('Exporting users from Firebase Auth...');
  
  try {
    const listUsersResult = await auth.listUsers();
    const users = listUsersResult.users.map(userRecord => ({
      uid: userRecord.uid,
      email: userRecord.email,
      emailVerified: userRecord.emailVerified,
      disabled: userRecord.disabled,
      metadata: {
        creationTime: userRecord.metadata.creationTime,
        lastSignInTime: userRecord.metadata.lastSignInTime,
      },
      customClaims: userRecord.customClaims || {},
      providerData: userRecord.providerData,
    }));
    
    await saveToFile('firebase_auth_users', users);
    console.log(`✓ Exported ${users.length} users from Firebase Auth`);
    
    return users.length;
  } catch (error) {
    console.error('Error exporting Firebase Auth users:', error);
    return 0;
  }
}

function convertFirestoreData(data) {
  const converted = {};
  
  for (const [key, value] of Object.entries(data)) {
    if (value && typeof value.toDate === 'function') {
      // Firestore Timestamp
      converted[key] = value.toDate().toISOString();
    } else if (value && typeof value === 'object' && value.constructor.name === 'DocumentReference') {
      // Firestore DocumentReference
      converted[key] = value.id;
    } else if (Array.isArray(value)) {
      // Array - recursively convert
      converted[key] = value.map(item => 
        item && typeof item === 'object' ? convertFirestoreData(item) : item
      );
    } else if (value && typeof value === 'object' && value.constructor.name === 'Object') {
      // Plain object - recursively convert
      converted[key] = convertFirestoreData(value);
    } else {
      converted[key] = value;
    }
  }
  
  return converted;
}

async function saveToFile(filename, data) {
  const exportDir = path.join(__dirname, '../data/firebase-export');
  
  // Create directory if it doesn't exist
  if (!fs.existsSync(exportDir)) {
    fs.mkdirSync(exportDir, { recursive: true });
  }
  
  const filepath = path.join(exportDir, `${filename}.json`);
  fs.writeFileSync(filepath, JSON.stringify(data, null, 2));
}

async function main() {
  console.log('Starting Firebase data export...\n');
  
  const startTime = Date.now();
  let totalDocuments = 0;
  
  // Export Firebase Auth users
  totalDocuments += await exportUsers();
  
  // Export Firestore collections
  for (const collection of COLLECTIONS) {
    totalDocuments += await exportCollection(collection);
  }
  
  const endTime = Date.now();
  const duration = (endTime - startTime) / 1000;
  
  console.log(`\n✓ Export completed!`);
  console.log(`  Total documents: ${totalDocuments}`);
  console.log(`  Duration: ${duration.toFixed(2)} seconds`);
  console.log(`  Export location: ${path.join(__dirname, '../data/firebase-export')}`);
}

// Handle errors
process.on('unhandledRejection', (error) => {
  console.error('Unhandled rejection:', error);
  process.exit(1);
});

// Run the export
main().catch(console.error);