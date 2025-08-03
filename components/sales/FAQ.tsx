'use client';

import { useState } from 'react';
import { ChevronDown, ChevronUp, MessageCircle, Clock, Shield, CreditCard } from 'lucide-react';

interface FAQItem {
  id: string;
  question: string;
  answer: string;
  category: 'general' | 'pricing' | 'technical' | 'guarantee';
  isPopular?: boolean;
}

interface FAQProps {
  faqs: FAQItem[];
  contactInfo?: {
    email: string;
    phone: string;
    whatsapp: string;
  };
}

export default function FAQ({ faqs, contactInfo }: FAQProps) {
  const [openFAQ, setOpenFAQ] = useState<string | null>(null);
  const [selectedCategory, setSelectedCategory] = useState<string>('all');

  const categories = [
    { id: 'all', label: 'All Questions', icon: MessageCircle },
    { id: 'general', label: 'General', icon: MessageCircle },
    { id: 'pricing', label: 'Pricing', icon: CreditCard },
    { id: 'technical', label: 'Technical', icon: Clock },
    { id: 'guarantee', label: 'Guarantee', icon: Shield }
  ];

  const filteredFAQs = selectedCategory === 'all' 
    ? faqs 
    : faqs.filter(faq => faq.category === selectedCategory);

  const toggleFAQ = (id: string) => {
    setOpenFAQ(openFAQ === id ? null : id);
  };

  return (
    <section className="py-16 bg-[#182228]">
      <div className="container mx-auto px-4">
        <div className="max-w-4xl mx-auto">
          
          {/* Section Header */}
          <div className="text-center mb-12">
            <h2 className="text-4xl md:text-5xl font-bold text-[#E8E9ED] mb-6">
              Frequently Asked Questions
            </h2>
            <p className="text-xl text-[#E8E9ED]/80 mb-8">
              Get answers to the most common questions about our courses and guarantee
            </p>
            
            {/* Category Filter */}
            <div className="flex flex-wrap justify-center gap-3 mb-8">
              {categories.map((category) => {
                const Icon = category.icon;
                return (
                  <button
                    key={category.id}
                    onClick={() => setSelectedCategory(category.id)}
                    className={`flex items-center space-x-2 px-4 py-2 rounded-full transition-all duration-300 ${
                      selectedCategory === category.id
                        ? 'bg-[#AA7B58] text-[#182228] font-bold'
                        : 'bg-[#AA7B58]/10 text-[#E8E9ED] hover:bg-[#AA7B58]/20 border border-[#AA7B58]/20'
                    }`}
                  >
                    <Icon className="w-4 h-4" />
                    <span>{category.label}</span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* FAQ List */}
          <div className="space-y-4 mb-12">
            {filteredFAQs.map((faq, index) => (
              <div
                key={faq.id}
                className={`bg-[#1a252c] border rounded-xl overflow-hidden transition-all duration-300 ${
                  openFAQ === faq.id 
                    ? 'border-[#AA7B58]/50 shadow-lg' 
                    : 'border-[#AA7B58]/20 hover:border-[#AA7B58]/30'
                }`}
              >
                <button
                  onClick={() => toggleFAQ(faq.id)}
                  className="w-full text-left p-6 focus:outline-none focus:ring-2 focus:ring-[#AA7B58]/50"
                >
                  <div className="flex items-center justify-between">
                    <div className="flex items-start space-x-4 flex-1">
                      {faq.isPopular && (
                        <div className="bg-[#AA7B58] text-[#182228] px-2 py-1 rounded-full text-xs font-bold mt-1">
                          POPULAR
                        </div>
                      )}
                      <h3 className="text-lg md:text-xl font-semibold text-[#E8E9ED] leading-relaxed">
                        {faq.question}
                      </h3>
                    </div>
                    <div className="ml-4">
                      {openFAQ === faq.id ? (
                        <ChevronUp className="w-6 h-6 text-[#AA7B58]" />
                      ) : (
                        <ChevronDown className="w-6 h-6 text-[#E8E9ED]/60" />
                      )}
                    </div>
                  </div>
                </button>
                
                {openFAQ === faq.id && (
                  <div className="px-6 pb-6">
                    <div className="border-t border-[#AA7B58]/20 pt-4">
                      <div className="prose prose-invert max-w-none">
                        <p className="text-[#E8E9ED]/90 leading-relaxed whitespace-pre-line">
                          {faq.answer}
                        </p>
                      </div>
                    </div>
                  </div>
                )}
              </div>
            ))}
          </div>

          {/* Quick Stats */}
          <div className="grid md:grid-cols-3 gap-6 mb-12">
            {[
              {
                icon: <Shield className="w-8 h-8" />,
                title: '30-Day Guarantee',
                description: 'Full refund if not satisfied',
                color: 'bg-green-500'
              },
              {
                icon: <Clock className="w-8 h-8" />,
                title: 'Instant Access',
                description: 'Start learning immediately',
                color: 'bg-blue-500'
              },
              {
                icon: <MessageCircle className="w-8 h-8" />,
                title: '24/7 Support',
                description: 'Get help when you need it',
                color: 'bg-purple-500'
              }
            ].map((feature, index) => (
              <div key={index} className="bg-[#1a252c] border border-[#AA7B58]/20 rounded-xl p-6 text-center">
                <div className={`${feature.color} w-16 h-16 rounded-full flex items-center justify-center mx-auto mb-4 text-white`}>
                  {feature.icon}
                </div>
                <h3 className="text-lg font-bold text-[#E8E9ED] mb-2">
                  {feature.title}
                </h3>
                <p className="text-[#E8E9ED]/70">
                  {feature.description}
                </p>
              </div>
            ))}
          </div>

          {/* Contact Section */}
          {contactInfo && (
            <div className="bg-gradient-to-br from-[#AA7B58]/10 to-[#182228]/50 border border-[#AA7B58]/30 rounded-xl p-8 text-center">
              <h3 className="text-2xl font-bold text-[#E8E9ED] mb-4">
                Still Have Questions?
              </h3>
              <p className="text-[#E8E9ED]/80 mb-6">
                Our support team is here to help you succeed. Get in touch with us directly.
              </p>
              
              <div className="grid md:grid-cols-3 gap-4">
                <a
                  href={`mailto:${contactInfo.email}`}
                  className="bg-[#182228]/50 border border-[#AA7B58]/20 rounded-lg p-4 hover:border-[#AA7B58]/40 transition-colors"
                >
                  <div className="text-[#AA7B58] font-semibold mb-1">Email</div>
                  <div className="text-[#E8E9ED] text-sm">{contactInfo.email}</div>
                </a>
                
                <a
                  href={`tel:${contactInfo.phone}`}
                  className="bg-[#182228]/50 border border-[#AA7B58]/20 rounded-lg p-4 hover:border-[#AA7B58]/40 transition-colors"
                >
                  <div className="text-[#AA7B58] font-semibold mb-1">Phone</div>
                  <div className="text-[#E8E9ED] text-sm">{contactInfo.phone}</div>
                </a>
                
                <a
                  href={`https://wa.me/${contactInfo.whatsapp}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="bg-green-500/20 border border-green-500/30 rounded-lg p-4 hover:border-green-500/50 transition-colors"
                >
                  <div className="text-green-400 font-semibold mb-1">WhatsApp</div>
                  <div className="text-[#E8E9ED] text-sm">Chat with us</div>
                </a>
              </div>
            </div>
          )}

          {/* Final CTA */}
          <div className="text-center mt-12">
            <p className="text-[#E8E9ED]/80 mb-6">
              Ready to transform your business? Join thousands of successful students today.
            </p>
            <button className="bg-[#AA7B58] hover:bg-[#AA7B58]/90 text-[#182228] font-bold text-lg px-8 py-4 rounded-lg transition-all duration-300 transform hover:scale-105">
              Start Your Journey Now
            </button>
          </div>
        </div>
      </div>
    </section>
  );
}