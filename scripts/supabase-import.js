const { createClient } = require('@supabase/supabase-js');
const fs = require('fs');
const path = require('path');

// Supabase configuration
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

const BATCH_SIZE = 100;

async function loadJsonFile(filename) {
  try {
    const filepath = path.join(__dirname, '../data/firebase-export', `${filename}.json`);
    if (!fs.existsSync(filepath)) {
      console.log(`⚠️  File not found: ${filename}.json - skipping`);
      return [];
    }
    const data = fs.readFileSync(filepath, 'utf8');
    return JSON.parse(data);
  } catch (error) {
    console.error(`Error loading ${filename}.json:`, error);
    return [];
  }
}

async function importUsers() {
  console.log('Importing users...');
  
  try {
    // Load Firebase Auth users and user profile data
    const authUsers = await loadJsonFile('firebase_auth_users');
    const userProfiles = await loadJsonFile('users');
    
    // Create a map of Firebase Auth users for quick lookup
    const authUserMap = new Map();
    authUsers.forEach(user => {
      authUserMap.set(user.uid, user);
    });
    
    const users = [];
    
    // Process user profiles with auth data
    for (const profile of userProfiles) {
      const authUser = authUserMap.get(profile.id);
      
      const user = {
        id: profile.id,
        email: authUser?.email || profile.email,
        display_name: profile.displayName || profile.display_name || authUser?.email?.split('@')[0],
        account_type: profile.accountType || 'customer',
        profile_image_url: profile.profileImageUrl || null,
        phone_number: profile.phoneNumber || null,
        bio: profile.bio || null,
        is_active: !authUser?.disabled,
        stripe_customer_id: profile.stripeCustomerId || null,
        notification_preferences: profile.notificationPreferences || {},
        created_at: profile.createdAt || authUser?.metadata?.creationTime || new Date().toISOString(),
        updated_at: profile.updatedAt || new Date().toISOString(),
        last_login: profile.lastLogin || authUser?.metadata?.lastSignInTime || null,
      };
      
      users.push(user);
    }
    
    // Import users in batches
    let imported = 0;
    for (let i = 0; i < users.length; i += BATCH_SIZE) {
      const batch = users.slice(i, i + BATCH_SIZE);
      
      const { error } = await supabase
        .from('users')
        .upsert(batch, { onConflict: 'id' });
      
      if (error) {
        console.error('Error importing user batch:', error);
        continue;
      }
      
      imported += batch.length;
      process.stdout.write(`\r  Progress: ${imported}/${users.length}`);
    }
    
    console.log(`\n✓ Imported ${imported} users`);
    return imported;
  } catch (error) {
    console.error('Error importing users:', error);
    return 0;
  }
}

async function importCourses() {
  console.log('Importing courses...');
  
  try {
    const firebaseCourses = await loadJsonFile('courses');
    
    const courses = firebaseCourses.map(course => ({
      course_id: course.id, // Firebase document ID becomes course_id
      title: course.title,
      slug: course.slug,
      short_description: course.shortDescription,
      long_desc: course.longDesc || null,
      price: course.price,
      thumbnail_url: course.thumbnailUrl || null,
      is_active: course.isActive !== false,
      total_students: course.totalStudents || 0,
      student_counter: course.studentCounter || 0,
      tags: course.tags || [],
      order: course.order || 0,
      delivery_type: course.deliveryType || 'online',
      commission_percent: course.commissionPercent || 30,
      sales_page_content: course.salesPageContent || null,
      upsell_course_ids: course.upsellCourseIds || [],
      downsell_course_ids: course.downsellCourseIds || [],
      crosssell_course_ids: course.crosssellCourseIds || [],
      bump_product_id: course.bumpProductId || null,
      created_at: course.createdAt || new Date().toISOString(),
      updated_at: course.updatedAt || new Date().toISOString(),
    }));
    
    const { data, error } = await supabase
      .from('courses')
      .upsert(courses, { onConflict: 'course_id' })
      .select();
    
    if (error) {
      console.error('Error importing courses:', error);
      return 0;
    }
    
    console.log(`✓ Imported ${courses.length} courses`);
    
    // Import course structure (sections, modules, lessons)
    await importCourseStructure(data);
    
    return courses.length;
  } catch (error) {
    console.error('Error importing courses:', error);
    return 0;
  }
}

async function importCourseStructure(courses) {
  console.log('Importing course structure...');
  
  try {
    let totalSections = 0;
    let totalModules = 0;
    let totalLessons = 0;
    
    for (const course of courses) {
      // Import sections
      const sectionsData = await loadJsonFile(`sections_${course.course_id}`);
      
      if (sectionsData.length > 0) {
        const sections = sectionsData.map(section => ({
          course_id: course.id, // Use the PostgreSQL UUID
          section_id: section.id,
          title: section.title,
          order: section.order || 0,
          created_at: section.createdAt || new Date().toISOString(),
          updated_at: section.updatedAt || new Date().toISOString(),
        }));
        
        const { data: insertedSections, error: sectionsError } = await supabase
          .from('sections')
          .upsert(sections, { onConflict: 'course_id,section_id' })
          .select();
        
        if (sectionsError) {
          console.error(`Error importing sections for course ${course.course_id}:`, sectionsError);
          continue;
        }
        
        totalSections += sections.length;
        
        // Import modules for each section
        for (const section of insertedSections) {
          const modulesData = await loadJsonFile(`modules_${section.section_id}`);
          
          if (modulesData.length > 0) {
            const modules = modulesData.map(module => ({
              section_id: section.id,
              module_id: module.id,
              title: module.title,
              order: module.order || 0,
              created_at: module.createdAt || new Date().toISOString(),
              updated_at: module.updatedAt || new Date().toISOString(),
            }));
            
            const { data: insertedModules, error: modulesError } = await supabase
              .from('modules')
              .upsert(modules, { onConflict: 'section_id,module_id' })
              .select();
            
            if (modulesError) {
              console.error(`Error importing modules for section ${section.section_id}:`, modulesError);
              continue;
            }
            
            totalModules += modules.length;
            
            // Import lessons for each module
            for (const module of insertedModules) {
              const lessonsData = await loadJsonFile(`lessons_${module.module_id}`);
              
              if (lessonsData.length > 0) {
                const lessons = lessonsData.map(lesson => ({
                  module_id: module.id,
                  lesson_id: lesson.id,
                  title: lesson.title,
                  order: lesson.order || 0,
                  topics: lesson.topics || [],
                  created_at: lesson.createdAt || new Date().toISOString(),
                  updated_at: lesson.updatedAt || new Date().toISOString(),
                }));
                
                const { error: lessonsError } = await supabase
                  .from('lessons')
                  .upsert(lessons, { onConflict: 'module_id,lesson_id' });
                
                if (lessonsError) {
                  console.error(`Error importing lessons for module ${module.module_id}:`, lessonsError);
                  continue;
                }
                
                totalLessons += lessons.length;
              }
            }
          }
        }
      }
    }
    
    console.log(`✓ Imported course structure: ${totalSections} sections, ${totalModules} modules, ${totalLessons} lessons`);
  } catch (error) {
    console.error('Error importing course structure:', error);
  }
}

async function importTable(tableName, transformer = null) {
  console.log(`Importing ${tableName}...`);
  
  try {
    const data = await loadJsonFile(tableName);
    if (data.length === 0) {
      console.log(`  No data found for ${tableName}`);
      return 0;
    }
    
    // Transform data if transformer provided
    const transformedData = transformer ? data.map(transformer) : data;
    
    // Import in batches
    let imported = 0;
    for (let i = 0; i < transformedData.length; i += BATCH_SIZE) {
      const batch = transformedData.slice(i, i + BATCH_SIZE);
      
      const { error } = await supabase
        .from(tableName)
        .upsert(batch);
      
      if (error) {
        console.error(`Error importing ${tableName} batch:`, error);
        continue;
      }
      
      imported += batch.length;
      process.stdout.write(`\r  Progress: ${imported}/${transformedData.length}`);
    }
    
    console.log(`\n✓ Imported ${imported} ${tableName} records`);
    return imported;
  } catch (error) {
    console.error(`Error importing ${tableName}:`, error);
    return 0;
  }
}

async function main() {
  console.log('Starting Supabase data import...\n');
  
  const startTime = Date.now();
  let totalRecords = 0;
  
  // Import in order (dependencies first)
  totalRecords += await importUsers();
  totalRecords += await importCourses();
  
  // Transform functions for other tables
  const enrollmentTransformer = (enrollment) => ({
    user_id: enrollment.userId,
    course_id: enrollment.courseId, // This will need to be mapped to the new UUID
    purchase_date: enrollment.purchaseDate,
    price: enrollment.price,
    status: enrollment.status || 'active',
    progress: enrollment.progress || 0,
    completed_topics: enrollment.completedTopics || [],
    last_accessed: enrollment.lastAccessed || null,
    certificate_url: enrollment.certificateUrl || null,
    created_at: enrollment.createdAt || new Date().toISOString(),
    updated_at: enrollment.updatedAt || new Date().toISOString(),
  });
  
  const transactionTransformer = (transaction) => ({
    type: transaction.type || 'purchase',
    amount: transaction.amount,
    user_id: transaction.userId,
    email: transaction.email,
    status: transaction.status || 'completed',
    payment_method: transaction.paymentMethod || 'paystack',
    reference: transaction.reference,
    course_ids: transaction.courseIds || [],
    affiliate_id: transaction.affiliateId,
    description: transaction.description,
    metadata: transaction.metadata || {},
    created_at: transaction.createdAt || new Date().toISOString(),
    updated_at: transaction.updatedAt || new Date().toISOString(),
  });
  
  const affiliateTransformer = (affiliate) => ({
    user_id: affiliate.userId,
    code: affiliate.code,
    status: affiliate.status || 'active',
    total_earnings: affiliate.totalEarnings || 0,
    pending_balance: affiliate.pendingBalance || 0,
    paid_out: affiliate.paidOut || 0,
    bank_name: affiliate.bankName,
    account_number: affiliate.accountNumber,
    account_name: affiliate.accountName,
    paystack_recipient_code: affiliate.paystackRecipientCode,
    created_at: affiliate.createdAt || new Date().toISOString(),
    updated_at: affiliate.updatedAt || new Date().toISOString(),
  });
  
  // Import other tables
  totalRecords += await importTable('enrollments', enrollmentTransformer);
  totalRecords += await importTable('transactions', transactionTransformer);
  totalRecords += await importTable('affiliates', affiliateTransformer);
  totalRecords += await importTable('affiliate_clicks');
  totalRecords += await importTable('orders');
  totalRecords += await importTable('abandoned_carts');
  totalRecords += await importTable('coupons');
  totalRecords += await importTable('audit_logs');
  
  const endTime = Date.now();
  const duration = (endTime - startTime) / 1000;
  
  console.log(`\n✓ Import completed!`);
  console.log(`  Total records: ${totalRecords}`);
  console.log(`  Duration: ${duration.toFixed(2)} seconds`);
}

// Handle errors
process.on('unhandledRejection', (error) => {
  console.error('Unhandled rejection:', error);
  process.exit(1);
});

// Run the import
main().catch(console.error);