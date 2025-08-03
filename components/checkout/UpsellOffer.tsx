'use client';

import { useState, useEffect } from 'react';
import { Check, X, Star, Clock, Gift, Zap, TrendingUp } from 'lucide-react';
import { paystackUtils } from '@/lib/paystack';

interface UpsellOfferProps {
  mainPurchase: {
    courseId: string;
    courseName: string;
    amount: number;
    reference: string;
  };
  upsellOffer: {
    id: string;
    name: string;
    originalPrice: number;
    upsellPrice: number;
    description: string;
    benefits: string[];
    value: number;
    urgencyText?: string;
    bonuses?: Array<{
      name: string;
      value: number;
      description: string;
    }>;
  };
  customerData: {
    email: string;
    name: string;
    authorizationCode?: string;
  };
  onAccept: (upsellData: any) => void;
  onDecline: () => void;
  timeLimit?: number; // seconds
}

export default function UpsellOffer({
  mainPurchase,
  upsellOffer,
  customerData,
  onAccept,
  onDecline,
  timeLimit = 300 // 5 minutes default
}: UpsellOfferProps) {
  const [timeLeft, setTimeLeft] = useState(timeLimit);
  const [isProcessing, setIsProcessing] = useState(false);
  const [showBonuses, setShowBonuses] = useState(false);

  // Countdown timer
  useEffect(() => {
    if (timeLeft <= 0) {
      onDecline();
      return;
    }

    const timer = setInterval(() => {
      setTimeLeft(prev => prev - 1);
    }, 1000);

    return () => clearInterval(timer);
  }, [timeLeft, onDecline]);

  // Show bonuses after 10 seconds
  useEffect(() => {
    const timer = setTimeout(() => setShowBonuses(true), 10000);
    return () => clearInterval(timer);
  }, []);

  const formatTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins}:${secs.toString().padStart(2, '0')}`;
  };

  const handleAcceptUpsell = async () => {
    setIsProcessing(true);
    
    try {
      // If we have authorization code, charge directly
      if (customerData.authorizationCode) {
        const response = await fetch('/api/payments/charge-authorization', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({
            authorization_code: customerData.authorizationCode,
            email: customerData.email,
            amount: paystackUtils.toKobo(upsellOffer.upsellPrice),
            reference: `upsell_${Date.now()}_${Math.random().toString(36).substring(2, 8)}`,
            metadata: {
              type: 'upsell',
              mainPurchaseReference: mainPurchase.reference,
              upsellOfferId: upsellOffer.id,
              customerEmail: customerData.email,
              customerName: customerData.name,
            },
          }),
        });

        const result = await response.json();

        if (result.success) {
          onAccept({
            ...result.data,
            upsellOfferId: upsellOffer.id,
            amount: upsellOffer.upsellPrice,
          });
        } else {
          throw new Error(result.error || 'Failed to process upsell');
        }
      } else {
        // Initialize new payment for upsell
        const response = await fetch('/api/payments/initialize', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({
            email: customerData.email,
            amount: paystackUtils.toKobo(upsellOffer.upsellPrice),
            courseId: upsellOffer.id,
            courseName: upsellOffer.name,
            customerName: customerData.name,
            metadata: {
              type: 'upsell',
              mainPurchaseReference: mainPurchase.reference,
              upsellOfferId: upsellOffer.id,
            },
          }),
        });

        const result = await response.json();

        if (result.success) {
          // Redirect to payment page
          window.location.href = result.data.authorization_url;
        } else {
          throw new Error(result.error || 'Failed to initialize upsell payment');
        }
      }
    } catch (error) {
      console.error('Upsell processing error:', error);
      alert('Failed to process upsell. Please try again.');
    } finally {
      setIsProcessing(false);
    }
  };

  const savings = upsellOffer.originalPrice - upsellOffer.upsellPrice;
  const discountPercentage = Math.round((savings / upsellOffer.originalPrice) * 100);

  return (
    <div className="fixed inset-0 bg-black/80 backdrop-blur-sm z-50 flex items-center justify-center p-4">
      <div className="max-w-2xl w-full bg-white rounded-2xl shadow-2xl overflow-hidden animate-in slide-in-from-bottom-4">
        
        {/* Header with Timer */}
        <div className="bg-gradient-to-r from-red-500 to-orange-500 px-6 py-4 text-white">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-2xl font-bold">🚀 Exclusive One-Time Offer!</h2>
              <p className="text-white/90">This deal expires in {formatTime(timeLeft)}</p>
            </div>
            <div className="text-center">
              <div className="text-3xl font-bold">{formatTime(timeLeft)}</div>
              <div className="text-sm opacity-80">Time Left</div>
            </div>
          </div>
        </div>

        <div className="p-8">
          {/* Success Message */}
          <div className="bg-green-50 border border-green-200 rounded-lg p-4 mb-6">
            <div className="flex items-center space-x-2">
              <Check className="w-5 h-5 text-green-600" />
              <div>
                <p className="font-medium text-green-800">
                  Payment Successful! You now have access to {mainPurchase.courseName}
                </p>
                <p className="text-sm text-green-600 mt-1">
                  Before you go, here's an exclusive offer just for you...
                </p>
              </div>
            </div>
          </div>

          {/* Upsell Offer */}
          <div className="text-center mb-6">
            <h3 className="text-3xl font-bold text-gray-900 mb-2">
              {upsellOffer.name}
            </h3>
            <p className="text-lg text-gray-600 mb-4">
              {upsellOffer.description}
            </p>
            
            {/* Pricing */}
            <div className="space-y-2 mb-6">
              <div className="flex items-center justify-center space-x-4">
                <span className="text-2xl text-gray-400 line-through">
                  {paystackUtils.formatAmount(upsellOffer.originalPrice)}
                </span>
                <span className="text-4xl font-bold text-green-600">
                  {paystackUtils.formatAmount(upsellOffer.upsellPrice)}
                </span>
                <span className="bg-red-500 text-white px-3 py-1 rounded-full text-sm font-bold">
                  {discountPercentage}% OFF
                </span>
              </div>
              <p className="text-green-600 font-medium">
                You save {paystackUtils.formatAmount(savings)} with this exclusive offer!
              </p>
            </div>
          </div>

          {/* Benefits */}
          <div className="mb-6">
            <h4 className="text-lg font-semibold text-gray-900 mb-4">
              What you'll get:
            </h4>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
              {upsellOffer.benefits.map((benefit, index) => (
                <div key={index} className="flex items-center space-x-2">
                  <Check className="w-5 h-5 text-green-500 flex-shrink-0" />
                  <span className="text-gray-700">{benefit}</span>
                </div>
              ))}
            </div>
          </div>

          {/* Bonuses (shown after delay) */}
          {showBonuses && upsellOffer.bonuses && upsellOffer.bonuses.length > 0 && (
            <div className="mb-6 animate-in slide-in-from-right-4">
              <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-4">
                <div className="flex items-center space-x-2 mb-3">
                  <Gift className="w-5 h-5 text-yellow-600" />
                  <h4 className="text-lg font-semibold text-yellow-800">
                    🎁 Act now and get these bonuses FREE!
                  </h4>
                </div>
                <div className="space-y-2">
                  {upsellOffer.bonuses.map((bonus, index) => (
                    <div key={index} className="flex justify-between items-center">
                      <div>
                        <span className="font-medium text-yellow-800">{bonus.name}</span>
                        <p className="text-sm text-yellow-600">{bonus.description}</p>
                      </div>
                      <span className="font-bold text-yellow-800">
                        {paystackUtils.formatAmount(bonus.value)}
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}

          {/* Value Proposition */}
          <div className="bg-gray-50 rounded-lg p-4 mb-6">
            <div className="flex items-center justify-between text-sm text-gray-600 mb-2">
              <span>Total Value:</span>
              <span className="font-semibold">{paystackUtils.formatAmount(upsellOffer.value)}</span>
            </div>
            <div className="flex items-center justify-between text-lg font-bold text-gray-900">
              <span>Your Price Today:</span>
              <span className="text-green-600">{paystackUtils.formatAmount(upsellOffer.upsellPrice)}</span>
            </div>
          </div>

          {/* Urgency Messages */}
          <div className="space-y-2 mb-6 text-center">
            <p className="text-red-600 font-semibold flex items-center justify-center space-x-1">
              <Clock className="w-4 h-4" />
              <span>This offer expires when the timer hits zero!</span>
            </p>
            <p className="text-gray-600 text-sm">
              This exclusive pricing is only available to customers who just purchased {mainPurchase.courseName}
            </p>
          </div>

          {/* Action Buttons */}
          <div className="space-y-4">
            <button
              onClick={handleAcceptUpsell}
              disabled={isProcessing}
              className="w-full bg-gradient-to-r from-green-500 to-green-600 hover:from-green-600 hover:to-green-700 text-white font-bold py-4 px-6 rounded-xl transition-all duration-300 transform hover:scale-105 shadow-lg hover:shadow-xl disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {isProcessing ? (
                <span className="flex items-center justify-center space-x-2">
                  <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin" />
                  <span>Processing...</span>
                </span>
              ) : (
                <span className="flex items-center justify-center space-x-2">
                  <Zap className="w-5 h-5" />
                  <span>Yes! Add This To My Order - {paystackUtils.formatAmount(upsellOffer.upsellPrice)}</span>
                </span>
              )}
            </button>

            <button
              onClick={onDecline}
              className="w-full bg-gray-200 hover:bg-gray-300 text-gray-700 font-semibold py-3 px-6 rounded-xl transition-colors"
            >
              No thanks, I'll skip this exclusive offer
            </button>
          </div>

          {/* Trust Signals */}
          <div className="flex items-center justify-center space-x-6 mt-6 text-sm text-gray-500">
            <div className="flex items-center space-x-1">
              <Check className="w-4 h-4 text-green-500" />
              <span>Instant Access</span>
            </div>
            <div className="flex items-center space-x-1">
              <Star className="w-4 h-4 text-yellow-500" />
              <span>30-Day Guarantee</span>
            </div>
            <div className="flex items-center space-x-1">
              <TrendingUp className="w-4 h-4 text-blue-500" />
              <span>Limited Time</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}