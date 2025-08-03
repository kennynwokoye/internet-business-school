'use client';

import { useState } from 'react';
import { Check, Star, Gift, Clock, Users } from 'lucide-react';

interface BonusItem {
  title: string;
  description: string;
  value: number;
  icon?: string;
}

interface OfferStackProps {
  mainCourse: {
    title: string;
    description: string;
    value: number;
    modules: string[];
  };
  bonuses: BonusItem[];
  totalValue: number;
  currentPrice: number;
  urgencyText?: string;
  guaranteeText?: string;
}

export default function OfferStack({
  mainCourse,
  bonuses,
  totalValue,
  currentPrice,
  urgencyText = "This offer expires in 24 hours",
  guaranteeText = "30-Day Money-Back Guarantee"
}: OfferStackProps) {
  const [selectedTab, setSelectedTab] = useState(0);
  const savings = totalValue - currentPrice;
  const discountPercentage = Math.round((savings / totalValue) * 100);

  return (
    <section className="py-16 bg-gradient-to-br from-[#182228] to-[#1a252c]">
      <div className="container mx-auto px-4">
        <div className="max-w-4xl mx-auto">
          
          {/* Section Header */}
          <div className="text-center mb-12">
            <h2 className="text-4xl md:text-5xl font-bold text-[#E8E9ED] mb-4">
              Everything You Get Today
            </h2>
            <p className="text-xl text-[#E8E9ED]/80 mb-6">
              The complete system + exclusive bonuses worth ₦{totalValue.toLocaleString()}
            </p>
            <div className="inline-flex items-center bg-red-500 text-white px-4 py-2 rounded-full text-sm font-bold animate-pulse">
              <Clock className="w-4 h-4 mr-2" />
              {urgencyText}
            </div>
          </div>

          {/* Offer Stack Container */}
          <div className="bg-gradient-to-br from-[#AA7B58]/10 to-[#182228]/50 border border-[#AA7B58]/30 rounded-2xl p-8 shadow-2xl">
            
            {/* Main Course */}
            <div className="bg-[#AA7B58] text-[#182228] rounded-xl p-8 mb-6 relative overflow-hidden">
              <div className="absolute top-4 right-4 bg-white/20 text-[#182228] px-3 py-1 rounded-full text-sm font-bold">
                MAIN COURSE
              </div>
              
              <div className="relative z-10">
                <h3 className="text-2xl md:text-3xl font-bold mb-4">
                  {mainCourse.title}
                </h3>
                <p className="text-lg mb-6 opacity-90">
                  {mainCourse.description}
                </p>
                
                {/* Course Modules */}
                <div className="grid md:grid-cols-2 gap-3 mb-6">
                  {mainCourse.modules.map((module, index) => (
                    <div key={index} className="flex items-center space-x-2">
                      <Check className="w-5 h-5 text-[#182228]" />
                      <span className="text-sm">{module}</span>
                    </div>
                  ))}
                </div>
                
                <div className="text-right">
                  <span className="text-3xl font-bold">
                    Value: ₦{mainCourse.value.toLocaleString()}
                  </span>
                </div>
              </div>
              
              {/* Decorative elements */}
              <div className="absolute -bottom-4 -left-4 w-24 h-24 bg-white/10 rounded-full" />
              <div className="absolute -top-4 -right-4 w-16 h-16 bg-white/10 rounded-full" />
            </div>

            {/* Bonuses */}
            <div className="space-y-4 mb-8">
              <div className="flex items-center justify-center mb-6">
                <div className="bg-[#AA7B58] text-[#182228] px-6 py-2 rounded-full font-bold flex items-center space-x-2">
                  <Gift className="w-5 h-5" />
                  <span>EXCLUSIVE BONUSES</span>
                </div>
              </div>

              {bonuses.map((bonus, index) => (
                <div key={index} className="bg-[#182228]/50 border border-[#AA7B58]/20 rounded-xl p-6 hover:border-[#AA7B58]/40 transition-colors">
                  <div className="flex items-start justify-between">
                    <div className="flex-1">
                      <div className="flex items-center space-x-3 mb-2">
                        <div className="bg-[#AA7B58] text-[#182228] w-8 h-8 rounded-full flex items-center justify-center font-bold text-sm">
                          {index + 1}
                        </div>
                        <h4 className="text-xl font-bold text-[#E8E9ED]">
                          BONUS: {bonus.title}
                        </h4>
                      </div>
                      <p className="text-[#E8E9ED]/80 mb-4">
                        {bonus.description}
                      </p>
                      <div className="flex items-center space-x-4">
                        <span className="bg-green-500/20 text-green-400 px-3 py-1 rounded-full text-sm font-bold">
                          FREE
                        </span>
                        <span className="text-[#E8E9ED]/60 line-through">
                          ₦{bonus.value.toLocaleString()}
                        </span>
                      </div>
                    </div>
                    <div className="text-right">
                      <div className="text-2xl font-bold text-[#AA7B58]">
                        ₦{bonus.value.toLocaleString()}
                      </div>
                      <div className="text-sm text-[#E8E9ED]/60">Value</div>
                    </div>
                  </div>
                </div>
              ))}
            </div>

            {/* Total Value Calculation */}
            <div className="bg-gradient-to-r from-[#AA7B58]/20 to-transparent border border-[#AA7B58]/30 rounded-xl p-6 mb-8">
              <div className="space-y-3">
                <div className="flex justify-between items-center text-[#E8E9ED]">
                  <span>Main Course Value:</span>
                  <span className="font-semibold">₦{mainCourse.value.toLocaleString()}</span>
                </div>
                
                {bonuses.map((bonus, index) => (
                  <div key={index} className="flex justify-between items-center text-[#E8E9ED]/80">
                    <span>Bonus {index + 1} Value:</span>
                    <span>₦{bonus.value.toLocaleString()}</span>
                  </div>
                ))}
                
                <div className="border-t border-[#AA7B58]/30 pt-3">
                  <div className="flex justify-between items-center text-xl font-bold text-[#E8E9ED]">
                    <span>Total Value:</span>
                    <span className="text-[#AA7B58]">₦{totalValue.toLocaleString()}</span>
                  </div>
                </div>
              </div>
            </div>

            {/* Pricing and CTA */}
            <div className="text-center space-y-6">
              <div className="space-y-2">
                <p className="text-[#E8E9ED]/70">If you bought everything separately, you'd pay:</p>
                <div className="text-3xl font-bold text-[#E8E9ED]/60 line-through">
                  ₦{totalValue.toLocaleString()}
                </div>
              </div>

              <div className="space-y-2">
                <p className="text-2xl text-[#E8E9ED]">But today, you get everything for just:</p>
                <div className="text-5xl md:text-6xl font-bold text-[#AA7B58]">
                  ₦{currentPrice.toLocaleString()}
                </div>
                <div className="flex items-center justify-center space-x-4">
                  <span className="bg-red-500 text-white px-4 py-2 rounded-full font-bold">
                    {discountPercentage}% OFF
                  </span>
                  <span className="text-[#E8E9ED]">
                    You save ₦{savings.toLocaleString()}
                  </span>
                </div>
              </div>

              {/* Main CTA */}
              <button className="group relative w-full md:w-auto bg-[#AA7B58] hover:bg-[#AA7B58]/90 text-[#182228] font-bold text-xl px-12 py-6 rounded-xl transition-all duration-300 transform hover:scale-105 hover:shadow-2xl">
                <span className="relative z-10 flex items-center justify-center space-x-2">
                  <span>Get Everything Now</span>
                  <Star className="w-6 h-6" fill="currentColor" />
                </span>
                <div className="absolute inset-0 bg-white/20 rounded-xl opacity-0 group-hover:opacity-100 transition-opacity duration-300" />
              </button>

              {/* Guarantee */}
              <div className="flex items-center justify-center space-x-2 text-[#E8E9ED]/80">
                <div className="w-8 h-8 bg-green-500 rounded-full flex items-center justify-center">
                  <Check className="w-5 h-5 text-white" />
                </div>
                <span>{guaranteeText}</span>
              </div>

              {/* Social Proof */}
              <div className="flex items-center justify-center space-x-6 text-[#E8E9ED]/60 text-sm">
                <div className="flex items-center space-x-1">
                  <Users className="w-4 h-4" />
                  <span>50,000+ students</span>
                </div>
                <span>•</span>
                <div className="flex items-center space-x-1">
                  <Star className="w-4 h-4" fill="currentColor" />
                  <span>4.9/5 rating</span>
                </div>
                <span>•</span>
                <span>₦2.8B+ generated</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}