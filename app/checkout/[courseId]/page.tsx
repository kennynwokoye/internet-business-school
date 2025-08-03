'use client';

import { useState, useEffect } from 'react';
import { useParams, useRouter, useSearchParams } from 'next/navigation';
import CheckoutForm from '@/components/checkout/CheckoutForm';
import UpsellOffer from '@/components/checkout/UpsellOffer';
import OrderSummary from '@/components/checkout/OrderSummary';
import { ArrowLeft, Shield, Clock, Users } from 'lucide-react';

// Course data (in production, this would come from your CMS/database)
const courseData = {
  'business-blueprint': {
    id: 'business-blueprint',
    name: 'The Ultimate Business Blueprint',
    description: 'Complete A-Z system for building a profitable business from scratch',
    originalPrice: 150000,
    currentPrice: 47000,
    features: [
      'Market Research & Validation Secrets',
      'Profitable Business Model Design', 
      'Customer Acquisition Strategies',
      'Sales & Marketing Automation',
      'Financial Management & Scaling',
      'Legal & Operations Setup'
    ],
    bonuses: [
      'Business Launch Toolkit (₦25,000 value)',
      'Private Mastermind Access (₦50,000 value)',
      'Personal Brand Bootcamp (₦35,000 value)',
      '1-on-1 Strategy Session (₦75,000 value)'
    ]
  },
  'digital-marketing': {
    id: 'digital-marketing',
    name: 'Digital Marketing Mastery',
    description: 'Master every aspect of digital marketing from social media to paid advertising',
    originalPrice: 120000,
    currentPrice: 39000,
    features: [
      'Social Media Marketing Mastery',
      'Content Creation & Strategy',
      'Facebook & Instagram Ads',
      'Google Ads & SEO',
      'Email Marketing Automation',
      'Analytics & Optimization'
    ],
    bonuses: [
      'Ad Templates Library (₦20,000 value)',
      'Content Calendar System (₦30,000 value)',
      'Campaign Optimization Toolkit (₦25,000 value)'
    ]
  }
};

// Upsell offers
const upsellOffers = {
  'business-blueprint': {
    id: 'business-advanced',
    name: 'Business Blueprint Advanced Accelerator',
    originalPrice: 150000,
    upsellPrice: 75000,
    description: 'Fast-track your business with advanced strategies, personal mentoring, and exclusive resources',
    benefits: [
      '6 months of personal mentoring with Kenny',
      'Advanced business scaling strategies',
      'Exclusive mastermind group access',
      'Weekly group coaching calls',
      'Done-for-you business templates',
      'Priority support and feedback'
    ],
    value: 300000,
    urgencyText: 'This exclusive offer expires in 5 minutes!',
    bonuses: [
      {
        name: 'Personal Business Review Session',
        value: 100000,
        description: '2-hour deep dive session to optimize your business'
      },
      {
        name: 'Advanced Marketing Playbook',
        value: 50000,
        description: 'Exclusive strategies not shared anywhere else'
      }
    ]
  },
  'digital-marketing': {
    id: 'marketing-pro',
    name: 'Digital Marketing Pro Suite',
    originalPrice: 120000,
    upsellPrice: 60000,
    description: 'Complete pro-level marketing toolkit with advanced automation and premium templates',
    benefits: [
      'Premium automation tools access',
      'Advanced funnel templates',
      'Pro-level ad copy templates',
      'Conversion optimization training',
      'Monthly strategy updates',
      '1-on-1 campaign reviews'
    ],
    value: 250000,
    urgencyText: 'Limited time offer - 50% off for next 5 minutes!',
    bonuses: [
      {
        name: 'Premium Marketing Software Suite',
        value: 80000,
        description: '12 months access to premium marketing tools'
      },
      {
        name: 'Conversion Optimization Masterclass',
        value: 40000,
        description: 'Advanced techniques to double your conversions'
      }
    ]
  }
};

export default function CheckoutPage() {
  const params = useParams();
  const router = useRouter();
  const searchParams = useSearchParams();
  
  const courseId = params.courseId as string;
  const [currentStep, setCurrentStep] = useState<'checkout' | 'upsell' | 'success'>('checkout');
  const [orderData, setOrderData] = useState<any>(null);
  const [customerData, setCustomerData] = useState<any>(null);
  const [mainPurchaseData, setMainPurchaseData] = useState<any>(null);

  // Get course data
  const course = courseData[courseId as keyof typeof courseData];
  const upsellOffer = upsellOffers[courseId as keyof typeof upsellOffers];

  // Check for payment callback
  useEffect(() => {
    const reference = searchParams.get('reference');
    const status = searchParams.get('status');
    
    if (reference && status) {
      handlePaymentCallback(reference, status);
    }
  }, [searchParams]);

  // Handle payment callback from Paystack
  const handlePaymentCallback = async (reference: string, status: string) => {
    if (status === 'success') {
      try {
        const response = await fetch('/api/payments/verify', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({ reference }),
        });

        const result = await response.json();

        if (result.success && result.data.status === 'success') {
          // Store main purchase data
          setMainPurchaseData({
            courseId: course?.id,
            courseName: course?.name,
            amount: result.data.amount / 100, // Convert from kobo
            reference: result.data.reference,
          });

          // Store customer data for upsell
          setCustomerData({
            email: result.data.customer.email,
            name: `${result.data.customer.first_name || ''} ${result.data.customer.last_name || ''}`.trim(),
            authorizationCode: result.data.authorization?.authorization_code,
          });

          // Check if this is an upsell payment
          if (result.data.metadata?.type === 'upsell') {
            // Go directly to success page for upsell
            setOrderData(result.data);
            setCurrentStep('success');
          } else {
            // Show upsell offer for main purchase
            setCurrentStep('upsell');
          }
        } else {
          // Payment failed
          alert('Payment verification failed. Please contact support.');
        }
      } catch (error) {
        console.error('Payment verification error:', error);
        alert('Failed to verify payment. Please contact support.');
      }
    } else {
      // Payment was cancelled or failed
      alert('Payment was cancelled or failed. Please try again.');
    }
  };

  const handleUpsellAccept = (upsellData: any) => {
    // Combine main purchase and upsell data
    const combinedOrderData = {
      reference: upsellData.reference,
      status: 'success',
      totalAmount: mainPurchaseData.amount + upsellData.amount,
      currency: 'NGN',
      paidAt: new Date().toISOString(),
      customer: customerData,
      items: [
        {
          id: mainPurchaseData.courseId,
          type: 'course' as const,
          name: mainPurchaseData.courseName,
          price: mainPurchaseData.amount,
          accessDetails: {
            type: 'immediate' as const,
            loginUrl: `/courses/${mainPurchaseData.courseId}`,
          }
        },
        {
          id: upsellOffer.id,
          type: 'upsell' as const,
          name: upsellOffer.name,
          price: upsellData.amount,
          originalPrice: upsellOffer.originalPrice,
          accessDetails: {
            type: 'immediate' as const,
            loginUrl: `/courses/${upsellOffer.id}`,
          }
        }
      ],
      paymentMethod: 'card',
      transactionId: upsellData.id || upsellData.reference,
    };

    setOrderData(combinedOrderData);
    setCurrentStep('success');
  };

  const handleUpsellDecline = () => {
    // Create order data for main purchase only
    const orderData = {
      reference: mainPurchaseData.reference,
      status: 'success',
      totalAmount: mainPurchaseData.amount,
      currency: 'NGN',
      paidAt: new Date().toISOString(),
      customer: customerData,
      items: [
        {
          id: mainPurchaseData.courseId,
          type: 'course' as const,
          name: mainPurchaseData.courseName,
          price: mainPurchaseData.amount,
          accessDetails: {
            type: 'immediate' as const,
            loginUrl: `/courses/${mainPurchaseData.courseId}`,
          }
        }
      ],
      paymentMethod: 'card',
      transactionId: mainPurchaseData.reference,
    };

    setOrderData(orderData);
    setCurrentStep('success');
  };

  const handleDownloadReceipt = () => {
    // Generate and download receipt PDF
    window.open(`/api/receipts/generate?reference=${orderData.reference}`, '_blank');
  };

  const handleAccessCourse = (courseId: string) => {
    router.push(`/courses/${courseId}`);
  };

  if (!course) {
    return (
      <div className="min-h-screen bg-gray-100 flex items-center justify-center">
        <div className="text-center">
          <h1 className="text-3xl font-bold text-gray-900 mb-4">Course Not Found</h1>
          <p className="text-gray-600 mb-6">The course you're looking for doesn't exist.</p>
          <button
            onClick={() => router.push('/courses')}
            className="bg-[#AA7B58] text-white px-6 py-3 rounded-lg hover:bg-[#AA7B58]/90 transition-colors"
          >
            Browse All Courses
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-100">
      
      {/* Header */}
      <header className="bg-white shadow-sm border-b border-gray-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-16">
            <button
              onClick={() => router.back()}
              className="flex items-center space-x-2 text-gray-600 hover:text-gray-900 transition-colors"
            >
              <ArrowLeft className="w-5 h-5" />
              <span>Back</span>
            </button>
            
            <div className="flex items-center space-x-6">
              <div className="flex items-center space-x-2 text-sm text-gray-600">
                <Shield className="w-4 h-4 text-green-500" />
                <span>Secure Checkout</span>
              </div>
              <div className="flex items-center space-x-2 text-sm text-gray-600">
                <Users className="w-4 h-4 text-blue-500" />
                <span>50,000+ Students</span>
              </div>
            </div>
          </div>
        </div>
      </header>

      {/* Progress Indicator */}
      <div className="bg-white border-b border-gray-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-center py-4">
            <div className="flex items-center space-x-4">
              <div className={`flex items-center space-x-2 ${
                currentStep === 'checkout' ? 'text-[#AA7B58]' : 'text-green-500'
              }`}>
                <div className={`w-8 h-8 rounded-full flex items-center justify-center text-white font-bold ${
                  currentStep === 'checkout' ? 'bg-[#AA7B58]' : 'bg-green-500'
                }`}>
                  1
                </div>
                <span className="font-medium">Checkout</span>
              </div>
              
              <div className="w-8 h-0.5 bg-gray-300" />
              
              <div className={`flex items-center space-x-2 ${
                currentStep === 'upsell' ? 'text-[#AA7B58]' : currentStep === 'success' ? 'text-green-500' : 'text-gray-400'
              }`}>
                <div className={`w-8 h-8 rounded-full flex items-center justify-center text-white font-bold ${
                  currentStep === 'upsell' ? 'bg-[#AA7B58]' : currentStep === 'success' ? 'bg-green-500' : 'bg-gray-300'
                }`}>
                  2
                </div>
                <span className="font-medium">Special Offer</span>
              </div>
              
              <div className="w-8 h-0.5 bg-gray-300" />
              
              <div className={`flex items-center space-x-2 ${
                currentStep === 'success' ? 'text-green-500' : 'text-gray-400'
              }`}>
                <div className={`w-8 h-8 rounded-full flex items-center justify-center text-white font-bold ${
                  currentStep === 'success' ? 'bg-green-500' : 'bg-gray-300'
                }`}>
                  3
                </div>
                <span className="font-medium">Complete</span>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Main Content */}
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        
        {/* Checkout Step */}
        {currentStep === 'checkout' && (
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
            
            {/* Checkout Form */}
            <div className="lg:col-span-2">
              <CheckoutForm
                courseId={course.id}
                courseName={course.name}
                coursePrice={course.currentPrice}
                originalPrice={course.originalPrice}
                affiliateCode={searchParams.get('affiliate') || undefined}
              />
            </div>

            {/* Course Summary Sidebar */}
            <div className="lg:col-span-1">
              <div className="bg-white rounded-2xl shadow-lg p-6 sticky top-6">
                <h3 className="text-xl font-bold text-gray-900 mb-4">Course Summary</h3>
                
                <div className="space-y-4">
                  <div>
                    <h4 className="font-semibold text-gray-900">{course.name}</h4>
                    <p className="text-sm text-gray-600 mt-1">{course.description}</p>
                  </div>

                  <div className="space-y-2">
                    <h5 className="font-medium text-gray-900">What's Included:</h5>
                    {course.features.map((feature, index) => (
                      <div key={index} className="flex items-center space-x-2 text-sm text-gray-600">
                        <div className="w-1.5 h-1.5 bg-[#AA7B58] rounded-full" />
                        <span>{feature}</span>
                      </div>
                    ))}
                  </div>

                  <div className="space-y-2">
                    <h5 className="font-medium text-gray-900">Exclusive Bonuses:</h5>
                    {course.bonuses.map((bonus, index) => (
                      <div key={index} className="flex items-center space-x-2 text-sm text-gray-600">
                        <div className="w-1.5 h-1.5 bg-green-500 rounded-full" />
                        <span>{bonus}</span>
                      </div>
                    ))}
                  </div>

                  <div className="border-t border-gray-200 pt-4">
                    <div className="flex justify-between items-center text-sm text-gray-600">
                      <span>Original Price:</span>
                      <span className="line-through">₦{course.originalPrice.toLocaleString()}</span>
                    </div>
                    <div className="flex justify-between items-center text-lg font-bold text-gray-900">
                      <span>Today's Price:</span>
                      <span className="text-[#AA7B58]">₦{course.currentPrice.toLocaleString()}</span>
                    </div>
                    <div className="text-center mt-2">
                      <span className="bg-red-100 text-red-800 px-2 py-1 rounded-full text-xs font-bold">
                        Save ₦{(course.originalPrice - course.currentPrice).toLocaleString()}
                      </span>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Upsell Step */}
        {currentStep === 'upsell' && mainPurchaseData && customerData && upsellOffer && (
          <UpsellOffer
            mainPurchase={mainPurchaseData}
            upsellOffer={upsellOffer}
            customerData={customerData}
            onAccept={handleUpsellAccept}
            onDecline={handleUpsellDecline}
            timeLimit={300} // 5 minutes
          />
        )}

        {/* Success Step */}
        {currentStep === 'success' && orderData && (
          <OrderSummary
            orderData={orderData}
            onDownloadReceipt={handleDownloadReceipt}
            onAccessCourse={handleAccessCourse}
          />
        )}
      </main>

      {/* Footer */}
      <footer className="bg-white border-t border-gray-200 mt-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
          <div className="flex items-center justify-center space-x-6 text-sm text-gray-600">
            <div className="flex items-center space-x-1">
              <Shield className="w-4 h-4 text-green-500" />
              <span>SSL Secured</span>
            </div>
            <div className="flex items-center space-x-1">
              <Clock className="w-4 h-4 text-blue-500" />
              <span>30-Day Guarantee</span>
            </div>
            <div className="flex items-center space-x-1">
              <Users className="w-4 h-4 text-purple-500" />
              <span>50,000+ Happy Students</span>
            </div>
          </div>
          <p className="text-center text-xs text-gray-500 mt-2">
            © 2024 Kenny Nwokoye. All rights reserved. Powered by Paystack.
          </p>
        </div>
      </footer>
    </div>
  );
}