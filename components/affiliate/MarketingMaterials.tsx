'use client'

import { useState, useEffect } from 'react'
import { createClientSupabase } from '@/lib/supabase'
import toast from 'react-hot-toast'
import { 
  PhotoIcon,
  DocumentTextIcon,
  ClipboardDocumentIcon,
  EnvelopeIcon,
  DevicePhoneMobileIcon,
  GlobeAltIcon,
  PlayIcon
} from '@heroicons/react/24/outline'

interface MarketingMaterialsProps {
  affiliateId: string
}

interface Course {
  id: string
  title: string
  price: number
  description: string
  slug: string
  affiliate_commission_percentage: number
}

export default function MarketingMaterials({ affiliateId }: MarketingMaterialsProps) {
  const [courses, setCourses] = useState<Course[]>([])
  const [selectedCourse, setSelectedCourse] = useState<string>('')
  const [selectedMaterial, setSelectedMaterial] = useState<string>('banners')
  const [trackingCode, setTrackingCode] = useState<string>('')
  const [loading, setLoading] = useState(true)
  const supabase = createClientSupabase()

  useEffect(() => {
    loadCourses()
    loadTrackingCode()
  }, [])

  const loadCourses = async () => {
    try {
      const { data, error } = await supabase
        .from('courses')
        .select('id, title, price, description, slug, affiliate_commission_percentage')
        .eq('status', 'published')
        .order('title')

      if (error) throw error
      setCourses(data || [])
      if (data && data.length > 0) {
        setSelectedCourse(data[0].id)
      }
    } catch (error) {
      console.error('Error loading courses:', error)
    } finally {
      setLoading(false)
    }
  }

  const loadTrackingCode = async () => {
    try {
      const { data, error } = await supabase
        .from('affiliate_links')
        .select('tracking_code')
        .eq('affiliate_id', affiliateId)
        .is('course_id', null)
        .limit(1)
        .single()

      if (data) {
        setTrackingCode(data.tracking_code)
      }
    } catch (error) {
      // If no general link exists, we'll generate one when needed
      console.log('No general tracking code found')
    }
  }

  const copyToClipboard = async (content: string) => {
    try {
      await navigator.clipboard.writeText(content)
      toast.success('Copied to clipboard!')
    } catch (error) {
      toast.error('Failed to copy content')
    }
  }

  const getAffiliateLink = (courseSlug?: string) => {
    const baseUrl = typeof window !== 'undefined' ? window.location.origin : 'https://internetbusinessschool.ng'
    if (courseSlug) {
      return `${baseUrl}/courses/${courseSlug}?ref=${trackingCode}`
    }
    return `${baseUrl}/courses?ref=${trackingCode}`
  }

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('en-NG', {
      style: 'currency',
      currency: 'NGN',
      minimumFractionDigits: 0
    }).format(amount)
  }

  const selectedCourseData = courses.find(c => c.id === selectedCourse)

  // Email Templates
  const emailTemplates = {
    coursePromotion: `Subject: Transform Your Business with ${selectedCourseData?.title || '[Course Name]'}

Hi [Name],

I wanted to share something exciting with you that has completely transformed how I approach online business.

${selectedCourseData?.title || '[Course Title]'} is an incredible course that teaches ${selectedCourseData?.description || '[Course Description]'}.

Here's what makes this course special:
✅ Practical, actionable strategies you can implement immediately
✅ Step-by-step guidance from industry experts
✅ Real-world case studies and examples
✅ Lifetime access to all materials

The investment is only ${selectedCourseData ? formatCurrency(selectedCourseData.price) : '[Price]'}, but the value you'll get is worth 10x that amount.

👉 Get instant access here: ${selectedCourseData ? getAffiliateLink(selectedCourseData.slug) : '[Affiliate Link]'}

Don't wait – this knowledge could be the game-changer your business needs.

To your success,
[Your Name]

P.S. If you have any questions about the course, feel free to reach out. I'm here to help!`,

    testimonial: `Subject: How I [Achieved Result] Using This Course

Hey [Name],

A few months ago, I was struggling with [specific problem related to course topic].

Then I discovered ${selectedCourseData?.title || '[Course Name]'}, and everything changed.

Here's what I learned:
• [Key learning point 1]
• [Key learning point 2]
• [Key learning point 3]

The results? [Share your specific results or transformation]

If you're dealing with similar challenges, this course might be exactly what you need.

Check it out here: ${selectedCourseData ? getAffiliateLink(selectedCourseData.slug) : '[Affiliate Link]'}

Best regards,
[Your Name]`,

    urgency: `Subject: ⏰ Last Chance - ${selectedCourseData?.title || '[Course Name]'}

Hi [Name],

This is your final reminder about ${selectedCourseData?.title || '[Course Name]'}.

🔥 Special enrollment period ends soon
💯 Limited-time pricing: ${selectedCourseData ? formatCurrency(selectedCourseData.price) : '[Price]'}
📈 Join thousands of successful students

Don't miss out on this opportunity to:
→ [Benefit 1]
→ [Benefit 2]
→ [Benefit 3]

Secure your spot now: ${selectedCourseData ? getAffiliateLink(selectedCourseData.slug) : '[Affiliate Link]'}

Time is running out!

[Your Name]`
  }

  // Social Media Templates
  const socialTemplates = {
    facebook: `🚀 Just discovered an amazing course that's transforming how people build online businesses!

${selectedCourseData?.title || '[Course Name]'} teaches you ${selectedCourseData?.description || '[description]'}

For only ${selectedCourseData ? formatCurrency(selectedCourseData.price) : '[Price]'}, you get:
✅ [Key benefit 1]
✅ [Key benefit 2] 
✅ [Key benefit 3]

Perfect for anyone serious about online success!

Learn more: ${selectedCourseData ? getAffiliateLink(selectedCourseData.slug) : '[Affiliate Link]'}

#OnlineBusiness #Entrepreneurship #Success`,

    instagram: `💡 Game-changing course alert! 

${selectedCourseData?.title || '[Course Name]'} is exactly what you need to level up your online business game 📈

Investment: ${selectedCourseData ? formatCurrency(selectedCourseData.price) : '[Price]'}
Value: Priceless 💎

Link in bio ⬆️

#entrepreneur #onlinebusiness #success #hustle #digitalmarketing #businesstips`,

    twitter: `Just found the perfect course for anyone serious about online business success! 

${selectedCourseData?.title || '[Course Name]'} - ${selectedCourseData ? formatCurrency(selectedCourseData.price) : '[Price]'}

Everything you need to know: ${selectedCourseData ? getAffiliateLink(selectedCourseData.slug) : '[Affiliate Link]'}

#OnlineBusiness #Success`,

    whatsapp: `Hey! 👋

I came across this incredible course and thought you might be interested:

*${selectedCourseData?.title || '[Course Name]'}*

It covers ${selectedCourseData?.description || '[description]'} and the price is really reasonable at ${selectedCourseData ? formatCurrency(selectedCourseData.price) : '[Price]'}.

Check it out: ${selectedCourseData ? getAffiliateLink(selectedCourseData.slug) : '[Affiliate Link]'}

Let me know what you think! 😊`
  }

  // Banner HTML
  const bannerCode = `<!-- ${selectedCourseData?.title || 'Course'} Banner -->
<a href="${selectedCourseData ? getAffiliateLink(selectedCourseData.slug) : '[Affiliate Link]'}" target="_blank">
  <img src="https://internetbusinessschool.ng/banners/${selectedCourse}-banner.jpg" 
       alt="${selectedCourseData?.title || 'Course'} - Start Learning Today!" 
       style="max-width: 100%; height: auto; border: none;" />
</a>`

  const materialTypes = [
    { id: 'banners', name: 'Banners & Graphics', icon: PhotoIcon },
    { id: 'emails', name: 'Email Templates', icon: EnvelopeIcon },
    { id: 'social', name: 'Social Media', icon: DevicePhoneMobileIcon },
    { id: 'articles', name: 'Blog Articles', icon: DocumentTextIcon },
    { id: 'videos', name: 'Video Scripts', icon: PlayIcon },
  ]

  if (loading) {
    return (
      <div className="flex justify-center items-center h-64">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
      </div>
    )
  }

  return (
    <div className="space-y-6">
      {/* Course and Material Type Selection */}
      <div className="bg-white rounded-lg shadow p-6">
        <h3 className="text-lg font-medium text-gray-900 mb-4">Marketing Materials</h3>
        
        <div className="grid md:grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Select Course
            </label>
            <select
              value={selectedCourse}
              onChange={(e) => setSelectedCourse(e.target.value)}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
            >
              {courses.map((course) => (
                <option key={course.id} value={course.id}>
                  {course.title}
                </option>
              ))}
            </select>
          </div>
          
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Material Type
            </label>
            <select
              value={selectedMaterial}
              onChange={(e) => setSelectedMaterial(e.target.value)}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
            >
              {materialTypes.map((type) => (
                <option key={type.id} value={type.id}>
                  {type.name}
                </option>
              ))}
            </select>
          </div>
        </div>

        {selectedCourseData && (
          <div className="mt-4 p-4 bg-blue-50 rounded-lg">
            <h4 className="font-medium text-blue-900">{selectedCourseData.title}</h4>
            <p className="text-sm text-blue-700 mb-2">{selectedCourseData.description}</p>
            <div className="flex items-center justify-between">
              <span className="text-sm text-blue-600">
                Price: {formatCurrency(selectedCourseData.price)}
              </span>
              <span className="text-sm text-green-600 font-medium">
                Your Commission: {selectedCourseData.affiliate_commission_percentage}% 
                ({formatCurrency((selectedCourseData.price * selectedCourseData.affiliate_commission_percentage) / 100)})
              </span>
            </div>
          </div>
        )}
      </div>

      {/* Banners & Graphics */}
      {selectedMaterial === 'banners' && (
        <div className="bg-white rounded-lg shadow p-6">
          <h4 className="text-lg font-medium text-gray-900 mb-4 flex items-center">
            <PhotoIcon className="h-5 w-5 mr-2" />
            Banners & Graphics
          </h4>
          
          <div className="space-y-6">
            <div>
              <h5 className="font-medium text-gray-900 mb-2">300x250 Banner (Rectangle)</h5>
              <div className="bg-gray-100 rounded-lg p-4 text-center">
                <div className="bg-blue-600 text-white p-8 rounded inline-block">
                  <h3 className="text-lg font-bold">{selectedCourseData?.title}</h3>
                  <p className="text-sm mt-2">Transform Your Business Today</p>
                  <div className="mt-3 bg-white text-blue-600 px-4 py-2 rounded font-medium text-sm">
                    Start Learning - {selectedCourseData ? formatCurrency(selectedCourseData.price) : 'Learn More'}
                  </div>
                </div>
              </div>
              <div className="mt-2">
                <button
                  onClick={() => copyToClipboard(bannerCode)}
                  className="text-sm text-blue-600 hover:text-blue-800 flex items-center"
                >
                  <ClipboardDocumentIcon className="h-4 w-4 mr-1" />
                  Copy HTML Code
                </button>
              </div>
            </div>

            <div>
              <h5 className="font-medium text-gray-900 mb-2">728x90 Banner (Leaderboard)</h5>
              <div className="bg-gray-100 rounded-lg p-4">
                <div className="bg-gradient-to-r from-blue-600 to-purple-600 text-white p-4 rounded flex items-center justify-between">
                  <div>
                    <h3 className="font-bold">{selectedCourseData?.title}</h3>
                    <p className="text-sm">Master Online Business - Start Today!</p>
                  </div>
                  <div className="bg-white text-blue-600 px-6 py-2 rounded font-medium">
                    {selectedCourseData ? formatCurrency(selectedCourseData.price) : 'Enroll Now'}
                  </div>
                </div>
              </div>
            </div>

            <div className="bg-blue-50 rounded-lg p-4">
              <h5 className="font-medium text-blue-900 mb-2">Banner Usage Tips</h5>
              <ul className="text-sm text-blue-800 space-y-1">
                <li>• Place banners in high-traffic areas of your website</li>
                <li>• Use different sizes for different placements</li>
                <li>• Test banner positions to find what converts best</li>
                <li>• Update banners regularly to prevent banner blindness</li>
              </ul>
            </div>
          </div>
        </div>
      )}

      {/* Email Templates */}
      {selectedMaterial === 'emails' && (
        <div className="bg-white rounded-lg shadow p-6">
          <h4 className="text-lg font-medium text-gray-900 mb-4 flex items-center">
            <EnvelopeIcon className="h-5 w-5 mr-2" />
            Email Templates
          </h4>
          
          <div className="space-y-6">
            <div>
              <div className="flex items-center justify-between mb-2">
                <h5 className="font-medium text-gray-900">Course Promotion Email</h5>
                <button
                  onClick={() => copyToClipboard(emailTemplates.coursePromotion)}
                  className="text-sm text-blue-600 hover:text-blue-800 flex items-center"
                >
                  <ClipboardDocumentIcon className="h-4 w-4 mr-1" />
                  Copy Template
                </button>
              </div>
              <div className="bg-gray-50 rounded-lg p-4">
                <pre className="text-sm text-gray-800 whitespace-pre-wrap font-sans">
                  {emailTemplates.coursePromotion}
                </pre>
              </div>
            </div>

            <div>
              <div className="flex items-center justify-between mb-2">
                <h5 className="font-medium text-gray-900">Personal Testimonial</h5>
                <button
                  onClick={() => copyToClipboard(emailTemplates.testimonial)}
                  className="text-sm text-blue-600 hover:text-blue-800 flex items-center"
                >
                  <ClipboardDocumentIcon className="h-4 w-4 mr-1" />
                  Copy Template
                </button>
              </div>
              <div className="bg-gray-50 rounded-lg p-4">
                <pre className="text-sm text-gray-800 whitespace-pre-wrap font-sans">
                  {emailTemplates.testimonial}
                </pre>
              </div>
            </div>

            <div>
              <div className="flex items-center justify-between mb-2">
                <h5 className="font-medium text-gray-900">Urgency Email</h5>
                <button
                  onClick={() => copyToClipboard(emailTemplates.urgency)}
                  className="text-sm text-blue-600 hover:text-blue-800 flex items-center"
                >
                  <ClipboardDocumentIcon className="h-4 w-4 mr-1" />
                  Copy Template
                </button>
              </div>
              <div className="bg-gray-50 rounded-lg p-4">
                <pre className="text-sm text-gray-800 whitespace-pre-wrap font-sans">
                  {emailTemplates.urgency}
                </pre>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Social Media Templates */}
      {selectedMaterial === 'social' && (
        <div className="bg-white rounded-lg shadow p-6">
          <h4 className="text-lg font-medium text-gray-900 mb-4 flex items-center">
            <DevicePhoneMobileIcon className="h-5 w-5 mr-2" />
            Social Media Templates
          </h4>
          
          <div className="grid md:grid-cols-2 gap-6">
            <div>
              <div className="flex items-center justify-between mb-2">
                <h5 className="font-medium text-gray-900">Facebook Post</h5>
                <button
                  onClick={() => copyToClipboard(socialTemplates.facebook)}
                  className="text-sm text-blue-600 hover:text-blue-800 flex items-center"
                >
                  <ClipboardDocumentIcon className="h-4 w-4 mr-1" />
                  Copy
                </button>
              </div>
              <div className="bg-gray-50 rounded-lg p-4">
                <pre className="text-sm text-gray-800 whitespace-pre-wrap font-sans">
                  {socialTemplates.facebook}
                </pre>
              </div>
            </div>

            <div>
              <div className="flex items-center justify-between mb-2">
                <h5 className="font-medium text-gray-900">Instagram Post</h5>
                <button
                  onClick={() => copyToClipboard(socialTemplates.instagram)}
                  className="text-sm text-blue-600 hover:text-blue-800 flex items-center"
                >
                  <ClipboardDocumentIcon className="h-4 w-4 mr-1" />
                  Copy
                </button>
              </div>
              <div className="bg-gray-50 rounded-lg p-4">
                <pre className="text-sm text-gray-800 whitespace-pre-wrap font-sans">
                  {socialTemplates.instagram}
                </pre>
              </div>
            </div>

            <div>
              <div className="flex items-center justify-between mb-2">
                <h5 className="font-medium text-gray-900">Twitter/X Post</h5>
                <button
                  onClick={() => copyToClipboard(socialTemplates.twitter)}
                  className="text-sm text-blue-600 hover:text-blue-800 flex items-center"
                >
                  <ClipboardDocumentIcon className="h-4 w-4 mr-1" />
                  Copy
                </button>
              </div>
              <div className="bg-gray-50 rounded-lg p-4">
                <pre className="text-sm text-gray-800 whitespace-pre-wrap font-sans">
                  {socialTemplates.twitter}
                </pre>
              </div>
            </div>

            <div>
              <div className="flex items-center justify-between mb-2">
                <h5 className="font-medium text-gray-900">WhatsApp Message</h5>
                <button
                  onClick={() => copyToClipboard(socialTemplates.whatsapp)}
                  className="text-sm text-blue-600 hover:text-blue-800 flex items-center"
                >
                  <ClipboardDocumentIcon className="h-4 w-4 mr-1" />
                  Copy
                </button>
              </div>
              <div className="bg-gray-50 rounded-lg p-4">
                <pre className="text-sm text-gray-800 whitespace-pre-wrap font-sans">
                  {socialTemplates.whatsapp}
                </pre>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Blog Articles */}
      {selectedMaterial === 'articles' && (
        <div className="bg-white rounded-lg shadow p-6">
          <h4 className="text-lg font-medium text-gray-900 mb-4 flex items-center">
            <DocumentTextIcon className="h-5 w-5 mr-2" />
            Blog Article Ideas & Outlines
          </h4>
          
          <div className="space-y-6">
            <div className="bg-blue-50 rounded-lg p-4">
              <h5 className="font-medium text-blue-900 mb-3">Article Ideas for {selectedCourseData?.title}</h5>
              <ul className="space-y-2 text-blue-800">
                <li>• "5 Reasons Why {selectedCourseData?.title} Changed My Business"</li>
                <li>• "What I Learned from {selectedCourseData?.title} (Honest Review)"</li>
                <li>• "Before and After: My Journey with {selectedCourseData?.title}"</li>
                <li>• "Is {selectedCourseData?.title} Worth the Investment? My Experience"</li>
                <li>• "The Top 3 Takeaways from {selectedCourseData?.title}"</li>
              </ul>
            </div>

            <div>
              <h5 className="font-medium text-gray-900 mb-3">Sample Article Outline</h5>
              <div className="bg-gray-50 rounded-lg p-4">
                <pre className="text-sm text-gray-800 whitespace-pre-wrap font-sans">
{`Title: "How ${selectedCourseData?.title || '[Course Name]'} Transformed My Online Business"

Introduction:
- Share your background and struggles before the course
- Mention your skepticism or hopes when you found the course
- Promise to share honest insights and results

Main Content:
1. What the course covers (brief overview)
2. The most valuable lessons you learned
3. How you implemented the strategies
4. The results you achieved (be specific)
5. Who this course is perfect for
6. Any limitations or considerations

Conclusion:
- Summarize the transformation
- Recommend the course with your affiliate link
- Invite readers to ask questions

Call to Action:
"Ready to transform your business like I did? Get instant access to ${selectedCourseData?.title || '[Course Name]'} here: [YOUR AFFILIATE LINK]"`}
                </pre>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Video Scripts */}
      {selectedMaterial === 'videos' && (
        <div className="bg-white rounded-lg shadow p-6">
          <h4 className="text-lg font-medium text-gray-900 mb-4 flex items-center">
            <PlayIcon className="h-5 w-5 mr-2" />
            Video Scripts & Ideas
          </h4>
          
          <div className="space-y-6">
            <div>
              <h5 className="font-medium text-gray-900 mb-2">30-Second Course Promotion</h5>
              <div className="bg-gray-50 rounded-lg p-4">
                <pre className="text-sm text-gray-800 whitespace-pre-wrap font-sans">
{`[HOOK - First 3 seconds]
"I discovered a course that completely changed how I approach online business..."

[PROBLEM - 5 seconds]
"If you're struggling with [specific problem related to course], this is for you."

[SOLUTION - 15 seconds]
"${selectedCourseData?.title || '[Course Name]'} teaches you [key benefit 1], [key benefit 2], and [key benefit 3]. Everything is broken down step-by-step, so even beginners can follow along."

[CALL TO ACTION - 7 seconds]
"For just ${selectedCourseData ? formatCurrency(selectedCourseData.price) : '[Price]'}, you get lifetime access. Link in bio to get started today!"

[END HOOK]
"Your future self will thank you."`}
                </pre>
              </div>
            </div>

            <div>
              <h5 className="font-medium text-gray-900 mb-2">YouTube Review Video Script</h5>
              <div className="bg-gray-50 rounded-lg p-4">
                <pre className="text-sm text-gray-800 whitespace-pre-wrap font-sans">
{`Title: "${selectedCourseData?.title || '[Course Name]'} Review - Is It Worth ${selectedCourseData ? formatCurrency(selectedCourseData.price) : '[Price]'}?"

[INTRO - 30 seconds]
"Hey everyone! Today I'm reviewing ${selectedCourseData?.title || '[Course Name]'}, and I'll give you my honest opinion about whether it's worth your money."

[COURSE OVERVIEW - 1 minute]
- What the course covers
- Who created it
- Course format and structure

[PROS - 2 minutes]
- What you liked about the course
- Key benefits and takeaways
- Results you achieved

[CONS - 1 minute]
- Any limitations or drawbacks
- Who it might not be suitable for

[VERDICT - 30 seconds]
"Overall, I think this course is [verdict]. If you're [target audience], this could be exactly what you need."

[CALL TO ACTION - 30 seconds]
"If you want to check it out, I've included my affiliate link in the description. As a bonus, if you purchase through my link, I'll send you my personal implementation guide for free!"

Don't forget to like this video if it helped and subscribe for more course reviews!"`}
                </pre>
              </div>
            </div>

            <div className="bg-green-50 rounded-lg p-4">
              <h5 className="font-medium text-green-900 mb-2">Video Tips</h5>
              <ul className="text-sm text-green-800 space-y-1">
                <li>• Hook viewers in the first 3 seconds</li>
                <li>• Be authentic and share real experiences</li>
                <li>• Include clear calls to action</li>
                <li>• Add value beyond just promoting the course</li>
                <li>• Optimize titles and descriptions for search</li>
              </ul>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}