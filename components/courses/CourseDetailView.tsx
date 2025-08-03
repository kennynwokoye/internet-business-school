'use client'

import { useState } from 'react'
import Link from 'next/link'
import { motion, AnimatePresence } from 'framer-motion'
import { 
  PlayIcon, 
  UserGroupIcon, 
  ClockIcon,
  StarIcon,
  CheckCircleIcon,
  ChevronDownIcon,
  ChevronUpIcon,
  AcademicCapIcon,
  CurrencyDollarIcon,
  GlobeAltIcon,
  DevicePhoneMobileIcon,
  DocumentCheckIcon,
  ShareIcon
} from '@heroicons/react/24/solid'
import { CourseCard } from './CourseCard'

interface Lesson {
  id: number
  title: string
  description?: string
  video_url?: string
  duration: string
  order_index: number
  is_preview: boolean
}

interface Section {
  id: number
  title: string
  description?: string
  order_index: number
  lessons: Lesson[]
}

interface Course {
  id: number
  title: string
  description: string
  long_description?: string
  price: number
  original_price?: number
  duration: string
  level: string
  student_count: number
  rating: number
  instructor: string
  category: string
  thumbnail_url?: string
  video_preview_url?: string
  is_featured: boolean
  lessons_count: number
  certificate_eligible: boolean
  what_you_learn?: string[]
  requirements?: string[]
  target_audience?: string[]
  instructor_bio?: string
  instructor_image?: string
  sections: Section[]
}

interface CourseDetailViewProps {
  course: Course
  relatedCourses: any[]
}

const features = [
  {
    icon: DevicePhoneMobileIcon,
    title: 'Mobile Access',
    description: 'Learn on any device, anywhere'
  },
  {
    icon: DocumentCheckIcon,
    title: 'Certificate',
    description: 'Earn a completion certificate'
  },
  {
    icon: GlobeAltIcon,
    title: 'Lifetime Access',
    description: 'No expiration on your enrollment'
  },
  {
    icon: CurrencyDollarIcon,
    title: 'Money-Back Guarantee',
    description: '30-day satisfaction guarantee'
  }
]

export function CourseDetailView({ course, relatedCourses }: CourseDetailViewProps) {
  const [activeTab, setActiveTab] = useState('overview')
  const [expandedSections, setExpandedSections] = useState<number[]>([])
  const [showFullDescription, setShowFullDescription] = useState(false)

  const toggleSection = (sectionId: number) => {
    setExpandedSections(prev => 
      prev.includes(sectionId) 
        ? prev.filter(id => id !== sectionId)
        : [...prev, sectionId]
    )
  }

  const tabs = [
    { id: 'overview', label: 'Overview' },
    { id: 'curriculum', label: 'Curriculum' },
    { id: 'instructor', label: 'Instructor' },
    { id: 'reviews', label: 'Reviews' }
  ]

  const savings = course.original_price 
    ? course.original_price - course.price
    : 0

  const savingsPercentage = course.original_price
    ? Math.round((savings / course.original_price) * 100)
    : 0

  const totalLessons = course.sections.reduce((total, section) => total + section.lessons.length, 0)
  const previewLessons = course.sections.reduce((total, section) => 
    total + section.lessons.filter(lesson => lesson.is_preview).length, 0
  )

  return (
    <div className="bg-white">
      {/* Hero Section */}
      <section className="bg-gradient-to-br from-primary to-secondary text-white">
        <div className="container-max section-padding py-16">
          <div className="grid lg:grid-cols-2 gap-12 items-center">
            {/* Left Column - Course Info */}
            <motion.div
              initial={{ opacity: 0, x: -30 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ duration: 0.8 }}
            >
              {/* Breadcrumb */}
              <nav className="flex items-center text-accent-200 font-montserrat text-sm mb-4">
                <Link href="/courses" className="hover:text-accent-300 transition-colors">
                  Courses
                </Link>
                <span className="mx-2">→</span>
                <span className="text-accent-300">{course.category}</span>
              </nav>

              {/* Course Category & Level */}
              <div className="flex items-center gap-3 mb-4">
                <span className="bg-accent-300 text-primary px-3 py-1 rounded-full text-sm font-montserrat font-semibold">
                  {course.category}
                </span>
                <span className="bg-white bg-opacity-20 text-white px-3 py-1 rounded-full text-sm font-montserrat">
                  {course.level}
                </span>
                {course.is_featured && (
                  <span className="bg-accent-300 text-primary px-3 py-1 rounded-full text-sm font-montserrat font-bold">
                    ⭐ FEATURED
                  </span>
                )}
              </div>

              <h1 className="text-4xl lg:text-5xl font-playfair font-bold mb-4">
                {course.title}
              </h1>
              
              <p className="text-xl text-accent-200 font-helvetica leading-relaxed mb-6">
                {course.description}
              </p>

              {/* Course Stats */}
              <div className="flex flex-wrap items-center gap-6 mb-6">
                <div className="flex items-center text-accent-200">
                  <StarIcon className="h-5 w-5 mr-2 text-yellow-400" />
                  <span className="font-montserrat font-semibold">{course.rating}</span>
                  <span className="ml-1 text-sm">({course.student_count.toLocaleString()} students)</span>
                </div>
                <div className="flex items-center text-accent-200">
                  <ClockIcon className="h-5 w-5 mr-2" />
                  <span className="font-montserrat">{course.duration}</span>
                </div>
                <div className="flex items-center text-accent-200">
                  <PlayIcon className="h-5 w-5 mr-2" />
                  <span className="font-montserrat">{totalLessons} lessons</span>
                </div>
              </div>

              {/* Instructor */}
              <div className="flex items-center text-accent-200">
                <div className="w-10 h-10 bg-accent-300 rounded-full flex items-center justify-center mr-3">
                  <span className="text-primary font-bold">KN</span>
                </div>
                <div>
                  <div className="font-montserrat font-semibold">Created by {course.instructor}</div>
                  <div className="text-sm opacity-75">Digital Business Expert</div>
                </div>
              </div>
            </motion.div>

            {/* Right Column - Video Preview & Purchase */}
            <motion.div
              initial={{ opacity: 0, x: 30 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ duration: 0.8, delay: 0.2 }}
              className="relative"
            >
              <div className="bg-white rounded-2xl p-6 shadow-2xl">
                {/* Video Preview */}
                <div className="relative aspect-video bg-gradient-to-br from-primary to-secondary rounded-xl mb-6 overflow-hidden">
                  <div className="absolute inset-0 flex items-center justify-center">
                    <button className="bg-accent-300 hover:bg-white text-primary p-4 rounded-full transition-colors duration-300 group">
                      <PlayIcon className="h-8 w-8 group-hover:scale-110 transition-transform" />
                    </button>
                  </div>
                  <div className="absolute bottom-4 left-4 bg-black bg-opacity-75 text-white px-3 py-1 rounded-full text-sm font-montserrat">
                    Preview • 3:24
                  </div>
                </div>

                {/* Pricing */}
                <div className="text-center mb-6">
                  <div className="text-4xl font-playfair font-bold text-secondary mb-2">
                    ₦{course.price.toLocaleString()}
                  </div>
                  {course.original_price && (
                    <div className="flex items-center justify-center gap-3">
                      <span className="text-gray-400 line-through text-lg">
                        ₦{course.original_price.toLocaleString()}
                      </span>
                      <span className="bg-red-500 text-white px-2 py-1 rounded-full text-sm font-montserrat font-bold">
                        Save {savingsPercentage}%
                      </span>
                    </div>
                  )}
                </div>

                {/* CTA Buttons */}
                <div className="space-y-3 mb-6">
                  <Link
                    href={`/checkout/${course.id}`}
                    className="w-full bg-secondary hover:bg-secondary-700 text-white font-montserrat font-bold py-4 rounded-lg transition-colors duration-300 text-center block"
                  >
                    Enroll Now
                  </Link>
                  <button className="w-full border-2 border-primary text-primary hover:bg-primary hover:text-white font-montserrat font-semibold py-3 rounded-lg transition-colors duration-300">
                    Add to Wishlist
                  </button>
                </div>

                {/* Features */}
                <div className="space-y-3">
                  {features.map((feature, index) => (
                    <div key={index} className="flex items-center text-gray-700">
                      <feature.icon className="h-5 w-5 mr-3 text-secondary" />
                      <div>
                        <div className="font-montserrat font-semibold text-sm">{feature.title}</div>
                        <div className="text-xs text-gray-500">{feature.description}</div>
                      </div>
                    </div>
                  ))}
                </div>

                {/* Share Button */}
                <button className="w-full mt-4 flex items-center justify-center text-gray-600 hover:text-secondary transition-colors duration-200">
                  <ShareIcon className="h-4 w-4 mr-2" />
                  <span className="font-montserrat text-sm">Share Course</span>
                </button>
              </div>
            </motion.div>
          </div>
        </div>
      </section>

      {/* Course Content */}
      <section className="container-max section-padding py-16">
        <div className="grid lg:grid-cols-3 gap-12">
          {/* Main Content */}
          <div className="lg:col-span-2">
            {/* Tabs */}
            <div className="border-b border-accent-400 mb-8">
              <nav className="flex space-x-8">
                {tabs.map((tab) => (
                  <button
                    key={tab.id}
                    onClick={() => setActiveTab(tab.id)}
                    className={`pb-4 font-montserrat font-semibold transition-colors duration-200 ${
                      activeTab === tab.id
                        ? 'text-secondary border-b-2 border-secondary'
                        : 'text-gray-600 hover:text-secondary'
                    }`}
                  >
                    {tab.label}
                  </button>
                ))}
              </nav>
            </div>

            {/* Tab Content */}
            <AnimatePresence mode="wait">
              {activeTab === 'overview' && (
                <motion.div
                  key="overview"
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -20 }}
                  transition={{ duration: 0.3 }}
                >
                  {/* Course Description */}
                  <div className="mb-8">
                    <h3 className="text-2xl font-playfair font-bold text-primary mb-4">
                      About This Course
                    </h3>
                    <div className="prose max-w-none">
                      <p className="text-gray-700 font-helvetica leading-relaxed">
                        {showFullDescription ? course.long_description : course.description}
                      </p>
                      {course.long_description && course.long_description !== course.description && (
                        <button
                          onClick={() => setShowFullDescription(!showFullDescription)}
                          className="text-secondary hover:text-secondary-700 font-montserrat font-semibold mt-2 transition-colors"
                        >
                          {showFullDescription ? 'Show Less' : 'Read More'}
                        </button>
                      )}
                    </div>
                  </div>

                  {/* What You'll Learn */}
                  {course.what_you_learn && course.what_you_learn.length > 0 && (
                    <div className="mb-8">
                      <h3 className="text-2xl font-playfair font-bold text-primary mb-4">
                        What You'll Learn
                      </h3>
                      <div className="grid md:grid-cols-2 gap-3">
                        {course.what_you_learn.map((item, index) => (
                          <div key={index} className="flex items-start">
                            <CheckCircleIcon className="h-5 w-5 text-green-500 mr-3 mt-0.5 flex-shrink-0" />
                            <span className="text-gray-700 font-helvetica">{item}</span>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}

                  {/* Requirements */}
                  {course.requirements && course.requirements.length > 0 && (
                    <div className="mb-8">
                      <h3 className="text-2xl font-playfair font-bold text-primary mb-4">
                        Requirements
                      </h3>
                      <ul className="space-y-2">
                        {course.requirements.map((requirement, index) => (
                          <li key={index} className="text-gray-700 font-helvetica flex items-start">
                            <span className="w-2 h-2 bg-secondary rounded-full mr-3 mt-2 flex-shrink-0"></span>
                            {requirement}
                          </li>
                        ))}
                      </ul>
                    </div>
                  )}

                  {/* Target Audience */}
                  {course.target_audience && course.target_audience.length > 0 && (
                    <div>
                      <h3 className="text-2xl font-playfair font-bold text-primary mb-4">
                        Who This Course Is For
                      </h3>
                      <ul className="space-y-2">
                        {course.target_audience.map((audience, index) => (
                          <li key={index} className="text-gray-700 font-helvetica flex items-start">
                            <span className="w-2 h-2 bg-secondary rounded-full mr-3 mt-2 flex-shrink-0"></span>
                            {audience}
                          </li>
                        ))}
                      </ul>
                    </div>
                  )}
                </motion.div>
              )}

              {activeTab === 'curriculum' && (
                <motion.div
                  key="curriculum"
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -20 }}
                  transition={{ duration: 0.3 }}
                >
                  <div className="mb-6">
                    <h3 className="text-2xl font-playfair font-bold text-primary mb-2">
                      Course Curriculum
                    </h3>
                    <p className="text-gray-600 font-helvetica">
                      {course.sections.length} sections • {totalLessons} lessons • {previewLessons} preview lessons
                    </p>
                  </div>

                  <div className="space-y-4">
                    {course.sections.map((section) => (
                      <div key={section.id} className="border border-accent-400 rounded-lg overflow-hidden">
                        <button
                          onClick={() => toggleSection(section.id)}
                          className="w-full p-4 bg-accent-300 hover:bg-accent-400 text-left flex items-center justify-between transition-colors duration-200"
                        >
                          <div>
                            <h4 className="font-playfair font-bold text-primary">{section.title}</h4>
                            <p className="text-sm text-gray-600 font-helvetica">
                              {section.lessons.length} lessons
                            </p>
                          </div>
                          {expandedSections.includes(section.id) ? (
                            <ChevronUpIcon className="h-5 w-5 text-primary" />
                          ) : (
                            <ChevronDownIcon className="h-5 w-5 text-primary" />
                          )}
                        </button>

                        <AnimatePresence>
                          {expandedSections.includes(section.id) && (
                            <motion.div
                              initial={{ height: 0 }}
                              animate={{ height: 'auto' }}
                              exit={{ height: 0 }}
                              className="overflow-hidden"
                            >
                              <div className="p-4 bg-white">
                                {section.lessons.map((lesson) => (
                                  <div key={lesson.id} className="flex items-center justify-between py-3 border-b border-accent-400 last:border-b-0">
                                    <div className="flex items-center">
                                      <PlayIcon className="h-4 w-4 text-gray-400 mr-3" />
                                      <div>
                                        <div className="font-montserrat font-semibold text-primary">
                                          {lesson.title}
                                        </div>
                                        {lesson.description && (
                                          <div className="text-sm text-gray-600 font-helvetica">
                                            {lesson.description}
                                          </div>
                                        )}
                                      </div>
                                    </div>
                                    <div className="flex items-center text-sm text-gray-500">
                                      <span className="mr-2">{lesson.duration}</span>
                                      {lesson.is_preview && (
                                        <span className="bg-green-100 text-green-800 px-2 py-1 rounded-full text-xs font-montserrat">
                                          Preview
                                        </span>
                                      )}
                                    </div>
                                  </div>
                                ))}
                              </div>
                            </motion.div>
                          )}
                        </AnimatePresence>
                      </div>
                    ))}
                  </div>
                </motion.div>
              )}

              {activeTab === 'instructor' && (
                <motion.div
                  key="instructor"
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -20 }}
                  transition={{ duration: 0.3 }}
                >
                  <div className="flex items-start gap-6">
                    <div className="w-24 h-24 bg-gradient-to-br from-primary to-secondary rounded-full flex items-center justify-center flex-shrink-0">
                      <span className="text-white font-bold text-2xl">KN</span>
                    </div>
                    <div>
                      <h3 className="text-2xl font-playfair font-bold text-primary mb-2">
                        {course.instructor}
                      </h3>
                      <p className="text-secondary font-montserrat font-semibold mb-4">
                        Digital Business Expert & Entrepreneur
                      </p>
                      <div className="text-gray-700 font-helvetica leading-relaxed">
                        {course.instructor_bio || 
                          `Kenny Nwokoye is a renowned digital business expert who has helped over 50,000 
                          entrepreneurs build profitable online businesses. With multiple 7-figure ventures 
                          and years of teaching experience, Kenny brings real-world expertise to every course.`
                        }
                      </div>
                    </div>
                  </div>
                </motion.div>
              )}

              {activeTab === 'reviews' && (
                <motion.div
                  key="reviews"
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -20 }}
                  transition={{ duration: 0.3 }}
                >
                  <div className="text-center py-12">
                    <StarIcon className="h-16 w-16 text-yellow-400 mx-auto mb-4" />
                    <h3 className="text-2xl font-playfair font-bold text-primary mb-2">
                      Student Reviews
                    </h3>
                    <p className="text-gray-600 font-helvetica">
                      Reviews and ratings will be displayed here once students complete the course.
                    </p>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </div>

          {/* Sidebar */}
          <div className="lg:col-span-1">
            {/* Course Features */}
            <div className="bg-accent-300 rounded-xl p-6 mb-8">
              <h4 className="font-playfair font-bold text-primary mb-4">
                This Course Includes:
              </h4>
              <div className="space-y-3">
                <div className="flex items-center text-gray-700">
                  <AcademicCapIcon className="h-5 w-5 mr-3 text-secondary" />
                  <span className="font-montserrat text-sm">{totalLessons} on-demand video lessons</span>
                </div>
                <div className="flex items-center text-gray-700">
                  <DocumentCheckIcon className="h-5 w-5 mr-3 text-secondary" />
                  <span className="font-montserrat text-sm">Certificate of completion</span>
                </div>
                <div className="flex items-center text-gray-700">
                  <DevicePhoneMobileIcon className="h-5 w-5 mr-3 text-secondary" />
                  <span className="font-montserrat text-sm">Access on mobile and desktop</span>
                </div>
                <div className="flex items-center text-gray-700">
                  <GlobeAltIcon className="h-5 w-5 mr-3 text-secondary" />
                  <span className="font-montserrat text-sm">Lifetime access</span>
                </div>
              </div>
            </div>

            {/* Related Courses */}
            {relatedCourses && relatedCourses.length > 0 && (
              <div>
                <h4 className="font-playfair font-bold text-primary mb-4">
                  Related Courses
                </h4>
                <div className="space-y-4">
                  {relatedCourses.map((relatedCourse) => (
                    <CourseCard 
                      key={relatedCourse.id}
                      course={relatedCourse}
                      variant="compact"
                    />
                  ))}
                </div>
              </div>
            )}
          </div>
        </div>
      </section>
    </div>
  )
}