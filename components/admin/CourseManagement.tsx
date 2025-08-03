'use client'

import { useState, useEffect } from 'react'
import { createClientSupabase } from '@/lib/supabase'
import { AdminCourseData } from '@/lib/dashboard/types'
import {
  BookOpenIcon,
  MagnifyingGlassIcon,
  EllipsisVerticalIcon,
  PlusIcon,
  EyeIcon,
  PencilIcon,
  TrashIcon,
  ArrowTopRightOnSquareIcon,
  CalendarIcon,
  UserGroupIcon,
  CurrencyDollarIcon,
  StarIcon
} from '@heroicons/react/24/outline'

export default function CourseManagement() {
  const [courses, setCourses] = useState<AdminCourseData[]>([])
  const [loading, setLoading] = useState(true)
  const [searchTerm, setSearchTerm] = useState('')
  const [statusFilter, setStatusFilter] = useState<string>('all')
  const [categoryFilter, setCategoryFilter] = useState<string>('all')
  const [showDropdown, setShowDropdown] = useState<string | null>(null)
  const supabase = createClientSupabase()

  useEffect(() => {
    loadCourses()
  }, [])

  const loadCourses = async () => {
    try {
      setLoading(true)
      
      // Get courses with enrollment and revenue data
      const { data: coursesData, error } = await supabase
        .from('courses')
        .select(`
          id,
          title,
          description,
          instructor,
          price,
          category,
          status,
          created_at,
          updated_at
        `)
        .order('created_at', { ascending: false })
        .limit(10)

      if (error) throw error

      // Enhance with additional data
      const enhancedCourses = await Promise.all(
        (coursesData || []).map(async (course) => {
          // Get enrollment count
          const { data: enrollments } = await supabase
            .from('enrollments')
            .select('id')
            .eq('course_id', course.id)

          // Get revenue from orders
          const { data: orders } = await supabase
            .from('order_items')
            .select('price, quantity')
            .eq('course_id', course.id)

          const revenue = orders?.reduce((sum, item) => sum + (item.price * item.quantity), 0) || 0

          // Get average rating
          const { data: reviews } = await supabase
            .from('course_reviews')
            .select('rating')
            .eq('course_id', course.id)

          const totalRating = reviews?.reduce((sum, review) => sum + review.rating, 0) || 0
          const avgRating = reviews && reviews.length > 0 ? totalRating / reviews.length : 0

          const courseData: AdminCourseData = {
            id: course.id,
            title: course.title,
            description: course.description || '',
            instructor: course.instructor || 'Unknown',
            price: course.price || 0,
            category: course.category || 'Uncategorized',
            status: course.status as 'draft' | 'published' | 'archived',
            createdAt: course.created_at,
            updatedAt: course.updated_at,
            enrollments: enrollments?.length || 0,
            revenue,
            rating: avgRating,
            reviews: reviews?.length || 0
          }

          return courseData
        })
      )

      setCourses(enhancedCourses)
    } catch (error) {
      console.error('Error loading courses:', error)
    } finally {
      setLoading(false)
    }
  }

  const filteredCourses = courses.filter(course => {
    const matchesSearch = course.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         course.instructor.toLowerCase().includes(searchTerm.toLowerCase())
    const matchesStatus = statusFilter === 'all' || course.status === statusFilter
    const matchesCategory = categoryFilter === 'all' || course.category === categoryFilter
    
    return matchesSearch && matchesStatus && matchesCategory
  })

  const handleCourseAction = async (courseId: string, action: 'publish' | 'draft' | 'archive' | 'delete') => {
    try {
      if (action === 'delete') {
        const { error } = await supabase
          .from('courses')
          .delete()
          .eq('id', courseId)

        if (error) throw error

        // Remove from local state
        setCourses(courses.filter(course => course.id !== courseId))
      } else {
        const { error } = await supabase
          .from('courses')
          .update({ status: action === 'publish' ? 'published' : action })
          .eq('id', courseId)

        if (error) throw error

        // Update local state
        setCourses(courses.map(course => 
          course.id === courseId ? { ...course, status: action as any } : course
        ))
      }

      setShowDropdown(null)
    } catch (error) {
      console.error('Error updating course:', error)
    }
  }

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('en-NG', {
      style: 'currency',
      currency: 'NGN',
      minimumFractionDigits: 0
    }).format(amount)
  }

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric'
    })
  }

  const getStatusBadge = (status: string) => {
    const colors = {
      published: 'bg-green-100 text-green-800',
      draft: 'bg-yellow-100 text-yellow-800',
      archived: 'bg-gray-100 text-gray-800'
    }
    
    return (
      <span className={`inline-flex items-center px-2 py-1 rounded-full text-xs font-medium ${colors[status as keyof typeof colors] || colors.draft}`}>
        {status.charAt(0).toUpperCase() + status.slice(1)}
      </span>
    )
  }

  const categories = Array.from(new Set(courses.map(course => course.category)))

  if (loading) {
    return (
      <div className="bg-white rounded-lg shadow">
        <div className="p-6 border-b border-gray-200">
          <h3 className="text-lg font-medium text-gray-900">Course Management</h3>
        </div>
        <div className="p-6">
          <div className="animate-pulse space-y-4">
            {[...Array(5)].map((_, i) => (
              <div key={i} className="flex items-center space-x-4">
                <div className="w-16 h-16 bg-gray-200 rounded"></div>
                <div className="flex-1 space-y-2">
                  <div className="h-4 bg-gray-200 rounded w-3/4"></div>
                  <div className="h-3 bg-gray-200 rounded w-1/2"></div>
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
            <BookOpenIcon className="h-6 w-6 text-green-600 mr-2" />
            <h3 className="text-lg font-medium text-gray-900">Recent Courses</h3>
          </div>
          <div className="flex items-center space-x-2">
            <a
              href="/admin/courses/new"
              className="inline-flex items-center px-3 py-2 border border-transparent text-sm leading-4 font-medium rounded-md text-white bg-green-600 hover:bg-green-700"
            >
              <PlusIcon className="h-4 w-4 mr-1" />
              New Course
            </a>
            <a
              href="/admin/courses"
              className="text-sm text-blue-600 hover:text-blue-800 font-medium flex items-center"
            >
              Manage All
              <ArrowTopRightOnSquareIcon className="ml-1 h-4 w-4" />
            </a>
          </div>
        </div>

        {/* Filters */}
        <div className="mt-4 flex flex-col sm:flex-row space-y-2 sm:space-y-0 sm:space-x-4">
          <div className="relative flex-1">
            <MagnifyingGlassIcon className="h-5 w-5 absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" />
            <input
              type="text"
              placeholder="Search courses..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 w-full"
            />
          </div>

          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
          >
            <option value="all">All Status</option>
            <option value="published">Published</option>
            <option value="draft">Draft</option>
            <option value="archived">Archived</option>
          </select>

          <select
            value={categoryFilter}
            onChange={(e) => setCategoryFilter(e.target.value)}
            className="px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
          >
            <option value="all">All Categories</option>
            {categories.map(category => (
              <option key={category} value={category}>{category}</option>
            ))}
          </select>
        </div>
      </div>

      <div className="p-6">
        {filteredCourses.length === 0 ? (
          <div className="text-center py-8">
            <BookOpenIcon className="mx-auto h-12 w-12 text-gray-400" />
            <h3 className="mt-2 text-sm font-medium text-gray-900">No courses found</h3>
            <p className="mt-1 text-sm text-gray-500">
              Get started by creating a new course.
            </p>
            <div className="mt-6">
              <a
                href="/admin/courses/new"
                className="inline-flex items-center px-4 py-2 border border-transparent shadow-sm text-sm font-medium rounded-md text-white bg-green-600 hover:bg-green-700"
              >
                <PlusIcon className="h-4 w-4 mr-2" />
                Create Course
              </a>
            </div>
          </div>
        ) : (
          <div className="space-y-4">
            {filteredCourses.map((course) => (
              <div key={course.id} className="border border-gray-200 rounded-lg p-4 hover:shadow-md transition-shadow duration-200">
                <div className="flex items-center justify-between">
                  <div className="flex items-center space-x-4 flex-1">
                    {/* Course thumbnail placeholder */}
                    <div className="flex-shrink-0">
                      <div className="w-16 h-16 bg-gray-200 rounded-lg flex items-center justify-center">
                        <BookOpenIcon className="h-8 w-8 text-gray-400" />
                      </div>
                    </div>

                    {/* Course info */}
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center justify-between">
                        <h4 className="text-lg font-medium text-gray-900 truncate">
                          {course.title}
                        </h4>
                        {getStatusBadge(course.status)}
                      </div>
                      
                      <p className="text-sm text-gray-500 mt-1 line-clamp-2">
                        {course.description}
                      </p>

                      <div className="flex items-center space-x-4 mt-2 text-sm text-gray-500">
                        <div className="flex items-center">
                          <UserGroupIcon className="h-4 w-4 mr-1" />
                          {course.enrollments} students
                        </div>
                        
                        <div className="flex items-center">
                          <CurrencyDollarIcon className="h-4 w-4 mr-1" />
                          {formatCurrency(course.revenue)} revenue
                        </div>
                        
                        {course.rating > 0 && (
                          <div className="flex items-center">
                            <StarIcon className="h-4 w-4 mr-1 text-yellow-400" />
                            {course.rating.toFixed(1)} ({course.reviews})
                          </div>
                        )}
                        
                        <div className="flex items-center">
                          <CalendarIcon className="h-4 w-4 mr-1" />
                          {formatDate(course.updatedAt)}
                        </div>
                      </div>

                      <div className="flex items-center justify-between mt-2">
                        <div className="flex items-center space-x-2">
                          <span className="text-sm font-medium text-gray-900">
                            {course.price === 0 ? 'Free' : formatCurrency(course.price)}
                          </span>
                          <span className="text-sm text-gray-500">by {course.instructor}</span>
                        </div>
                        <span className="inline-flex items-center px-2 py-1 rounded-full text-xs font-medium bg-blue-100 text-blue-600">
                          {course.category}
                        </span>
                      </div>
                    </div>
                  </div>

                  {/* Actions */}
                  <div className="ml-4 flex-shrink-0 relative">
                    <button
                      onClick={() => setShowDropdown(showDropdown === course.id ? null : course.id)}
                      className="text-gray-400 hover:text-gray-600 p-1 rounded-full hover:bg-gray-100"
                    >
                      <EllipsisVerticalIcon className="h-5 w-5" />
                    </button>

                    {showDropdown === course.id && (
                      <div className="absolute right-0 mt-2 w-48 bg-white rounded-md shadow-lg ring-1 ring-black ring-opacity-5 z-10">
                        <div className="py-1">
                          <a
                            href={`/courses/${course.id}`}
                            className="flex items-center px-4 py-2 text-sm text-gray-700 hover:bg-gray-100"
                          >
                            <EyeIcon className="h-4 w-4 mr-2" />
                            View Course
                          </a>
                          <a
                            href={`/admin/courses/${course.id}/edit`}
                            className="flex items-center px-4 py-2 text-sm text-gray-700 hover:bg-gray-100"
                          >
                            <PencilIcon className="h-4 w-4 mr-2" />
                            Edit Course
                          </a>
                          
                          {course.status === 'draft' && (
                            <button
                              onClick={() => handleCourseAction(course.id, 'publish')}
                              className="flex items-center w-full text-left px-4 py-2 text-sm text-green-700 hover:bg-green-50"
                            >
                              Publish
                            </button>
                          )}
                          
                          {course.status === 'published' && (
                            <button
                              onClick={() => handleCourseAction(course.id, 'archive')}
                              className="flex items-center w-full text-left px-4 py-2 text-sm text-yellow-700 hover:bg-yellow-50"
                            >
                              Archive
                            </button>
                          )}
                          
                          <button
                            onClick={() => handleCourseAction(course.id, 'delete')}
                            className="flex items-center w-full text-left px-4 py-2 text-sm text-red-700 hover:bg-red-50"
                          >
                            <TrashIcon className="h-4 w-4 mr-2" />
                            Delete
                          </button>
                        </div>
                      </div>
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