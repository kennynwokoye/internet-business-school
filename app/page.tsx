import { createServerSupabase } from '@/lib/supabase'
import { HeroSection } from '@/components/home/HeroSection'
import { CoursesSection } from '@/components/home/CoursesSection'
import { TestimonialsSection } from '@/components/home/TestimonialsSection'
import { AboutSection } from '@/components/home/AboutSection'
import { Header } from '@/components/layout/Header'
import { Footer } from '@/components/layout/Footer'

export default async function HomePage() {
  const supabase = createServerSupabase()
  
  // Fetch published courses for the homepage
  const { data: courses } = await supabase
    .from('courses')
    .select('*')
    .eq('status', 'published')
    .order('student_count', { ascending: false })
    .limit(6)

  return (
    <div className="min-h-screen">
      <Header />
      
      <main>
        <HeroSection />
        <CoursesSection courses={courses || []} />
        <TestimonialsSection />
        <AboutSection />
      </main>
      
      <Footer />
    </div>
  )
}