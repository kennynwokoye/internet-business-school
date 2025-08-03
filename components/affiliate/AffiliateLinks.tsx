'use client'

import { useState, useEffect } from 'react'
import { createClientSupabase } from '@/lib/supabase'
import { generateAffiliateLink } from '@/lib/affiliate-tracking'
import toast from 'react-hot-toast'
import { 
  LinkIcon, 
  ClipboardDocumentIcon, 
  EyeIcon,
  CurrencyDollarIcon,
  PlusIcon,
  ChartBarIcon 
} from '@heroicons/react/24/outline'

interface AffiliateLinksProps {
  affiliateId: string
}

interface Course {
  id: string
  title: string
  price: number
  affiliate_commission_percentage: number
  slug: string
}

interface AffiliateLink {
  id: string
  course_id: string | null
  tracking_code: string
  clicks: number
  conversions: number
  earnings: number
  created_at: string
  courses?: Course
}

export default function AffiliateLinks({ affiliateId }: AffiliateLinksProps) {
  const [links, setLinks] = useState<AffiliateLink[]>([])
  const [courses, setCourses] = useState<Course[]>([])
  const [loading, setLoading] = useState(true)
  const [creating, setCreating] = useState(false)
  const [selectedCourse, setSelectedCourse] = useState<string>('')
  const supabase = createClientSupabase()

  useEffect(() => {
    loadData()
  }, [])

  const loadData = async () => {
    try {
      // Load existing affiliate links
      const { data: linksData, error: linksError } = await supabase
        .from('affiliate_links')
        .select(`
          *,
          courses (
            id,
            title,
            price,
            affiliate_commission_percentage,
            slug
          )
        `)
        .eq('affiliate_id', affiliateId)
        .order('created_at', { ascending: false })

      if (linksError) throw linksError
      setLinks(linksData || [])

      // Load available courses
      const { data: coursesData, error: coursesError } = await supabase
        .from('courses')
        .select('id, title, price, affiliate_commission_percentage, slug')
        .eq('status', 'published')
        .order('title')

      if (coursesError) throw coursesError
      setCourses(coursesData || [])
    } catch (error) {
      console.error('Error loading data:', error)
      toast.error('Error loading affiliate links')
    } finally {
      setLoading(false)
    }
  }

  const createNewLink = async () => {
    if (!selectedCourse && selectedCourse !== 'general') {
      toast.error('Please select a course or general link')
      return
    }

    setCreating(true)
    try {
      const courseId = selectedCourse === 'general' ? undefined : selectedCourse
      const baseUrl = window.location.origin
      
      const newLink = await generateAffiliateLink(affiliateId, courseId, baseUrl)
      
      if (newLink) {
        toast.success('Affiliate link created successfully!')
        setSelectedCourse('')
        loadData() // Reload the links
      } else {
        toast.error('Error creating affiliate link')
      }
    } catch (error) {
      console.error('Error creating link:', error)
      toast.error('Error creating affiliate link')
    } finally {
      setCreating(false)
    }
  }

  const copyToClipboard = async (link: string) => {
    try {
      await navigator.clipboard.writeText(link)
      toast.success('Link copied to clipboard!')
    } catch (error) {
      toast.error('Failed to copy link')
    }
  }

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('en-NG', {
      style: 'currency',
      currency: 'NGN',
      minimumFractionDigits: 0
    }).format(amount)
  }

  const generateFullLink = (link: AffiliateLink) => {
    const baseUrl = typeof window !== 'undefined' ? window.location.origin : 'https://internetbusinessschool.ng'
    
    if (link.course_id && link.courses) {
      return `${baseUrl}/courses/${link.courses.slug}?ref=${link.tracking_code}`
    } else {
      return `${baseUrl}/courses?ref=${link.tracking_code}`
    }
  }

  const getCommissionInfo = (link: AffiliateLink) => {
    if (link.course_id && link.courses) {
      const commission = link.courses.affiliate_commission_percentage
      const potential = (link.courses.price * commission) / 100
      return { commission, potential }
    }
    return { commission: 'Varies', potential: 'Varies' }
  }

  if (loading) {
    return (
      <div className="flex justify-center items-center h-64">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
      </div>
    )
  }

  return (
    <div className="space-y-6">
      {/* Create New Link */}
      <div className="bg-white rounded-lg shadow p-6">
        <h3 className="text-lg font-medium text-gray-900 mb-4 flex items-center">
          <PlusIcon className="h-5 w-5 mr-2" />
          Create New Affiliate Link
        </h3>
        
        <div className="flex space-x-4">
          <div className="flex-1">
            <select
              value={selectedCourse}
              onChange={(e) => setSelectedCourse(e.target.value)}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            >
              <option value="">Select a course or general link</option>
              <option value="general">General Link (All Courses)</option>
              {courses.map((course) => (
                <option key={course.id} value={course.id}>
                  {course.title} - {course.affiliate_commission_percentage}% commission
                </option>
              ))}
            </select>
          </div>
          <button
            onClick={createNewLink}
            disabled={creating || !selectedCourse}
            className="bg-blue-600 text-white px-6 py-2 rounded-lg hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
          >
            {creating ? 'Creating...' : 'Create Link'}
          </button>
        </div>

        {selectedCourse && selectedCourse !== 'general' && (
          <div className="mt-4 p-4 bg-blue-50 rounded-lg">
            {(() => {
              const course = courses.find(c => c.id === selectedCourse)
              if (!course) return null
              
              const commission = course.affiliate_commission_percentage
              const potential = (course.price * commission) / 100
              
              return (
                <div className="flex items-center justify-between">
                  <div>
                    <p className="font-medium text-blue-900">{course.title}</p>
                    <p className="text-sm text-blue-700">
                      Course Price: {formatCurrency(course.price)}
                    </p>
                  </div>
                  <div className="text-right">
                    <p className="font-medium text-blue-900">{commission}% Commission</p>
                    <p className="text-sm text-blue-700">
                      Earn: {formatCurrency(potential)} per sale
                    </p>
                  </div>
                </div>
              )
            })()}
          </div>
        )}
      </div>

      {/* Existing Links */}
      <div className="bg-white rounded-lg shadow">
        <div className="px-6 py-4 border-b border-gray-200">
          <h3 className="text-lg font-medium text-gray-900 flex items-center">
            <LinkIcon className="h-5 w-5 mr-2" />
            Your Affiliate Links
          </h3>
        </div>

        {links.length > 0 ? (
          <div className="divide-y divide-gray-200">
            {links.map((link) => {
              const fullLink = generateFullLink(link)
              const { commission, potential } = getCommissionInfo(link)
              
              return (
                <div key={link.id} className="p-6">
                  <div className="flex items-start justify-between">
                    <div className="flex-1">
                      <div className="flex items-center space-x-2 mb-2">
                        <h4 className="font-medium text-gray-900">
                          {link.course_id && link.courses 
                            ? link.courses.title 
                            : 'General Link (All Courses)'}
                        </h4>
                        <span className="bg-blue-100 text-blue-800 text-xs px-2 py-1 rounded-full">
                          {commission}% commission
                        </span>
                      </div>
                      
                      <div className="bg-gray-50 rounded-lg p-3 mb-3">
                        <div className="flex items-center justify-between">
                          <code className="text-sm text-gray-600 break-all">{fullLink}</code>
                          <button
                            onClick={() => copyToClipboard(fullLink)}
                            className="ml-2 p-1 text-gray-400 hover:text-gray-600"
                            title="Copy to clipboard"
                          >
                            <ClipboardDocumentIcon className="h-4 w-4" />
                          </button>
                        </div>
                      </div>

                      <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-sm">
                        <div className="flex items-center space-x-1">
                          <EyeIcon className="h-4 w-4 text-gray-400" />
                          <span className="text-gray-600">Clicks:</span>
                          <span className="font-medium">{link.clicks}</span>
                        </div>
                        <div className="flex items-center space-x-1">
                          <ChartBarIcon className="h-4 w-4 text-gray-400" />
                          <span className="text-gray-600">Conversions:</span>
                          <span className="font-medium">{link.conversions}</span>
                        </div>
                        <div className="flex items-center space-x-1">
                          <CurrencyDollarIcon className="h-4 w-4 text-gray-400" />
                          <span className="text-gray-600">Earnings:</span>
                          <span className="font-medium text-green-600">
                            {formatCurrency(link.earnings)}
                          </span>
                        </div>
                        <div className="flex items-center space-x-1">
                          <span className="text-gray-600">Rate:</span>
                          <span className="font-medium">
                            {link.clicks > 0 ? ((link.conversions / link.clicks) * 100).toFixed(1) : 0}%
                          </span>
                        </div>
                      </div>

                      {link.course_id && link.courses && (
                        <div className="mt-2 text-xs text-gray-500">
                          Course Price: {formatCurrency(link.courses.price)} • 
                          Potential per sale: {formatCurrency(potential as number)}
                        </div>
                      )}
                    </div>
                  </div>
                </div>
              )
            })}
          </div>
        ) : (
          <div className="p-12 text-center">
            <LinkIcon className="h-12 w-12 text-gray-400 mx-auto mb-4" />
            <h3 className="text-lg font-medium text-gray-900 mb-2">No affiliate links yet</h3>
            <p className="text-gray-500">Create your first affiliate link to start earning commissions</p>
          </div>
        )}
      </div>

      {/* Tips */}
      <div className="bg-blue-50 rounded-lg p-6">
        <h4 className="font-medium text-blue-900 mb-3">Affiliate Link Tips</h4>
        <ul className="space-y-2 text-sm text-blue-800">
          <li>• <strong>Course-specific links</strong> direct users to a specific course page</li>
          <li>• <strong>General links</strong> take users to the course catalog and track any purchase</li>
          <li>• <strong>90-day cookie attribution</strong> - you get credit for sales within 90 days of click</li>
          <li>• <strong>Account attribution</strong> - also tracks if they create account within 30 days</li>
          <li>• Track performance and focus on links with higher conversion rates</li>
          <li>• Use course-specific links in targeted promotions for better results</li>
        </ul>
      </div>
    </div>
  )
}