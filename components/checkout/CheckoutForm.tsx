'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import toast from 'react-hot-toast';
import { 
  CreditCard, 
  Phone, 
  Mail, 
  User, 
  Lock, 
  Shield, 
  CheckCircle,
  AlertCircle,
  Loader2
} from 'lucide-react';
import { paystackUtils } from '@/lib/paystack';

// Form validation schema
const checkoutSchema = z.object({
  firstName: z.string().min(2, 'First name must be at least 2 characters'),
  lastName: z.string().min(2, 'Last name must be at least 2 characters'),
  email: z.string().email('Please enter a valid email address'),
  phone: z.string().min(10, 'Please enter a valid phone number'),
  acceptTerms: z.boolean().refine(val => val === true, 'You must accept the terms and conditions'),
  marketingEmails: z.boolean().optional(),
});

type CheckoutFormData = z.infer<typeof checkoutSchema>;

interface CheckoutFormProps {
  courseId: string;
  courseName: string;
  coursePrice: number;
  originalPrice: number;
  onPaymentSuccess?: (reference: string) => void;
  onPaymentError?: (error: string) => void;
  affiliateCode?: string;
}

export default function CheckoutForm({
  courseId,
  courseName,
  coursePrice,
  originalPrice,
  onPaymentSuccess,
  onPaymentError,
  affiliateCode
}: CheckoutFormProps) {
  const router = useRouter();
  const [isLoading, setIsLoading] = useState(false);
  const [paymentMethod, setPaymentMethod] = useState<'card' | 'bank' | 'ussd' | 'mobile_money'>('card');
  const [securityFeatures, setSecurityFeatures] = useState(false);

  const {
    register,
    handleSubmit,
    formState: { errors, isValid },
    watch,
    setValue
  } = useForm<CheckoutFormData>({
    resolver: zodResolver(checkoutSchema),
    mode: 'onChange'
  });

  // Show security features after 3 seconds
  useEffect(() => {
    const timer = setTimeout(() => setSecurityFeatures(true), 3000);
    return () => clearTimeout(timer);
  }, []);

  const handlePayment = async (data: CheckoutFormData) => {
    setIsLoading(true);
    
    try {
      // Initialize payment with Paystack
      const response = await fetch('/api/payments/initialize', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          email: data.email,
          amount: paystackUtils.toKobo(coursePrice),
          courseId,
          courseName,
          customerName: `${data.firstName} ${data.lastName}`,
          customerPhone: data.phone,
          affiliateCode,
          originalPrice,
          discountApplied: originalPrice - coursePrice,
          channels: getSelectedChannels(),
        }),
      });

      const result = await response.json();

      if (!response.ok) {
        throw new Error(result.error || 'Failed to initialize payment');
      }

      // Store customer info for post-payment processing
      localStorage.setItem('checkout_customer', JSON.stringify({
        firstName: data.firstName,
        lastName: data.lastName,
        email: data.email,
        phone: data.phone,
        courseId,
        reference: result.data.reference,
      }));

      // Redirect to Paystack checkout
      window.location.href = result.data.authorization_url;

    } catch (error) {
      console.error('Payment initialization error:', error);
      const errorMessage = error instanceof Error ? error.message : 'Failed to process payment';
      toast.error(errorMessage);
      onPaymentError?.(errorMessage);
    } finally {
      setIsLoading(false);
    }
  };

  const getSelectedChannels = (): string[] => {
    switch (paymentMethod) {
      case 'card':
        return ['card'];
      case 'bank':
        return ['bank', 'bank_transfer'];
      case 'ussd':
        return ['ussd'];
      case 'mobile_money':
        return ['mobile_money'];
      default:
        return ['card', 'bank', 'ussd', 'mobile_money'];
    }
  };

  const paymentMethods = [
    {
      id: 'card' as const,
      name: 'Card Payment',
      description: 'Visa, Mastercard, Verve',
      icon: CreditCard,
      popular: true
    },
    {
      id: 'bank' as const,
      name: 'Bank Transfer',
      description: 'Direct bank transfer',
      icon: Lock,
      popular: false
    },
    {
      id: 'ussd' as const,
      name: 'USSD',
      description: 'Pay with USSD code',
      icon: Phone,
      popular: false
    },
    {
      id: 'mobile_money' as const,
      name: 'Mobile Money',
      description: 'MTN, Airtel, Glo, 9mobile',
      icon: Phone,
      popular: false
    }
  ];

  return (
    <div className="max-w-2xl mx-auto bg-white rounded-2xl shadow-2xl overflow-hidden">
      {/* Header */}
      <div className="bg-gradient-to-r from-[#182228] to-[#AA7B58] px-8 py-6">
        <h2 className="text-2xl font-bold text-white mb-2">Secure Checkout</h2>
        <p className="text-white/80">Complete your purchase for {courseName}</p>
      </div>

      <form onSubmit={handleSubmit(handlePayment)} className="p-8 space-y-6">
        
        {/* Course Summary */}
        <div className="bg-gray-50 rounded-xl p-6 border border-gray-200">
          <h3 className="font-semibold text-gray-900 mb-4">Order Summary</h3>
          <div className="space-y-3">
            <div className="flex justify-between items-center">
              <span className="text-gray-600">Course:</span>
              <span className="font-medium text-gray-900">{courseName}</span>
            </div>
            {originalPrice > coursePrice && (
              <div className="flex justify-between items-center text-sm">
                <span className="text-gray-500">Original Price:</span>
                <span className="text-gray-400 line-through">
                  {paystackUtils.formatAmount(originalPrice)}
                </span>
              </div>
            )}
            <div className="flex justify-between items-center text-sm">
              <span className="text-green-600">Discount:</span>
              <span className="text-green-600 font-medium">
                -{paystackUtils.formatAmount(originalPrice - coursePrice)}
              </span>
            </div>
            <div className="border-t border-gray-200 pt-3">
              <div className="flex justify-between items-center text-lg font-bold">
                <span className="text-gray-900">Total:</span>
                <span className="text-[#AA7B58]">
                  {paystackUtils.formatAmount(coursePrice)}
                </span>
              </div>
            </div>
          </div>
        </div>

        {/* Customer Information */}
        <div className="space-y-4">
          <h3 className="text-lg font-semibold text-gray-900 flex items-center">
            <User className="w-5 h-5 mr-2" />
            Customer Information
          </h3>
          
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label htmlFor="firstName" className="block text-sm font-medium text-gray-700 mb-1">
                First Name *
              </label>
              <input
                {...register('firstName')}
                type="text"
                className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-[#AA7B58] focus:border-transparent transition-colors"
                placeholder="Enter your first name"
              />
              {errors.firstName && (
                <p className="mt-1 text-sm text-red-600">{errors.firstName.message}</p>
              )}
            </div>
            
            <div>
              <label htmlFor="lastName" className="block text-sm font-medium text-gray-700 mb-1">
                Last Name *
              </label>
              <input
                {...register('lastName')}
                type="text"
                className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-[#AA7B58] focus:border-transparent transition-colors"
                placeholder="Enter your last name"
              />
              {errors.lastName && (
                <p className="mt-1 text-sm text-red-600">{errors.lastName.message}</p>
              )}
            </div>
          </div>

          <div>
            <label htmlFor="email" className="block text-sm font-medium text-gray-700 mb-1">
              Email Address *
            </label>
            <div className="relative">
              <Mail className="absolute left-3 top-1/2 transform -translate-y-1/2 w-5 h-5 text-gray-400" />
              <input
                {...register('email')}
                type="email"
                className="w-full pl-12 pr-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-[#AA7B58] focus:border-transparent transition-colors"
                placeholder="Enter your email address"
              />
            </div>
            {errors.email && (
              <p className="mt-1 text-sm text-red-600">{errors.email.message}</p>
            )}
          </div>

          <div>
            <label htmlFor="phone" className="block text-sm font-medium text-gray-700 mb-1">
              Phone Number *
            </label>
            <div className="relative">
              <Phone className="absolute left-3 top-1/2 transform -translate-y-1/2 w-5 h-5 text-gray-400" />
              <input
                {...register('phone')}
                type="tel"
                className="w-full pl-12 pr-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-[#AA7B58] focus:border-transparent transition-colors"
                placeholder="08012345678"
              />
            </div>
            {errors.phone && (
              <p className="mt-1 text-sm text-red-600">{errors.phone.message}</p>
            )}
          </div>
        </div>

        {/* Payment Method Selection */}
        <div className="space-y-4">
          <h3 className="text-lg font-semibold text-gray-900 flex items-center">
            <CreditCard className="w-5 h-5 mr-2" />
            Payment Method
          </h3>
          
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            {paymentMethods.map((method) => (
              <div
                key={method.id}
                className={`relative border-2 rounded-lg p-4 cursor-pointer transition-all ${
                  paymentMethod === method.id
                    ? 'border-[#AA7B58] bg-[#AA7B58]/5'
                    : 'border-gray-200 hover:border-gray-300'
                }`}
                onClick={() => setPaymentMethod(method.id)}
              >
                {method.popular && (
                  <div className="absolute -top-2 -right-2 bg-[#AA7B58] text-white text-xs px-2 py-1 rounded-full">
                    Popular
                  </div>
                )}
                <div className="flex items-center space-x-3">
                  <method.icon className="w-6 h-6 text-gray-600" />
                  <div>
                    <div className="font-medium text-gray-900">{method.name}</div>
                    <div className="text-sm text-gray-500">{method.description}</div>
                  </div>
                </div>
                <input
                  type="radio"
                  name="paymentMethod"
                  value={method.id}
                  checked={paymentMethod === method.id}
                  onChange={() => setPaymentMethod(method.id)}
                  className="absolute top-4 right-4 w-4 h-4 text-[#AA7B58]"
                />
              </div>
            ))}
          </div>
        </div>

        {/* Terms and Conditions */}
        <div className="space-y-3">
          <div className="flex items-start space-x-3">
            <input
              {...register('acceptTerms')}
              type="checkbox"
              className="mt-0.5 w-4 h-4 text-[#AA7B58] border-gray-300 rounded focus:ring-[#AA7B58]"
            />
            <label className="text-sm text-gray-600">
              I agree to the{' '}
              <a href="/terms" className="text-[#AA7B58] hover:underline">
                Terms and Conditions
              </a>{' '}
              and{' '}
              <a href="/privacy" className="text-[#AA7B58] hover:underline">
                Privacy Policy
              </a>
              *
            </label>
          </div>
          {errors.acceptTerms && (
            <p className="text-sm text-red-600">{errors.acceptTerms.message}</p>
          )}

          <div className="flex items-start space-x-3">
            <input
              {...register('marketingEmails')}
              type="checkbox"
              className="mt-0.5 w-4 h-4 text-[#AA7B58] border-gray-300 rounded focus:ring-[#AA7B58]"
            />
            <label className="text-sm text-gray-600">
              I would like to receive marketing emails about new courses and special offers
            </label>
          </div>
        </div>

        {/* Security Features */}
        {securityFeatures && (
          <div className="bg-green-50 border border-green-200 rounded-lg p-4">
            <div className="flex items-center space-x-2 mb-2">
              <Shield className="w-5 h-5 text-green-600" />
              <span className="font-medium text-green-800">Secure Payment Guaranteed</span>
            </div>
            <div className="space-y-1 text-sm text-green-700">
              <div className="flex items-center space-x-2">
                <CheckCircle className="w-4 h-4" />
                <span>256-bit SSL encryption</span>
              </div>
              <div className="flex items-center space-x-2">
                <CheckCircle className="w-4 h-4" />
                <span>PCI DSS compliant</span>
              </div>
              <div className="flex items-center space-x-2">
                <CheckCircle className="w-4 h-4" />
                <span>30-day money-back guarantee</span>
              </div>
            </div>
          </div>
        )}

        {/* Submit Button */}
        <button
          type="submit"
          disabled={!isValid || isLoading}
          className={`w-full py-4 px-6 rounded-lg font-bold text-lg transition-all duration-300 ${
            isValid && !isLoading
              ? 'bg-[#AA7B58] hover:bg-[#AA7B58]/90 text-white transform hover:scale-105 shadow-lg hover:shadow-xl'
              : 'bg-gray-300 text-gray-500 cursor-not-allowed'
          }`}
        >
          {isLoading ? (
            <span className="flex items-center justify-center space-x-2">
              <Loader2 className="w-5 h-5 animate-spin" />
              <span>Processing...</span>
            </span>
          ) : (
            <span className="flex items-center justify-center space-x-2">
              <Lock className="w-5 h-5" />
              <span>Complete Secure Payment - {paystackUtils.formatAmount(coursePrice)}</span>
            </span>
          )}
        </button>

        {/* Trust Badges */}
        <div className="flex items-center justify-center space-x-6 text-sm text-gray-500 pt-4">
          <div className="flex items-center space-x-1">
            <Shield className="w-4 h-4" />
            <span>Secure</span>
          </div>
          <div className="flex items-center space-x-1">
            <CheckCircle className="w-4 h-4" />
            <span>Instant Access</span>
          </div>
          <div className="flex items-center space-x-1">
            <AlertCircle className="w-4 h-4" />
            <span>30-Day Guarantee</span>
          </div>
        </div>
      </form>
    </div>
  );
}