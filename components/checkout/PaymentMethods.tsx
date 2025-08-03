'use client';

import { useState } from 'react';
import { 
  CreditCard, 
  Smartphone, 
  Building2, 
  Phone, 
  Shield, 
  Check,
  ChevronRight,
  Zap,
  Clock
} from 'lucide-react';

interface PaymentMethod {
  id: string;
  name: string;
  description: string;
  icon: any;
  channels: string[];
  processingTime: string;
  fees: string;
  popular?: boolean;
  benefits: string[];
  supported: {
    cards?: string[];
    banks?: string[];
    providers?: string[];
  };
}

interface PaymentMethodsProps {
  selectedMethod: string;
  onMethodSelect: (methodId: string) => void;
  amount: number;
  showDetails?: boolean;
}

export default function PaymentMethods({
  selectedMethod,
  onMethodSelect,
  amount,
  showDetails = true
}: PaymentMethodsProps) {
  const [expandedMethod, setExpandedMethod] = useState<string | null>(null);

  const paymentMethods: PaymentMethod[] = [
    {
      id: 'card',
      name: 'Card Payment',
      description: 'Pay with your debit or credit card',
      icon: CreditCard,
      channels: ['card'],
      processingTime: 'Instant',
      fees: 'No additional fees',
      popular: true,
      benefits: [
        'Instant processing',
        'Secure encryption',
        'International cards accepted',
        'No additional charges'
      ],
      supported: {
        cards: ['Visa', 'Mastercard', 'Verve', 'American Express']
      }
    },
    {
      id: 'bank_transfer',
      name: 'Bank Transfer',
      description: 'Direct transfer from your bank account',
      icon: Building2,
      channels: ['bank', 'bank_transfer'],
      processingTime: '5-10 minutes',
      fees: 'Bank charges may apply',
      benefits: [
        'No card required',
        'Higher transaction limits',
        'Available 24/7',
        'Direct from bank account'
      ],
      supported: {
        banks: ['GTBank', 'Access Bank', 'Zenith Bank', 'First Bank', 'UBA', 'Fidelity Bank']
      }
    },
    {
      id: 'ussd',
      name: 'USSD Payment',
      description: 'Pay using USSD code on your mobile',
      icon: Phone,
      channels: ['ussd'],
      processingTime: '2-5 minutes',
      fees: 'Standard USSD rates',
      benefits: [
        'No internet required',
        'Works on any phone',
        'Quick and simple',
        'Widely supported'
      ],
      supported: {
        banks: ['GTBank (*737#)', 'Access Bank (*901#)', 'Zenith Bank (*966#)', 'First Bank (*894#)']
      }
    },
    {
      id: 'mobile_money',
      name: 'Mobile Money',
      description: 'Pay with your mobile wallet',
      icon: Smartphone,
      channels: ['mobile_money'],
      processingTime: 'Instant',
      fees: 'Provider charges may apply',
      benefits: [
        'Pay from mobile wallet',
        'Instant confirmation',
        'No bank account needed',
        'Convenient for mobile users'
      ],
      supported: {
        providers: ['MTN Mobile Money', 'Airtel Money', 'Glo Mobile Money', '9mobile Wallet']
      }
    }
  ];

  const formatAmount = (amount: number) => {
    return new Intl.NumberFormat('en-NG', {
      style: 'currency',
      currency: 'NGN',
      minimumFractionDigits: 0,
    }).format(amount);
  };

  const toggleExpanded = (methodId: string) => {
    setExpandedMethod(expandedMethod === methodId ? null : methodId);
  };

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between mb-6">
        <h3 className="text-lg font-semibold text-gray-900">
          Choose Payment Method
        </h3>
        <div className="text-sm text-gray-600">
          Amount: <span className="font-bold text-[#AA7B58]">{formatAmount(amount)}</span>
        </div>
      </div>

      <div className="space-y-3">
        {paymentMethods.map((method) => (
          <div key={method.id} className="relative">
            <div
              className={`border-2 rounded-xl p-4 cursor-pointer transition-all ${
                selectedMethod === method.id
                  ? 'border-[#AA7B58] bg-[#AA7B58]/5 shadow-md'
                  : 'border-gray-200 hover:border-gray-300 hover:shadow-sm'
              }`}
              onClick={() => onMethodSelect(method.id)}
            >
              {/* Popular Badge */}
              {method.popular && (
                <div className="absolute -top-2 left-4 bg-[#AA7B58] text-white text-xs px-3 py-1 rounded-full font-bold">
                  Most Popular
                </div>
              )}

              <div className="flex items-center justify-between">
                <div className="flex items-center space-x-4">
                  {/* Method Icon */}
                  <div className={`p-3 rounded-lg ${
                    selectedMethod === method.id ? 'bg-[#AA7B58] text-white' : 'bg-gray-100 text-gray-600'
                  }`}>
                    <method.icon className="w-6 h-6" />
                  </div>

                  {/* Method Info */}
                  <div>
                    <h4 className="font-semibold text-gray-900 flex items-center space-x-2">
                      <span>{method.name}</span>
                      {method.processingTime === 'Instant' && (
                        <Zap className="w-4 h-4 text-yellow-500" />
                      )}
                    </h4>
                    <p className="text-sm text-gray-600">{method.description}</p>
                    
                    {/* Quick Info */}
                    <div className="flex items-center space-x-4 mt-1 text-xs text-gray-500">
                      <div className="flex items-center space-x-1">
                        <Clock className="w-3 h-3" />
                        <span>{method.processingTime}</span>
                      </div>
                      <span>•</span>
                      <span>{method.fees}</span>
                    </div>
                  </div>
                </div>

                {/* Selection Indicator & Expand Button */}
                <div className="flex items-center space-x-2">
                  {showDetails && (
                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        toggleExpanded(method.id);
                      }}
                      className="p-2 text-gray-400 hover:text-gray-600 transition-colors"
                    >
                      <ChevronRight 
                        className={`w-4 h-4 transition-transform ${
                          expandedMethod === method.id ? 'rotate-90' : ''
                        }`} 
                      />
                    </button>
                  )}
                  
                  <div className={`w-5 h-5 rounded-full border-2 flex items-center justify-center ${
                    selectedMethod === method.id
                      ? 'border-[#AA7B58] bg-[#AA7B58]'
                      : 'border-gray-300'
                  }`}>
                    {selectedMethod === method.id && (
                      <Check className="w-3 h-3 text-white" />
                    )}
                  </div>
                </div>
              </div>
            </div>

            {/* Expanded Details */}
            {showDetails && expandedMethod === method.id && (
              <div className="mt-2 ml-4 border-l-2 border-[#AA7B58]/20 pl-4 animate-in slide-in-from-top-2">
                <div className="bg-gray-50 rounded-lg p-4 space-y-4">
                  
                  {/* Benefits */}
                  <div>
                    <h5 className="font-medium text-gray-900 mb-2">Benefits:</h5>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-2">
                      {method.benefits.map((benefit, index) => (
                        <div key={index} className="flex items-center space-x-2 text-sm text-gray-600">
                          <Check className="w-4 h-4 text-green-500 flex-shrink-0" />
                          <span>{benefit}</span>
                        </div>
                      ))}
                    </div>
                  </div>

                  {/* Supported Options */}
                  {method.supported.cards && (
                    <div>
                      <h5 className="font-medium text-gray-900 mb-2">Supported Cards:</h5>
                      <div className="flex flex-wrap gap-2">
                        {method.supported.cards.map((card, index) => (
                          <span key={index} className="bg-white border border-gray-200 px-3 py-1 rounded-full text-sm text-gray-700">
                            {card}
                          </span>
                        ))}
                      </div>
                    </div>
                  )}

                  {method.supported.banks && (
                    <div>
                      <h5 className="font-medium text-gray-900 mb-2">
                        {method.id === 'ussd' ? 'USSD Codes:' : 'Supported Banks:'}
                      </h5>
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-1">
                        {method.supported.banks.map((bank, index) => (
                          <span key={index} className="text-sm text-gray-600">
                            {bank}
                          </span>
                        ))}
                      </div>
                    </div>
                  )}

                  {method.supported.providers && (
                    <div>
                      <h5 className="font-medium text-gray-900 mb-2">Supported Providers:</h5>
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-1">
                        {method.supported.providers.map((provider, index) => (
                          <span key={index} className="text-sm text-gray-600">
                            {provider}
                          </span>
                        ))}
                      </div>
                    </div>
                  )}

                  {/* Security Note */}
                  <div className="bg-blue-50 border border-blue-200 rounded-lg p-3">
                    <div className="flex items-center space-x-2 text-blue-800">
                      <Shield className="w-4 h-4" />
                      <span className="text-sm font-medium">
                        All payments are secured with 256-bit SSL encryption and processed by Paystack
                      </span>
                    </div>
                  </div>
                </div>
              </div>
            )}
          </div>
        ))}
      </div>

      {/* Security Footer */}
      <div className="bg-gray-50 rounded-lg p-4 mt-6">
        <div className="flex items-center justify-center space-x-6 text-sm text-gray-600">
          <div className="flex items-center space-x-1">
            <Shield className="w-4 h-4 text-green-500" />
            <span>SSL Secured</span>
          </div>
          <div className="flex items-center space-x-1">
            <Check className="w-4 h-4 text-green-500" />
            <span>PCI Compliant</span>
          </div>
          <div className="flex items-center space-x-1">
            <Zap className="w-4 h-4 text-yellow-500" />
            <span>Instant Processing</span>
          </div>
        </div>
        <p className="text-center text-xs text-gray-500 mt-2">
          Powered by Paystack - Nigeria's leading payment processor
        </p>
      </div>

      {/* Payment Instructions */}
      {selectedMethod && (
        <div className="bg-[#AA7B58]/5 border border-[#AA7B58]/20 rounded-lg p-4">
          <h4 className="font-medium text-[#AA7B58] mb-2">
            Next Steps:
          </h4>
          <div className="text-sm text-gray-700">
            {selectedMethod === 'card' && (
              <p>You'll be redirected to a secure payment page where you can enter your card details safely.</p>
            )}
            {selectedMethod === 'bank_transfer' && (
              <p>You'll receive bank transfer details to complete your payment. The process typically takes 5-10 minutes.</p>
            )}
            {selectedMethod === 'ussd' && (
              <p>You'll receive a USSD code to dial on your phone to complete the payment.</p>
            )}
            {selectedMethod === 'mobile_money' && (
              <p>You'll be prompted to authorize the payment through your mobile money wallet.</p>
            )}
          </div>
        </div>
      )}
    </div>
  );
}