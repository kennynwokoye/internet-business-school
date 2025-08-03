'use client';

import { useState, useEffect } from 'react';
import { Check, Download, Mail, Phone, Calendar, User, CreditCard, Receipt, Star } from 'lucide-react';
import { paystackUtils } from '@/lib/paystack';

interface OrderItem {
  id: string;
  type: 'course' | 'upsell' | 'bonus';
  name: string;
  description?: string;
  price: number;
  originalPrice?: number;
  accessDetails: {
    type: 'immediate' | 'scheduled';
    availableAt?: string;
    downloadLinks?: string[];
    loginUrl?: string;
  };
}

interface OrderSummaryProps {
  orderData: {
    reference: string;
    status: 'success' | 'processing' | 'failed';
    totalAmount: number;
    currency: string;
    paidAt: string;
    customer: {
      name: string;
      email: string;
      phone: string;
    };
    items: OrderItem[];
    paymentMethod: string;
    transactionId: string;
  };
  onDownloadReceipt: () => void;
  onAccessCourse: (courseId: string) => void;
}

export default function OrderSummary({
  orderData,
  onDownloadReceipt,
  onAccessCourse
}: OrderSummaryProps) {
  const [showDetails, setShowDetails] = useState(false);
  const [emailSent, setEmailSent] = useState(false);

  useEffect(() => {
    // Send confirmation email
    const sendConfirmationEmail = async () => {
      try {
        await fetch('/api/emails/order-confirmation', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({
            orderReference: orderData.reference,
            customerEmail: orderData.customer.email,
            customerName: orderData.customer.name,
            items: orderData.items,
            totalAmount: orderData.totalAmount,
          }),
        });
        setEmailSent(true);
      } catch (error) {
        console.error('Failed to send confirmation email:', error);
      }
    };

    if (orderData.status === 'success') {
      sendConfirmationEmail();
    }
  }, [orderData]);

  const getStatusIcon = () => {
    switch (orderData.status) {
      case 'success':
        return <Check className="w-8 h-8 text-green-500" />;
      case 'processing':
        return <div className="w-8 h-8 border-4 border-blue-500 border-t-transparent rounded-full animate-spin" />;
      case 'failed':
        return <div className="w-8 h-8 bg-red-500 rounded-full flex items-center justify-center text-white">!</div>;
    }
  };

  const getStatusMessage = () => {
    switch (orderData.status) {
      case 'success':
        return {
          title: '🎉 Payment Successful!',
          subtitle: 'Your order has been confirmed and you now have access to your courses.',
          bgColor: 'bg-green-50',
          borderColor: 'border-green-200',
          textColor: 'text-green-800'
        };
      case 'processing':
        return {
          title: '⏳ Processing Payment...',
          subtitle: 'Please wait while we confirm your payment.',
          bgColor: 'bg-blue-50',
          borderColor: 'border-blue-200',
          textColor: 'text-blue-800'
        };
      case 'failed':
        return {
          title: '❌ Payment Failed',
          subtitle: 'There was an issue processing your payment. Please try again.',
          bgColor: 'bg-red-50',
          borderColor: 'border-red-200',
          textColor: 'text-red-800'
        };
    }
  };

  const statusInfo = getStatusMessage();

  return (
    <div className="max-w-4xl mx-auto bg-white rounded-2xl shadow-2xl overflow-hidden">
      
      {/* Header */}
      <div className="bg-gradient-to-r from-[#182228] to-[#AA7B58] px-8 py-6 text-white">
        <div className="flex items-center space-x-4">
          {getStatusIcon()}
          <div>
            <h1 className="text-3xl font-bold">Order Summary</h1>
            <p className="text-white/80">Reference: {orderData.reference}</p>
          </div>
        </div>
      </div>

      <div className="p-8">
        
        {/* Status Message */}
        <div className={`${statusInfo.bgColor} ${statusInfo.borderColor} border rounded-xl p-6 mb-8`}>
          <h2 className={`text-2xl font-bold ${statusInfo.textColor} mb-2`}>
            {statusInfo.title}
          </h2>
          <p className={`${statusInfo.textColor} opacity-80`}>
            {statusInfo.subtitle}
          </p>
          {emailSent && orderData.status === 'success' && (
            <div className="flex items-center space-x-2 mt-3 text-green-700">
              <Mail className="w-4 h-4" />
              <span className="text-sm">Confirmation email sent to {orderData.customer.email}</span>
            </div>
          )}
        </div>

        {/* Order Items */}
        <div className="mb-8">
          <h3 className="text-xl font-semibold text-gray-900 mb-4">Your Order</h3>
          <div className="space-y-4">
            {orderData.items.map((item, index) => (
              <div key={item.id} className="bg-gray-50 rounded-lg p-6 border border-gray-200">
                <div className="flex items-start justify-between">
                  <div className="flex-1">
                    <div className="flex items-center space-x-2 mb-2">
                      <h4 className="text-lg font-semibold text-gray-900">{item.name}</h4>
                      {item.type === 'course' && (
                        <span className="bg-[#AA7B58] text-white px-2 py-1 rounded-full text-xs font-bold">
                          MAIN COURSE
                        </span>
                      )}
                      {item.type === 'upsell' && (
                        <span className="bg-green-500 text-white px-2 py-1 rounded-full text-xs font-bold">
                          UPSELL
                        </span>
                      )}
                      {item.type === 'bonus' && (
                        <span className="bg-blue-500 text-white px-2 py-1 rounded-full text-xs font-bold">
                          BONUS
                        </span>
                      )}
                    </div>
                    
                    {item.description && (
                      <p className="text-gray-600 mb-3">{item.description}</p>
                    )}

                    {/* Access Information */}
                    {orderData.status === 'success' && (
                      <div className="space-y-2">
                        {item.accessDetails.type === 'immediate' && (
                          <div className="flex items-center space-x-2 text-green-600">
                            <Check className="w-4 h-4" />
                            <span className="text-sm font-medium">Immediate Access Available</span>
                          </div>
                        )}
                        
                        {item.accessDetails.loginUrl && (
                          <button
                            onClick={() => onAccessCourse(item.id)}
                            className="bg-[#AA7B58] hover:bg-[#AA7B58]/90 text-white px-4 py-2 rounded-lg text-sm font-medium transition-colors"
                          >
                            Access Course
                          </button>
                        )}

                        {item.accessDetails.downloadLinks && item.accessDetails.downloadLinks.length > 0 && (
                          <div className="space-y-1">
                            {item.accessDetails.downloadLinks.map((link, linkIndex) => (
                              <a
                                key={linkIndex}
                                href={link}
                                className="flex items-center space-x-2 text-[#AA7B58] hover:text-[#AA7B58]/80 text-sm"
                                download
                              >
                                <Download className="w-4 h-4" />
                                <span>Download Resource {linkIndex + 1}</span>
                              </a>
                            ))}
                          </div>
                        )}
                      </div>
                    )}
                  </div>

                  <div className="text-right">
                    {item.originalPrice && item.originalPrice > item.price && (
                      <div className="text-sm text-gray-400 line-through">
                        {paystackUtils.formatAmount(item.originalPrice)}
                      </div>
                    )}
                    <div className="text-lg font-bold text-gray-900">
                      {paystackUtils.formatAmount(item.price)}
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Payment Summary */}
        <div className="bg-gray-50 rounded-lg p-6 mb-8">
          <h3 className="text-lg font-semibold text-gray-900 mb-4">Payment Summary</h3>
          <div className="space-y-3">
            <div className="flex justify-between text-gray-600">
              <span>Subtotal:</span>
              <span>{paystackUtils.formatAmount(orderData.totalAmount)}</span>
            </div>
            <div className="flex justify-between text-gray-600">
              <span>Processing Fee:</span>
              <span>Included</span>
            </div>
            <div className="border-t border-gray-300 pt-3">
              <div className="flex justify-between text-xl font-bold text-gray-900">
                <span>Total Paid:</span>
                <span className="text-[#AA7B58]">
                  {paystackUtils.formatAmount(orderData.totalAmount)}
                </span>
              </div>
            </div>
          </div>
        </div>

        {/* Customer & Payment Info */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-8">
          
          {/* Customer Information */}
          <div className="bg-gray-50 rounded-lg p-6">
            <h3 className="text-lg font-semibold text-gray-900 mb-4 flex items-center">
              <User className="w-5 h-5 mr-2" />
              Customer Information
            </h3>
            <div className="space-y-2 text-sm">
              <div className="flex justify-between">
                <span className="text-gray-600">Name:</span>
                <span className="font-medium">{orderData.customer.name}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-600">Email:</span>
                <span className="font-medium">{orderData.customer.email}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-600">Phone:</span>
                <span className="font-medium">{orderData.customer.phone}</span>
              </div>
            </div>
          </div>

          {/* Payment Information */}
          <div className="bg-gray-50 rounded-lg p-6">
            <h3 className="text-lg font-semibold text-gray-900 mb-4 flex items-center">
              <CreditCard className="w-5 h-5 mr-2" />
              Payment Information
            </h3>
            <div className="space-y-2 text-sm">
              <div className="flex justify-between">
                <span className="text-gray-600">Method:</span>
                <span className="font-medium capitalize">{orderData.paymentMethod}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-600">Transaction ID:</span>
                <span className="font-medium">{orderData.transactionId}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-600">Date:</span>
                <span className="font-medium">
                  {new Date(orderData.paidAt).toLocaleDateString('en-NG', {
                    year: 'numeric',
                    month: 'long',
                    day: 'numeric',
                    hour: '2-digit',
                    minute: '2-digit'
                  })}
                </span>
              </div>
            </div>
          </div>
        </div>

        {/* Action Buttons */}
        {orderData.status === 'success' && (
          <div className="space-y-4">
            <div className="flex flex-col sm:flex-row gap-4">
              <button
                onClick={onDownloadReceipt}
                className="flex-1 bg-[#AA7B58] hover:bg-[#AA7B58]/90 text-white font-semibold py-3 px-6 rounded-lg transition-colors flex items-center justify-center space-x-2"
              >
                <Receipt className="w-5 h-5" />
                <span>Download Receipt</span>
              </button>
              
              <button
                onClick={() => setShowDetails(!showDetails)}
                className="flex-1 bg-gray-200 hover:bg-gray-300 text-gray-700 font-semibold py-3 px-6 rounded-lg transition-colors"
              >
                {showDetails ? 'Hide Details' : 'Show Details'}
              </button>
            </div>

            {/* Detailed Information */}
            {showDetails && (
              <div className="bg-gray-50 rounded-lg p-6 animate-in slide-in-from-top-2">
                <h3 className="text-lg font-semibold text-gray-900 mb-4">Transaction Details</h3>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-sm">
                  <div>
                    <span className="text-gray-600">Reference:</span>
                    <span className="font-mono ml-2">{orderData.reference}</span>
                  </div>
                  <div>
                    <span className="text-gray-600">Currency:</span>
                    <span className="ml-2">{orderData.currency}</span>
                  </div>
                  <div>
                    <span className="text-gray-600">Status:</span>
                    <span className="ml-2 capitalize">{orderData.status}</span>
                  </div>
                  <div>
                    <span className="text-gray-600">Payment Gateway:</span>
                    <span className="ml-2">Paystack</span>
                  </div>
                </div>
              </div>
            )}

            {/* Support Information */}
            <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
              <h4 className="font-semibold text-blue-800 mb-2">Need Help?</h4>
              <div className="space-y-1 text-sm text-blue-700">
                <div className="flex items-center space-x-2">
                  <Mail className="w-4 h-4" />
                  <span>Email: support@kennynwokoye.com</span>
                </div>
                <div className="flex items-center space-x-2">
                  <Phone className="w-4 h-4" />
                  <span>WhatsApp: +234 803 123 4567</span>
                </div>
                <p className="mt-2 text-xs opacity-80">
                  We typically respond within 24 hours. Please include your order reference in any support requests.
                </p>
              </div>
            </div>
          </div>
        )}

        {/* Failed Payment Actions */}
        {orderData.status === 'failed' && (
          <div className="space-y-4">
            <button
              onClick={() => window.location.reload()}
              className="w-full bg-[#AA7B58] hover:bg-[#AA7B58]/90 text-white font-semibold py-3 px-6 rounded-lg transition-colors"
            >
              Try Payment Again
            </button>
            
            <div className="text-center text-sm text-gray-600">
              <p>If you continue to experience issues, please contact support.</p>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}