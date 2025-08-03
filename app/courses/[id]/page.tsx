import { notFound } from 'next/navigation'
import { createServerSupabase } from '@/lib/supabase'
import { Header } from '@/components/layout/Header'
import { Footer } from '@/components/layout/Footer'
import { CourseDetailView } from '@/components/courses/CourseDetailView'

interface CoursePageProps {
  params: {
    id: string
  }
}

export default async function CoursePage({ params }: CoursePageProps) {
  const supabase = createServerSupabase()
  const courseId = parseInt(params.id)

  if (isNaN(courseId)) {
    notFound()
  }

  // Fetch course details
  const { data: course, error } = await supabase
    .from('courses')
    .select('*')
    .eq('id', courseId)
    .eq('status', 'published')
    .single()

  if (error || !course) {
    notFound()
  }

  // Fetch course sections and lessons
  const { data: sections } = await supabase
    .from('course_sections')
    .select(`
      *,
      lessons:course_lessons(*)
    `)
    .eq('course_id', courseId)
    .order('order_index', { ascending: true })

  // Fetch related courses
  const { data: relatedCourses } = await supabase
    .from('courses')
    .select('*')
    .eq('status', 'published')
    .eq('category', course.category)
    .neq('id', courseId)
    .limit(3)

  // Transform course data
  const transformedCourse = {
    id: course.id,
    title: course.title,
    description: course.description || '',
    long_description: course.long_description || '',
    price: course.price,
    original_price: course.original_price,
    duration: course.duration || '6 weeks',
    level: course.level || 'Beginner',
    student_count: course.student_count || 0,
    rating: course.rating || 4.8,
    instructor: course.instructor || 'Kenny Nwokoye',
    category: course.category || 'Digital Marketing',
    thumbnail_url: course.thumbnail_url,
    video_preview_url: course.video_preview_url,
    is_featured: course.is_featured || false,
    status: course.status,
    lessons_count: course.lessons_count || 0,
    certificate_eligible: course.certificate_eligible || true,
    what_you_learn: course.what_you_learn || [],
    requirements: course.requirements || [],
    target_audience: course.target_audience || [],
    instructor_bio: course.instructor_bio || '',
    instructor_image: course.instructor_image || '',
    sections: sections?.map(section => ({
      id: section.id,
      title: section.title,
      description: section.description,
      order_index: section.order_index,
      lessons: section.lessons?.map((lesson: any) => ({
        id: lesson.id,
        title: lesson.title,
        description: lesson.description,
        video_url: lesson.video_url,
        duration: lesson.duration,
        order_index: lesson.order_index,
        is_preview: lesson.is_preview || false
      })) || []
    })) || []
  }

  // Transform related courses
  const transformedRelatedCourses = relatedCourses?.map(course => ({
    id: course.id,
    title: course.title,
    description: course.description || '',
    price: `₦${course.price.toLocaleString()}`,
    original_price: course.original_price ? `₦${course.original_price.toLocaleString()}` : undefined,
    duration: course.duration || '6 weeks',
    level: course.level || 'Beginner',
    student_count: course.student_count || 0,
    rating: course.rating || 4.8,
    instructor: course.instructor || 'Kenny Nwokoye',
    category: course.category || 'Digital Marketing',
    thumbnail_url: course.thumbnail_url,
    is_featured: course.is_featured || false,
    lessons_count: course.lessons_count || 0,
    certificate_eligible: course.certificate_eligible || true
  })) || []

  return (
    <div className="min-h-screen">
      <Header />
      
      <main>
        <CourseDetailView 
          course={transformedCourse} 
          relatedCourses={transformedRelatedCourses}
        />
      </main>
      
      <Footer />
    </div>
  )
}

export async function generateMetadata({ params }: CoursePageProps) {
  const supabase = createServerSupabase()
  const courseId = parseInt(params.id)

  if (isNaN(courseId)) {
    return {
      title: 'Course Not Found - Internet Business School by VOV'
    }
  }

  const { data: course } = await supabase
    .from('courses')
    .select('title, description')
    .eq('id', courseId)
    .eq('status', 'published')
    .single()

  if (!course) {
    return {
      title: 'Course Not Found - Internet Business School by VOV'
    }
  }

  return {
    title: `${course.title} - Internet Business School by VOV`,
    description: course.description || `Learn ${course.title} with proven strategies from Kenny Nwokoye.`,
    keywords: `${course.title}, online course, digital marketing, business education, Kenny Nwokoye, Nigeria`
  }
}