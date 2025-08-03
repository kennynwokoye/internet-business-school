import { createServerSupabase } from '@/lib/supabase'
import { Header } from '@/components/layout/Header'
import { Footer } from '@/components/layout/Footer'
import { CourseCatalog } from '@/components/courses/CourseCatalog'

export default async function CoursesPage() {
  const supabase = createServerSupabase()
  
  // Fetch all published courses
  const { data: courses, error } = await supabase
    .from('courses')
    .select('*')
    .eq('status', 'published')
    .order('student_count', { ascending: false })

  if (error) {
    console.error('Error fetching courses:', error)
  }

  // Transform courses data to match component interface
  const transformedCourses = courses?.map(course => ({
    id: course.id,
    title: course.title,
    description: course.description || '',
    price: `₦${course.price.toLocaleString()}`,
    original_price: course.original_price ? `₦${course.original_price.toLocaleString()}` : undefined,
    duration: course.duration || '6 weeks',
    level: course.level || 'Beginner' as 'Beginner' | 'Intermediate' | 'Advanced',
    student_count: course.student_count || 0,
    rating: course.rating || 4.8,
    instructor: course.instructor || 'Kenny Nwokoye',
    category: course.category || 'Digital Marketing',
    thumbnail_url: course.thumbnail_url,
    video_preview_url: course.video_preview_url,
    is_featured: course.is_featured || false,
    status: course.status as 'published' | 'draft' | 'archived',
    lessons_count: course.lessons_count || 0,
    certificate_eligible: course.certificate_eligible || true
  })) || []

  return (
    <div className="min-h-screen bg-accent-300">
      <Header />
      
      <main className="container-max section-padding py-12">
        <CourseCatalog courses={transformedCourses} />
      </main>
      
      <Footer />
    </div>
  )
}

export const metadata = {
  title: 'Courses - Internet Business School by VOV',
  description: 'Browse our comprehensive collection of business courses designed to help you build a profitable online empire.',
  keywords: 'online courses, digital marketing courses, business education, entrepreneurship training, Nigeria'
}