'use client'

import { useState, useEffect } from 'react'
import { createClientSupabase } from '@/lib/supabase'
import { CourseProgress as CourseProgressType } from '@/lib/dashboard/types'
import { ProgressBar } from '@/components/dashboard/DashboardStats'
import Link from 'next/link'
import {
  BookOpenIcon,
  PlayIcon,
  AcademicCapIcon,
  ClockIcon,
  CalendarIcon,
  ArrowTopRightOnSquareIcon
} from '@heroicons/react/24/outline'

interface CourseProgressProps {
  userId: string
  limit?: number
}

export default function CourseProgress({ userId, limit = 6 }: CourseProgressProps) {
  const [courses, setCourses] = useState<CourseProgressType[]>([])
  const [loading, setLoading] = useState(true)
  const [activeTab, setActiveTab] = useState<'active' | 'completed'>('active')
  const supabase = createClientSupabase()

  useEffect(() => {
    loadCourseProgress()
  }, [userId, activeTab])

  const loadCourseProgress = async () => {
    try {
      setLoading(true)
      
      // Get enrollments with course details and progress
      const { data: enrollments, error } = await supabase
        .from('enrollments')
        .select(`
          *,
          courses:course_id (
            id,
            title,
            description,
            thumbnail,
            total_lessons,
            estimated_duration
          ),
          certificates:user_id (
            id,
            issued_at,
            download_url,
            verification_code
          )
        `)
        .eq('user_id', userId)
        .eq('status', activeTab === 'active' ? 'active' : 'completed')
        .order('updated_at', { ascending: false })
        .limit(limit)

      if (error) throw error

      // Transform data to match CourseProgressType
      const progressData: CourseProgressType[] = []

      for (const enrollment of enrollments || []) {
        if (!enrollment.courses) continue

        // Get lesson progress for this course
        const { data: lessonProgress } = await supabase
          .from('lesson_progress')
          .select('lesson_id, completed, watch_time')
          .eq('user_id', userId)
          .eq('course_id', enrollment.course_id)

        const completedLessons = lessonProgress?.filter(p => p.completed).length || 0
        const totalLessons = enrollment.courses.total_lessons || 0
        const progressPercentage = totalLessons > 0 ? (completedLessons / totalLessons) * 100 : 0

        // Calculate estimated time left
        const totalWatchTime = lessonProgress?.reduce((sum, p) => sum + (p.watch_time || 0), 0) || 0
        const estimatedDuration = enrollment.courses.estimated_duration || 0
        const estimatedTimeLeft = Math.max(0, estimatedDuration - totalWatchTime)

        const courseProgress: CourseProgressType = {
          courseId: enrollment.course_id,
          title: enrollment.courses.title,
          description: enrollment.courses.description || '',
          thumbnail: enrollment.courses.thumbnail || '',
          enrolledAt: enrollment.created_at,
          lastAccessed: enrollment.updated_at,
          progressPercentage: Math.round(progressPercentage),
          lessonsCompleted: completedLessons,
          totalLessons: totalLessons,
          estimatedTimeLeft: Math.round(estimatedTimeLeft / 3600), // Convert to hours
          certificate: enrollment.certificates ? {
            id: enrollment.certificates.id,
            issuedAt: enrollment.certificates.issued_at,
            downloadUrl: enrollment.certificates.download_url
          } : undefined
        }

        progressData.push(courseProgress)
      }

      setCourses(progressData)
    } catch (error) {
      console.error('Error loading course progress:', error)
    } finally {
      setLoading(false)
    }
  }

  const formatTimeAgo = (dateString: string) => {
    const date = new Date(dateString)
    const now = new Date()
    const diffInDays = Math.floor((now.getTime() - date.getTime()) / (1000 * 60 * 60 * 24))
    
    if (diffInDays === 0) return 'Today'
    if (diffInDays === 1) return 'Yesterday'
    if (diffInDays < 7) return `${diffInDays} days ago`
    if (diffInDays < 30) return `${Math.floor(diffInDays / 7)} weeks ago`
    return date.toLocaleDateString()
  }

  if (loading) {
    return (
      <div className="bg-white rounded-lg shadow">
        <div className="p-6 border-b border-gray-200">
          <h3 className="text-lg font-medium text-gray-900">Course Progress</h3>
        </div>
        <div className="p-6">
          <div className="animate-pulse space-y-4">
            {[...Array(3)].map((_, i) => (
              <div key={i} className="border rounded-lg p-4">
                <div className="flex items-center space-x-4">
                  <div className="w-16 h-16 bg-gray-200 rounded"></div>
                  <div className="flex-1 space-y-2">
                    <div className="h-4 bg-gray-200 rounded w-3/4"></div>
                    <div className="h-3 bg-gray-200 rounded w-1/2"></div>
                    <div className="h-2 bg-gray-200 rounded w-full"></div>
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
          <h3 className="text-lg font-medium text-gray-900">My Courses</h3>
          <Link 
            href="/member/courses"
            className="text-sm text-blue-600 hover:text-blue-800 font-medium flex items-center"
          >
            View All
            <ArrowTopRightOnSquareIcon className="ml-1 h-4 w-4" />
          </Link>
        </div>
        
        {/* Tabs */}
        <div className="mt-4">
          <nav className="flex space-x-8">
            <button
              onClick={() => setActiveTab('active')}
              className={`py-2 px-1 border-b-2 font-medium text-sm ${
                activeTab === 'active'
                  ? 'border-blue-500 text-blue-600'
                  : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
              }`}
            >
              In Progress
            </button>
            <button
              onClick={() => setActiveTab('completed')}
              className={`py-2 px-1 border-b-2 font-medium text-sm ${
                activeTab === 'completed'
                  ? 'border-blue-500 text-blue-600'
                  : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
              }`}
            >
              Completed
            </button>
          </nav>
        </div>
      </div>

      <div className="p-6">
        {courses.length === 0 ? (
          <div className="text-center py-8">
            <BookOpenIcon className="mx-auto h-12 w-12 text-gray-400" />
            <h3 className="mt-2 text-sm font-medium text-gray-900">
              {activeTab === 'active' ? 'No courses in progress' : 'No completed courses'}
            </h3>
            <p className="mt-1 text-sm text-gray-500">
              {activeTab === 'active' 
                ? 'Enroll in a course to start learning!' 
                : 'Complete some courses to see them here.'
              }
            </p>
            {activeTab === 'active' && (
              <div className="mt-6">
                <Link
                  href="/courses"
                  className="inline-flex items-center px-4 py-2 border border-transparent shadow-sm text-sm font-medium rounded-md text-white bg-blue-600 hover:bg-blue-700"
                >
                  Browse Courses
                </Link>
              </div>
            )}
          </div>
        ) : (
          <div className="space-y-4">
            {courses.map((course) => (
              <div key={course.courseId} className="border border-gray-200 rounded-lg p-4 hover:shadow-md transition-shadow duration-200">
                <div className="flex items-center space-x-4">
                  {/* Course Thumbnail */}
                  <div className="flex-shrink-0">
                    {course.thumbnail ? (
                      <img
                        src={course.thumbnail}
                        alt={course.title}
                        className="w-16 h-16 rounded-lg object-cover"
                      />
                    ) : (
                      <div className="w-16 h-16 bg-gray-200 rounded-lg flex items-center justify-center">
                        <BookOpenIcon className="h-8 w-8 text-gray-400" />
                      </div>
                    )}
                  </div>

                  {/* Course Info */}
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center justify-between">
                      <h4 className="text-lg font-medium text-gray-900 truncate">
                        {course.title}
                      </h4>
                      {course.certificate && (
                        <AcademicCapIcon className="h-6 w-6 text-green-600" title="Certificate earned" />
                      )}
                    </div>
                    
                    <p className="text-sm text-gray-500 mt-1 line-clamp-2">
                      {course.description}
                    </p>

                    {/* Progress Bar */}
                    <div className="mt-3">
                      <ProgressBar
                        value={course.lessonsCompleted}
                        max={course.totalLessons}
                        label={`${course.lessonsCompleted}/${course.totalLessons} lessons`}
                        color={course.progressPercentage === 100 ? 'green' : 'blue'}
                        showPercentage={true}
                      />
                    </div>

                    {/* Course Stats */}
                    <div className="flex items-center space-x-4 mt-3 text-sm text-gray-500">
                      <div className="flex items-center">
                        <CalendarIcon className="h-4 w-4 mr-1" />
                        Last accessed {formatTimeAgo(course.lastAccessed)}
                      </div>
                      {course.estimatedTimeLeft > 0 && (
                        <div className="flex items-center">
                          <ClockIcon className="h-4 w-4 mr-1" />
                          {course.estimatedTimeLeft}h remaining
                        </div>
                      )}
                    </div>
                  </div>

                  {/* Action Button */}
                  <div className="flex-shrink-0">
                    {activeTab === 'completed' && course.certificate ? (
                      <Link
                        href={course.certificate.downloadUrl}
                        className="inline-flex items-center px-3 py-2 border border-transparent text-sm leading-4 font-medium rounded-md text-white bg-green-600 hover:bg-green-700"
                        target="_blank"
                      >
                        <AcademicCapIcon className="h-4 w-4 mr-1" />
                        Certificate
                      </Link>
                    ) : (
                      <Link
                        href={`/courses/${course.courseId}`}
                        className="inline-flex items-center px-3 py-2 border border-transparent text-sm leading-4 font-medium rounded-md text-white bg-blue-600 hover:bg-blue-700"
                      >
                        <PlayIcon className="h-4 w-4 mr-1" />
                        {activeTab === 'active' ? 'Continue' : 'Review'}
                      </Link>
                    )}
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  )
}