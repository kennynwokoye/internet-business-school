'use client'

import Link from 'next/link'
import { motion } from 'framer-motion'
import { 
  PlayIcon, 
  UserGroupIcon, 
  ClockIcon,
  StarIcon,
  ArrowRightIcon 
} from '@heroicons/react/24/solid'

interface Course {
  id: number
  title: string
  description: string
  price: string
  original_price?: string
  duration: string
  level: 'Beginner' | 'Intermediate' | 'Advanced'
  student_count: number
  rating: number
  instructor: string
  category: string
  thumbnail_url?: string
  video_preview_url?: string
  is_featured?: boolean
  status: 'published' | 'draft' | 'archived'
  lessons_count: number
  certificate_eligible: boolean
}

interface CourseCardProps {
  course: Course
  variant?: 'default' | 'featured' | 'compact'
  showPreview?: boolean
}

export function CourseCard({ 
  course, 
  variant = 'default', 
  showPreview = true 
}: CourseCardProps) {
  const savings = course.original_price 
    ? parseInt(course.original_price.replace(/[₦,]/g, '')) - parseInt(course.price.replace(/[₦,]/g, ''))
    : 0

  const savingsPercentage = course.original_price
    ? Math.round((savings / parseInt(course.original_price.replace(/[₦,]/g, ''))) * 100)
    : 0

  if (variant === 'featured') {
    return (
      <motion.div
        whileHover={{ y: -5 }}
        transition={{ duration: 0.3 }}
        className="group relative bg-gradient-to-br from-primary to-secondary rounded-2xl overflow-hidden shadow-xl"
      >
        {/* Featured Badge */}
        <div className="absolute top-4 left-4 z-10 bg-accent-300 text-primary px-3 py-1 rounded-full text-sm font-montserrat font-bold">
          ⭐ FEATURED
        </div>

        {/* Video Preview */}
        <div className="relative aspect-video bg-gradient-to-br from-accent-400 to-accent-500 overflow-hidden">
          <div className="absolute inset-0 flex items-center justify-center">
            <PlayIcon className="h-16 w-16 text-white opacity-80" />
          </div>
          {showPreview && (
            <Link
              href={`/courses/${course.id}`}
              className="absolute inset-0 flex items-center justify-center bg-black bg-opacity-0 hover:bg-opacity-20 transition-all duration-300 group"
            >
              <div className="bg-white text-primary px-6 py-3 rounded-lg font-montserrat font-semibold opacity-0 group-hover:opacity-100 transform scale-95 group-hover:scale-100 transition-all duration-300">
                Preview Course
              </div>
            </Link>
          )}
          
          {/* Price Badge */}
          <div className="absolute bottom-4 right-4 bg-white text-primary p-3 rounded-xl shadow-lg">
            <div className="text-lg font-playfair font-bold">{course.price}</div>
            {course.original_price && (
              <div className="text-xs text-gray-500 line-through">{course.original_price}</div>
            )}
          </div>
        </div>

        {/* Content */}
        <div className="p-6 text-white">
          <div className="flex items-center gap-2 mb-3">
            <span className="bg-accent-300 text-primary px-2 py-1 rounded-full text-xs font-montserrat font-semibold">
              {course.category}
            </span>
            <span className="bg-white bg-opacity-20 text-white px-2 py-1 rounded-full text-xs font-montserrat">
              {course.level}
            </span>
          </div>

          <h3 className="text-2xl font-playfair font-bold mb-3 group-hover:text-accent-300 transition-colors">
            {course.title}
          </h3>
          
          <p className="text-accent-200 font-helvetica leading-relaxed mb-4">
            {course.description}
          </p>

          <div className="flex items-center justify-between mb-4">
            <div className="flex items-center text-accent-200">
              <UserGroupIcon className="h-4 w-4 mr-1" />
              <span className="text-sm font-montserrat">{course.student_count.toLocaleString()}</span>
            </div>
            <div className="flex items-center text-accent-200">
              <ClockIcon className="h-4 w-4 mr-1" />
              <span className="text-sm font-montserrat">{course.duration}</span>
            </div>
            <div className="flex items-center text-accent-200">
              <StarIcon className="h-4 w-4 mr-1" />
              <span className="text-sm font-montserrat">{course.rating}</span>
            </div>
          </div>

          <Link
            href={`/courses/${course.id}`}
            className="group bg-accent-300 hover:bg-white text-primary font-montserrat font-bold px-6 py-3 rounded-lg transition-all duration-300 transform hover:scale-105 inline-flex items-center w-full justify-center"
          >
            Enroll Now
            <ArrowRightIcon className="ml-2 h-5 w-5 group-hover:translate-x-1 transition-transform" />
          </Link>
        </div>
      </motion.div>
    )
  }

  if (variant === 'compact') {
    return (
      <motion.div
        whileHover={{ y: -2 }}
        transition={{ duration: 0.3 }}
        className="group bg-white rounded-lg shadow-sm hover:shadow-lg transition-all duration-300 overflow-hidden border border-accent-400"
      >
        <div className="flex items-center p-4">
          {/* Thumbnail */}
          <div className="relative w-20 h-20 bg-gradient-to-br from-primary to-secondary rounded-lg flex-shrink-0 overflow-hidden">
            <div className="absolute inset-0 flex items-center justify-center">
              <PlayIcon className="h-8 w-8 text-accent-300" />
            </div>
          </div>

          {/* Content */}
          <div className="ml-4 flex-1">
            <h4 className="font-playfair font-bold text-primary mb-1 group-hover:text-secondary transition-colors">
              {course.title}
            </h4>
            <div className="flex items-center gap-3 text-sm text-gray-600 mb-2">
              <span className="flex items-center">
                <UserGroupIcon className="h-3 w-3 mr-1" />
                {course.student_count.toLocaleString()}
              </span>
              <span className="flex items-center">
                <ClockIcon className="h-3 w-3 mr-1" />
                {course.duration}
              </span>
            </div>
            <div className="flex items-center justify-between">
              <div className="text-lg font-playfair font-bold text-secondary">
                {course.price}
              </div>
              <Link
                href={`/courses/${course.id}`}
                className="text-primary hover:text-secondary font-montserrat font-semibold text-sm transition-colors"
              >
                View →
              </Link>
            </div>
          </div>
        </div>
      </motion.div>
    )
  }

  // Default variant
  return (
    <motion.div
      whileHover={{ y: -5 }}
      transition={{ duration: 0.3 }}
      className="group bg-white rounded-xl shadow-sm hover:shadow-xl transition-all duration-300 overflow-hidden border border-accent-400"
    >
      {/* Thumbnail/Video Preview */}
      <div className="relative aspect-video bg-gradient-to-br from-primary to-secondary overflow-hidden">
        <div className="absolute inset-0 flex items-center justify-center">
          <PlayIcon className="h-12 w-12 text-accent-300 opacity-80" />
        </div>
        
        {/* Badges */}
        <div className="absolute top-4 left-4 flex gap-2">
          <span className="bg-secondary text-white px-2 py-1 rounded-full text-xs font-montserrat font-semibold">
            {course.category}
          </span>
          {course.is_featured && (
            <span className="bg-accent-300 text-primary px-2 py-1 rounded-full text-xs font-montserrat font-bold">
              FEATURED
            </span>
          )}
        </div>
        
        <div className="absolute top-4 right-4 bg-white bg-opacity-90 text-primary px-2 py-1 rounded-full text-xs font-montserrat font-semibold">
          {course.level}
        </div>

        {/* Savings Badge */}
        {savingsPercentage > 0 && (
          <div className="absolute bottom-4 left-4 bg-red-500 text-white px-3 py-1 rounded-full text-sm font-montserrat font-bold">
            Save {savingsPercentage}%
          </div>
        )}

        {/* Preview Overlay */}
        {showPreview && (
          <Link
            href={`/courses/${course.id}`}
            className="absolute inset-0 flex items-center justify-center bg-black bg-opacity-0 hover:bg-opacity-30 transition-all duration-300"
          >
            <div className="bg-white text-primary px-4 py-2 rounded-lg font-montserrat font-semibold opacity-0 group-hover:opacity-100 transform scale-95 group-hover:scale-100 transition-all duration-300">
              Preview Course
            </div>
          </Link>
        )}
      </div>
      
      {/* Content */}
      <div className="p-6">
        <h3 className="text-xl font-playfair font-bold text-primary mb-3 group-hover:text-secondary transition-colors">
          {course.title}
        </h3>
        
        <p className="text-gray-600 font-helvetica leading-relaxed mb-4 line-clamp-2">
          {course.description}
        </p>
        
        {/* Course Stats */}
        <div className="flex items-center justify-between text-sm text-gray-500 mb-4">
          <div className="flex items-center">
            <UserGroupIcon className="h-4 w-4 mr-1" />
            <span className="font-montserrat">{course.student_count.toLocaleString()}</span>
          </div>
          <div className="flex items-center">
            <ClockIcon className="h-4 w-4 mr-1" />
            <span className="font-montserrat">{course.duration}</span>
          </div>
          <div className="flex items-center">
            <StarIcon className="h-4 w-4 mr-1 text-yellow-400" />
            <span className="font-montserrat">{course.rating}</span>
          </div>
        </div>

        {/* Additional Info */}
        <div className="flex items-center text-xs text-gray-500 mb-4 gap-4">
          <span className="font-montserrat">{course.lessons_count} lessons</span>
          {course.certificate_eligible && (
            <span className="flex items-center font-montserrat">
              🏆 Certificate included
            </span>
          )}
        </div>
        
        {/* Price and CTA */}
        <div className="flex items-center justify-between">
          <div>
            <div className="text-2xl font-playfair font-bold text-secondary">
              {course.price}
            </div>
            {course.original_price && (
              <div className="text-gray-400 line-through text-sm font-montserrat">
                {course.original_price}
              </div>
            )}
          </div>
          
          <Link
            href={`/courses/${course.id}`}
            className="group bg-primary hover:bg-secondary text-white px-4 py-2 rounded-lg transition-all duration-300 transform hover:scale-105 flex items-center font-montserrat font-semibold"
          >
            <span className="text-sm mr-2">Learn More</span>
            <ArrowRightIcon className="h-4 w-4 group-hover:translate-x-1 transition-transform" />
          </Link>
        </div>
      </div>
    </motion.div>
  )
}