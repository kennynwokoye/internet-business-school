'use client';

import { useState, useEffect } from 'react';
import { useParams } from 'next/navigation';
import SalesPageHero from '@/components/sales/SalesPageHero';
import VideoSalesLetter from '@/components/sales/VideoSalesLetter';
import OfferStack from '@/components/sales/OfferStack';
import SocialProof from '@/components/sales/SocialProof';
import FAQ from '@/components/sales/FAQ';
import AboutAuthor from '@/components/sales/AboutAuthor';
import CountdownTimer from '@/components/sales/CountdownTimer';

// Sample data - in production, this would come from your CMS/database
const courseData = {
  'business-blueprint': {
    title: 'The Ultimate Business Blueprint',
    headline: 'The Hidden Business Formula That Generated ₦2.8 Billion for My Students',
    subHeadline: 'Discover the exact step-by-step system I use to help ordinary people build extraordinary businesses from scratch',
    videoId: 'your-vimeo-video-id',
    originalPrice: 150000,
    currentPrice: 47000,
    mainCourse: {
      title: 'The Ultimate Business Blueprint Masterclass',
      description: 'Complete A-Z system for building a profitable business from scratch',
      value: 100000,
      modules: [
        'Market Research & Validation Secrets',
        'Profitable Business Model Design',
        'Customer Acquisition Strategies',
        'Sales & Marketing Automation',
        'Financial Management & Scaling',
        'Legal & Operations Setup'
      ]
    },
    bonuses: [
      {
        title: 'Business Launch Toolkit',
        description: 'Templates, checklists, and worksheets to launch your business in 30 days',
        value: 25000
      },
      {
        title: 'Private Mastermind Access',
        description: '6 months access to exclusive community with weekly Q&A sessions',
        value: 50000
      },
      {
        title: 'Personal Brand Bootcamp',
        description: 'Complete course on building your personal brand and thought leadership',
        value: 35000
      },
      {
        title: '1-on-1 Strategy Session',
        description: '60-minute personalized business strategy session with Kenny',
        value: 75000
      }
    ]
  },
  'digital-marketing': {
    title: 'Digital Marketing Mastery',
    headline: 'From Zero to ₦1M Monthly Revenue with Digital Marketing',
    subHeadline: 'The complete digital marketing system that took my students from struggling to thriving online',
    videoId: 'your-vimeo-video-id-2',
    originalPrice: 120000,
    currentPrice: 39000,
    mainCourse: {
      title: 'Digital Marketing Mastery Course',
      description: 'Master every aspect of digital marketing from social media to paid advertising',
      value: 80000,
      modules: [
        'Social Media Marketing Mastery',
        'Content Creation & Strategy',
        'Facebook & Instagram Ads',
        'Google Ads & SEO',
        'Email Marketing Automation',
        'Analytics & Optimization'
      ]
    },
    bonuses: [
      {
        title: 'Ad Templates Library',
        description: '100+ proven ad templates for all platforms',
        value: 20000
      },
      {
        title: 'Content Calendar System',
        description: '12 months of content ideas and scheduling system',
        value: 30000
      },
      {
        title: 'Campaign Optimization Toolkit',
        description: 'Tools and scripts for optimizing your ad campaigns',
        value: 25000
      }
    ]
  }
};

const authorData = {
  name: 'Kenny Nwokoye',
  title: 'Business Strategist & Digital Marketing Expert',
  bio: `Kenny Nwokoye is a renowned business strategist and digital marketing expert who has helped over 50,000 entrepreneurs build successful businesses. Starting his entrepreneurial journey with just ₦50,000, Kenny built multiple 7-figure businesses and now teaches others how to replicate his success.

His proven methods have generated over ₦2.8 billion in revenue for his students across Nigeria and Africa. Kenny's unique approach combines traditional business principles with cutting-edge digital marketing strategies, making complex concepts simple and actionable.

As a sought-after speaker and consultant, Kenny has been featured on major media outlets and has spoken at numerous business conferences. His mission is to create 1 million successful entrepreneurs across Africa by 2030.`,
  achievements: [
    {
      icon: '🏆',
      title: '2024 Business Coach of the Year',
      description: 'Recognized by the Nigerian Business Awards for outstanding contribution to entrepreneurship',
      year: '2024'
    },
    {
      icon: '📚',
      title: 'Best-Selling Author',
      description: 'Author of "The African Entrepreneur" - sold over 100,000 copies',
      year: '2023'
    },
    {
      icon: '🎯',
      title: 'Million Dollar Mentor',
      description: 'Helped over 500 students achieve 7-figure businesses',
      year: '2022'
    },
    {
      icon: '📺',
      title: 'Media Recognition',
      description: 'Featured on CNN, BBC, and Channels TV for business expertise',
      year: '2021'
    }
  ],
  credentials: [
    'Certified Business Strategist',
    'Google Ads Certified',
    'Facebook Marketing Expert',
    'International Speaker'
  ],
  stats: {
    studentsHelped: 50000,
    revenueGenerated: '₦2.8B+',
    yearsExperience: 12,
    coursesCreated: 15
  },
  mediaFeatures: [
    {
      title: 'The Future of African Entrepreneurship',
      outlet: 'CNN Business Africa'
    },
    {
      title: 'Digital Marketing Strategies for African Businesses',
      outlet: 'BBC News'
    },
    {
      title: 'Building Billion Naira Businesses',
      outlet: 'Channels TV'
    }
  ]
};

const testimonials = [
  {
    id: '1',
    name: 'Adebayo Ogundimu',
    role: 'E-commerce Entrepreneur',
    location: 'Lagos, Nigeria',
    rating: 5,
    testimonial: 'Kenny\'s course completely transformed my business. I went from ₦50,000 monthly revenue to ₦2.5M in just 8 months. The strategies are practical and work!',
    result: '5000% revenue increase',
    revenue: '₦2.5M monthly',
    timeframe: '8 months',
    verified: true
  },
  {
    id: '2',
    name: 'Fatima Mohammed',
    role: 'Digital Marketing Agency Owner',
    location: 'Abuja, Nigeria',
    rating: 5,
    testimonial: 'I was struggling to get clients for my agency. After implementing Kenny\'s systems, I now have a 6-month waiting list and charge 10x more.',
    result: 'Agency transformation',
    revenue: '₦5M monthly',
    timeframe: '6 months',
    verified: true
  },
  {
    id: '3',
    name: 'Chidi Okwu',
    role: 'Tech Startup Founder',
    location: 'Port Harcourt, Nigeria',
    rating: 5,
    testimonial: 'The marketing strategies in this course helped us acquire 10,000 users in 3 months. Our startup is now valued at ₦500M.',
    result: 'Startup success',
    revenue: '₦500M valuation',
    timeframe: '3 months',
    verified: true
  }
];

const faqData = [
  {
    id: '1',
    question: 'How quickly will I see results?',
    answer: 'Most students start seeing results within the first 30 days of implementation. However, results vary based on your commitment, market, and how quickly you implement the strategies. We provide a clear 90-day action plan to ensure your success.',
    category: 'general' as const,
    isPopular: true
  },
  {
    id: '2',
    question: 'What if I don\'t have any business experience?',
    answer: 'This course is designed for complete beginners. We start from the basics and build up your knowledge step by step. Many of our most successful students started with zero business experience.',
    category: 'general' as const,
    isPopular: true
  },
  {
    id: '3',
    question: 'Is there a money-back guarantee?',
    answer: 'Yes! We offer a 30-day money-back guarantee. If you\'re not completely satisfied with the course content and don\'t see value, we\'ll refund every naira. No questions asked.',
    category: 'guarantee' as const,
    isPopular: true
  },
  {
    id: '4',
    question: 'How much capital do I need to start?',
    answer: 'You can start implementing many strategies with as little as ₦10,000. The course teaches you how to start lean and scale gradually. We also cover funding options and bootstrapping techniques.',
    category: 'general' as const
  },
  {
    id: '5',
    question: 'Do I get lifetime access?',
    answer: 'Yes! Once you enroll, you get lifetime access to all course materials, including future updates and additions. You can learn at your own pace and revisit content anytime.',
    category: 'technical' as const
  },
  {
    id: '6',
    question: 'What payment methods do you accept?',
    answer: 'We accept all major payment methods including bank transfers, card payments, and mobile money through our secure Paystack integration. Payment plans are also available.',
    category: 'pricing' as const
  }
];

const successStories = [
  {
    title: 'From Unemployed to ₦10M Business',
    description: 'Sarah went from unemployed graduate to running a ₦10M fashion business',
    metric: '₦10M Revenue',
    icon: '👗'
  },
  {
    title: 'Digital Agency Success',
    description: 'David built a digital marketing agency serving 50+ clients',
    metric: '50+ Clients',
    icon: '📱'
  },
  {
    title: 'E-commerce Empire',
    description: 'Grace built an e-commerce store generating ₦5M monthly',
    metric: '₦5M Monthly',
    icon: '🛒'
  }
];

export default function SalesPage() {
  const params = useParams();
  const courseId = params.courseId as string;
  const [course, setCourse] = useState(courseData[courseId as keyof typeof courseData]);
  
  // Create countdown target (24 hours from now)
  const [countdownTarget] = useState(() => {
    const target = new Date();
    target.setHours(target.getHours() + 24);
    return target;
  });

  useEffect(() => {
    if (!course) {
      // Redirect to 404 or courses page
      console.log('Course not found');
    }
  }, [course]);

  if (!course) {
    return (
      <div className="min-h-screen bg-[#182228] flex items-center justify-center">
        <div className="text-center">
          <h1 className="text-3xl font-bold text-[#E8E9ED] mb-4">Course Not Found</h1>
          <p className="text-[#E8E9ED]/70">The course you're looking for doesn't exist.</p>
        </div>
      </div>
    );
  }

  const totalValue = course.mainCourse.value + course.bonuses.reduce((sum, bonus) => sum + bonus.value, 0);

  return (
    <div className="min-h-screen bg-[#182228]">
      
      {/* Sticky Countdown Timer */}
      <div className="sticky top-0 z-50">
        <CountdownTimer
          targetDate={countdownTarget}
          title="⚡ Flash Sale Ends In:"
          subtitle="Save ₦103,000 on this exclusive bundle"
          variant="urgent"
          position="sticky"
        />
      </div>

      {/* Hero Section */}
      <SalesPageHero
        courseTitle={course.title}
        headline={course.headline}
        subHeadline={course.subHeadline}
        videoId={course.videoId}
        originalPrice={course.originalPrice}
        currentPrice={course.currentPrice}
        studentsCount={50000}
        revenueGenerated="₦2.8B+"
      />

      {/* Video Sales Letter */}
      <VideoSalesLetter
        videoId={course.videoId}
        title={`${course.title} - Full Training Preview`}
        description="Watch this exclusive training where Kenny reveals his complete system"
        duration="18:32"
        showCTAAfter={120}
      />

      {/* Social Proof */}
      <SocialProof
        totalStudents={50000}
        totalRevenue="₦2.8B+"
        averageRating={4.9}
        testimonials={testimonials}
        successStories={successStories}
      />

      {/* About the Author */}
      <AboutAuthor
        name={authorData.name}
        title={authorData.title}
        bio={authorData.bio}
        achievements={authorData.achievements}
        credentials={authorData.credentials}
        stats={authorData.stats}
        mediaFeatures={authorData.mediaFeatures}
        testimonialAboutAuthor={{
          quote: "Kenny is one of the most practical business educators I've ever encountered. His strategies work because they're based on real experience, not just theory.",
          author: "Dr. Funmi Adewara",
          role: "Business School Dean, University of Lagos"
        }}
      />

      {/* Offer Stack */}
      <OfferStack
        mainCourse={course.mainCourse}
        bonuses={course.bonuses}
        totalValue={totalValue}
        currentPrice={course.currentPrice}
        urgencyText="This exclusive bundle expires in 24 hours"
        guaranteeText="30-Day Money-Back Guarantee"
      />

      {/* FAQ Section */}
      <FAQ
        faqs={faqData}
        contactInfo={{
          email: 'support@kennynwokoye.com',
          phone: '+234 803 123 4567',
          whatsapp: '2348031234567'
        }}
      />

      {/* Final CTA with Floating Timer */}
      <section className="py-16 bg-gradient-to-br from-[#182228] to-[#1a252c]">
        <div className="container mx-auto px-4">
          <div className="max-w-3xl mx-auto text-center">
            <h2 className="text-4xl md:text-5xl font-bold text-[#E8E9ED] mb-6">
              Ready to Transform Your Life?
            </h2>
            <p className="text-xl text-[#E8E9ED]/80 mb-8">
              Join thousands of successful entrepreneurs who have changed their lives with this proven system.
            </p>
            
            <div className="space-y-6">
              <CountdownTimer
                targetDate={countdownTarget}
                title="🔥 Final Hours to Save ₦103,000"
                subtitle="This exclusive pricing expires soon"
                variant="urgent"
                position="inline"
                showMilliseconds={true}
              />
              
              <button className="bg-[#AA7B58] hover:bg-[#AA7B58]/90 text-[#182228] font-bold text-2xl px-12 py-6 rounded-xl transition-all duration-300 transform hover:scale-105 hover:shadow-2xl">
                🚀 Get Instant Access Now - ₦{course.currentPrice.toLocaleString()}
              </button>
              
              <div className="flex items-center justify-center space-x-6 text-[#E8E9ED]/60 text-sm">
                <span>✅ 30-Day Guarantee</span>
                <span>✅ Instant Access</span>
                <span>✅ Lifetime Updates</span>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Trust Signals Footer */}
      <footer className="py-8 bg-[#0f1519] border-t border-[#AA7B58]/20">
        <div className="container mx-auto px-4">
          <div className="text-center space-y-4">
            <div className="flex items-center justify-center space-x-8 text-[#E8E9ED]/60 text-sm">
              <span>🔒 Secure Payment</span>
              <span>📱 Mobile Optimized</span>
              <span>⚡ Instant Delivery</span>
              <span>🎓 Certified Training</span>
            </div>
            <p className="text-[#E8E9ED]/40 text-xs">
              © 2024 Kenny Nwokoye. All rights reserved. Terms & Conditions apply.
            </p>
          </div>
        </div>
      </footer>
    </div>
  );
}