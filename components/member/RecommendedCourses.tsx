'use client'

import { useState, useEffect } from 'react'
import { createClientSupabase } from '@/lib/supabase'
import Link from 'next/link'
import {
  BookOpenIcon,
  StarIcon,
  ClockIcon,
  UserGroupIcon,
  ArrowTopRightOnSquareIcon,
  SparklesIcon
} from '@heroicons/react/24/outline'

interface Course {
  id: string
  title: string
  description: string
  thumbnail: string
  price: number
  category: string
  rating: number
  enrollments: number
  duration: number
  instructor: string
  level: 'beginner' | 'intermediate' | 'advanced'
}

interface RecommendedCoursesProps {
  userId: string
  limit?: number
}

export default function RecommendedCourses({ userId, limit = 4 }: RecommendedCoursesProps) {
  const [courses, setCourses] = useState<Course[]>([])
  const [loading, setLoading] = useState(true)
  const supabase = createClientSupabase()

  useEffect(() => {
    loadRecommendedCourses()
  }, [userId])

  const loadRecommendedCourses = async () => {
    try {
      setLoading(true)

      // Get user's enrolled courses to understand preferences
      const { data: enrollments } = await supabase
        .from('enrollments')
        .select('course_id, courses:course_id(category, level)')
        .eq('user_id', userId)

      const enrolledCourseIds = enrollments?.map(e => e.course_id) || []
      const preferredCategories = enrollments?.map(e => e.courses?.category).filter(Boolean) || []

      // Get recommended courses based on:
      // 1. User's preferred categories
      // 2. Popular courses (high enrollment)
      // 3. Highly rated courses
      // 4. Exclude already enrolled courses
      let query = supabase
        .from('courses')
        .select(`
          id,
          title,
          description,
          thumbnail,
          price,
          category,
          rating,
          enrollments_count,
          estimated_duration,
          instructor,
          level,
          status
        `)
        .eq('status', 'published')
        .order('rating', { ascending: false })
        .order('enrollments_count', { ascending: false })
        .limit(limit * 2) // Get more to filter out enrolled courses

      // Exclude enrolled courses
      if (enrolledCourseIds.length > 0) {
        query = query.not('id', 'in', `(${enrolledCourseIds.join(',')})`)
      }

      const { data: allCourses, error } = await query

      if (error) throw error

      // Score and sort courses based on recommendation algorithm
      const scoredCourses = (allCourses || []).map(course => {
        let score = 0

        // Category preference score (40% weight)
        if (preferredCategories.includes(course.category)) {
          score += 40
        }

        // Rating score (30% weight)
        score += (course.rating || 0) * 6 // Max 30 points for 5-star rating

        // Popularity score (20% weight)
        const enrollmentScore = Math.min((course.enrollments_count || 0) / 100 * 20, 20)
        score += enrollmentScore

        // Newness score (10% weight) - could be based on creation date
        // For now, we'll use a random factor to add variety
        score += Math.random() * 10

        return {
          ...course,
          score
        }
      })

      // Sort by score and take the top courses
      const recommendedCourses = scoredCourses
        .sort((a, b) => b.score - a.score)
        .slice(0, limit)
        .map(course => ({
          id: course.id,
          title: course.title,
          description: course.description,
          thumbnail: course.thumbnail,
          price: course.price,
          category: course.category,
          rating: course.rating || 0,
          enrollments: course.enrollments_count || 0,
          duration: Math.round((course.estimated_duration || 0) / 3600), // Convert to hours
          instructor: course.instructor,
          level: course.level as 'beginner' | 'intermediate' | 'advanced'
        }))

      setCourses(recommendedCourses)
    } catch (error) {
      console.error('Error loading recommended courses:', error)
    } finally {
      setLoading(false)
    }
  }

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('en-NG', {
      style: 'currency',
      currency: 'NGN',
      minimumFractionDigits: 0
    }).format(amount)
  }

  const getLevelColor = (level: string) => {
    switch (level) {
      case 'beginner':
        return 'text-green-600 bg-green-100'
      case 'intermediate':
        return 'text-yellow-600 bg-yellow-100'
      case 'advanced':
        return 'text-red-600 bg-red-100'
      default:
        return 'text-gray-600 bg-gray-100'
    }
  }

  if (loading) {
    return (
      <div className="bg-white rounded-lg shadow">
        <div className="p-6 border-b border-gray-200">
          <h3 className="text-lg font-medium text-gray-900">Recommended for You</h3>
        </div>
        <div className="p-6">
          <div className="animate-pulse space-y-4">
            {[...Array(3)].map((_, i) => (
              <div key={i} className="border rounded-lg p-4">
                <div className="flex space-x-4">
                  <div className="w-20 h-20 bg-gray-200 rounded"></div>
                  <div className="flex-1 space-y-2">
                    <div className="h-4 bg-gray-200 rounded w-3/4"></div>
                    <div className="h-3 bg-gray-200 rounded w-1/2"></div>
                    <div className="h-3 bg-gray-200 rounded w-1/4"></div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    )
  }

  return (
    <div className="bg-white rounded-lg shadow">
      <div className="p-6 border-b border-gray-200">
        <div className="flex items-center justify-between">
          <div className="flex items-center">
            <SparklesIcon className="h-6 w-6 text-purple-600 mr-2" />
            <h3 className="text-lg font-medium text-gray-900">Recommended for You</h3>
          </div>
          <Link 
            href="/courses"
            className="text-sm text-blue-600 hover:text-blue-800 font-medium flex items-center"
          >
            View All
            <ArrowTopRightOnSquareIcon className="ml-1 h-4 w-4" />
          </Link>
        </div>
      </div>

      <div className="p-6">
        {courses.length === 0 ? (
          <div className="text-center py-8">
            <BookOpenIcon className="mx-auto h-12 w-12 text-gray-400" />
            <h3 className="mt-2 text-sm font-medium text-gray-900">No recommendations yet</h3>
            <p className="mt-1 text-sm text-gray-500">
              Enroll in a few courses to get personalized recommendations!
            </p>
            <div className="mt-6">
              <Link
                href="/courses"
                className="inline-flex items-center px-4 py-2 border border-transparent shadow-sm text-sm font-medium rounded-md text-white bg-blue-600 hover:bg-blue-700"
              >
                Explore Courses
              </Link>
            </div>
          </div>
        ) : (
          <div className="space-y-4">
            {courses.map((course) => (
              <div key={course.id} className="border border-gray-200 rounded-lg p-4 hover:shadow-md transition-shadow duration-200">
                <div className="flex space-x-4">
                  {/* Course Thumbnail */}
                  <div className="flex-shrink-0">
                    {course.thumbnail ? (
                      <img
                        src={course.thumbnail}
                        alt={course.title}
                        className="w-20 h-20 rounded-lg object-cover"
                      />
                    ) : (
                      <div className="w-20 h-20 bg-gray-200 rounded-lg flex items-center justify-center">
                        <BookOpenIcon className="h-10 w-10 text-gray-400" />
                      </div>
                    )}
                  </div>

                  {/* Course Info */}
                  <div className="flex-1 min-w-0">
                    <div className="flex items-start justify-between">
                      <div className="flex-1">
                        <h4 className="text-base font-medium text-gray-900 line-clamp-1">
                          {course.title}
                        </h4>
                        <p className="text-sm text-gray-500 mt-1 line-clamp-2">
                          {course.description}
                        </p>
                      </div>
                      <div className="ml-4 text-right">
                        <p className="text-lg font-bold text-gray-900">
                          {course.price === 0 ? 'Free' : formatCurrency(course.price)}
                        </p>
                      </div>
                    </div>

                    {/* Course Meta */}
                    <div className="flex items-center space-x-4 mt-3">
                      <div className="flex items-center">
                        <StarIcon className="h-4 w-4 text-yellow-400 mr-1" />
                        <span className="text-sm text-gray-600">
                          {course.rating.toFixed(1)}
                        </span>
                      </div>
                      
                      <div className="flex items-center">
                        <UserGroupIcon className="h-4 w-4 text-gray-400 mr-1" />
                        <span className="text-sm text-gray-600">
                          {course.enrollments} students
                        </span>
                      </div>
                      
                      <div className="flex items-center">
                        <ClockIcon className="h-4 w-4 text-gray-400 mr-1" />
                        <span className="text-sm text-gray-600">
                          {course.duration}h
                        </span>
                      </div>

                      <span className={`inline-flex items-center px-2 py-1 rounded-full text-xs font-medium ${getLevelColor(course.level)}`}>
                        {course.level}
                      </span>
                    </div>

                    {/* Category and Instructor */}
                    <div className="flex items-center justify-between mt-3">
                      <span className="inline-flex items-center px-2 py-1 rounded-full text-xs font-medium bg-blue-100 text-blue-600">
                        {course.category}
                      </span>
                      <span className="text-xs text-gray-500">
                        by {course.instructor}
                      </span>
                    </div>
                  </div>
                </div>

                {/* Action Button */}
                <div className="mt-4 flex justify-end">
                  <Link
                    href={`/courses/${course.id}`}
                    className="inline-flex items-center px-4 py-2 border border-transparent text-sm font-medium rounded-md text-white bg-blue-600 hover:bg-blue-700"
                  >
                    View Course
                  </Link>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  )
}