'use client';

import { useState, useEffect } from 'react';
import { Star, TrendingUp, Users, DollarSign, Quote } from 'lucide-react';

interface Testimonial {
  id: string;
  name: string;
  role: string;
  location: string;
  image?: string;
  rating: number;
  testimonial: string;
  result: string;
  revenue?: string;
  timeframe?: string;
  verified: boolean;
}

interface SocialProofProps {
  totalStudents: number;
  totalRevenue: string;
  averageRating: number;
  testimonials: Testimonial[];
  successStories: {
    title: string;
    description: string;
    metric: string;
    icon: string;
  }[];
}

export default function SocialProof({
  totalStudents,
  totalRevenue,
  averageRating,
  testimonials,
  successStories
}: SocialProofProps) {
  const [currentTestimonial, setCurrentTestimonial] = useState(0);
  const [isVisible, setIsVisible] = useState(false);

  useEffect(() => {
    setIsVisible(true);
    const interval = setInterval(() => {
      setCurrentTestimonial((prev) => (prev + 1) % testimonials.length);
    }, 5000);
    return () => clearInterval(interval);
  }, [testimonials.length]);

  const renderStars = (rating: number) => {
    return Array.from({ length: 5 }, (_, i) => (
      <Star
        key={i}
        className={`w-5 h-5 ${
          i < rating ? 'text-yellow-400 fill-current' : 'text-gray-600'
        }`}
      />
    ));
  };

  return (
    <section className="py-16 bg-gradient-to-br from-[#1a252c] to-[#182228]">
      <div className="container mx-auto px-4">
        
        {/* Section Header */}
        <div className="text-center mb-16">
          <h2 className="text-4xl md:text-5xl font-bold text-[#E8E9ED] mb-6">
            Join <span className="text-[#AA7B58]">50,000+</span> Successful Students
          </h2>
          <p className="text-xl text-[#E8E9ED]/80 max-w-3xl mx-auto">
            Real people, real results. See how our students are transforming their businesses and lives.
          </p>
        </div>

        {/* Key Metrics */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-6 mb-16">
          {[
            {
              icon: <Users className="w-8 h-8" />,
              metric: totalStudents.toLocaleString() + '+',
              label: 'Active Students',
              color: 'bg-blue-500'
            },
            {
              icon: <DollarSign className="w-8 h-8" />,
              metric: totalRevenue,
              label: 'Revenue Generated',
              color: 'bg-green-500'
            },
            {
              icon: <Star className="w-8 h-8" />,
              metric: averageRating + '/5',
              label: 'Average Rating',
              color: 'bg-yellow-500'
            },
            {
              icon: <TrendingUp className="w-8 h-8" />,
              metric: '94%',
              label: 'Success Rate',
              color: 'bg-purple-500'
            }
          ].map((stat, index) => (
            <div
              key={index}
              className={`bg-[#182228]/50 border border-[#AA7B58]/20 rounded-xl p-6 text-center hover:border-[#AA7B58]/40 transition-all duration-300 ${
                isVisible ? 'animate-fade-in-up' : 'opacity-0'
              }`}
              style={{ animationDelay: `${index * 0.1}s` }}
            >
              <div className={`${stat.color} w-16 h-16 rounded-full flex items-center justify-center mx-auto mb-4 text-white`}>
                {stat.icon}
              </div>
              <div className="text-2xl md:text-3xl font-bold text-[#E8E9ED] mb-2">
                {stat.metric}
              </div>
              <div className="text-[#E8E9ED]/70 text-sm">
                {stat.label}
              </div>
            </div>
          ))}
        </div>

        {/* Featured Testimonial Carousel */}
        <div className="mb-16">
          <div className="max-w-4xl mx-auto relative">
            <div className="bg-gradient-to-br from-[#AA7B58]/10 to-[#182228]/50 border border-[#AA7B58]/30 rounded-2xl p-8 md:p-12 text-center">
              <Quote className="w-12 h-12 text-[#AA7B58] mx-auto mb-6" />
              
              <blockquote className="text-xl md:text-2xl text-[#E8E9ED] leading-relaxed mb-8">
                "{testimonials[currentTestimonial]?.testimonial}"
              </blockquote>
              
              <div className="flex items-center justify-center space-x-1 mb-6">
                {renderStars(testimonials[currentTestimonial]?.rating || 5)}
              </div>
              
              <div className="space-y-2">
                <div className="text-lg font-bold text-[#E8E9ED]">
                  {testimonials[currentTestimonial]?.name}
                </div>
                <div className="text-[#E8E9ED]/70">
                  {testimonials[currentTestimonial]?.role} • {testimonials[currentTestimonial]?.location}
                </div>
                {testimonials[currentTestimonial]?.revenue && (
                  <div className="inline-flex items-center bg-green-500/20 text-green-400 px-4 py-2 rounded-full text-sm font-bold">
                    <TrendingUp className="w-4 h-4 mr-2" />
                    Generated {testimonials[currentTestimonial].revenue} in {testimonials[currentTestimonial].timeframe}
                  </div>
                )}
              </div>
            </div>
            
            {/* Testimonial Navigation Dots */}
            <div className="flex justify-center space-x-2 mt-6">
              {testimonials.map((_, index) => (
                <button
                  key={index}
                  onClick={() => setCurrentTestimonial(index)}
                  className={`w-3 h-3 rounded-full transition-all duration-300 ${
                    index === currentTestimonial ? 'bg-[#AA7B58]' : 'bg-[#E8E9ED]/30'
                  }`}
                />
              ))}
            </div>
          </div>
        </div>

        {/* Success Stories Grid */}
        <div className="mb-16">
          <h3 className="text-3xl font-bold text-[#E8E9ED] text-center mb-12">
            Success Stories That Inspire
          </h3>
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-8">
            {successStories.map((story, index) => (
              <div
                key={index}
                className="bg-[#182228]/50 border border-[#AA7B58]/20 rounded-xl p-6 hover:border-[#AA7B58]/40 transition-all duration-300 hover:transform hover:scale-105"
              >
                <div className="text-4xl mb-4">{story.icon}</div>
                <h4 className="text-xl font-bold text-[#E8E9ED] mb-3">
                  {story.title}
                </h4>
                <p className="text-[#E8E9ED]/80 mb-4">
                  {story.description}
                </p>
                <div className="text-2xl font-bold text-[#AA7B58]">
                  {story.metric}
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Testimonials Grid */}
        <div className="mb-16">
          <h3 className="text-3xl font-bold text-[#E8E9ED] text-center mb-12">
            What Our Students Are Saying
          </h3>
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
            {testimonials.slice(0, 6).map((testimonial, index) => (
              <div
                key={testimonial.id}
                className="bg-[#182228]/50 border border-[#AA7B58]/20 rounded-xl p-6 hover:border-[#AA7B58]/40 transition-all duration-300"
              >
                <div className="flex items-center justify-between mb-4">
                  <div className="flex items-center space-x-1">
                    {renderStars(testimonial.rating)}
                  </div>
                  {testimonial.verified && (
                    <div className="bg-green-500/20 text-green-400 px-2 py-1 rounded-full text-xs font-bold">
                      ✓ Verified
                    </div>
                  )}
                </div>
                
                <blockquote className="text-[#E8E9ED] mb-4 leading-relaxed">
                  "{testimonial.testimonial}"
                </blockquote>
                
                <div className="border-t border-[#AA7B58]/20 pt-4">
                  <div className="flex items-center justify-between">
                    <div>
                      <div className="font-bold text-[#E8E9ED] text-sm">
                        {testimonial.name}
                      </div>
                      <div className="text-[#E8E9ED]/70 text-xs">
                        {testimonial.role}
                      </div>
                    </div>
                    {testimonial.revenue && (
                      <div className="text-right">
                        <div className="text-[#AA7B58] font-bold text-sm">
                          {testimonial.revenue}
                        </div>
                        <div className="text-[#E8E9ED]/70 text-xs">
                          {testimonial.timeframe}
                        </div>
                      </div>
                    )}
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Trust Signals */}
        <div className="text-center">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-6 max-w-4xl mx-auto">
            {[
              { icon: '🏆', text: '2024 Business Coach of the Year' },
              { icon: '📺', text: 'Featured on Major TV Networks' },
              { icon: '📚', text: 'Published Author & Speaker' },
              { icon: '🎓', text: 'Certified by International Bodies' }
            ].map((trust, index) => (
              <div key={index} className="text-center">
                <div className="text-3xl mb-2">{trust.icon}</div>
                <div className="text-[#E8E9ED]/80 text-sm">{trust.text}</div>
              </div>
            ))}
          </div>
        </div>

        {/* Live Activity Feed */}
        <div className="mt-16 max-w-2xl mx-auto">
          <div className="bg-[#182228]/50 border border-[#AA7B58]/20 rounded-xl p-6">
            <h4 className="text-lg font-bold text-[#E8E9ED] mb-4 text-center">
              🔥 Live Activity Feed
            </h4>
            <div className="space-y-3">
              {[
                { name: 'Sarah K.', action: 'just enrolled', time: '2 minutes ago', location: 'Lagos' },
                { name: 'David M.', action: 'completed Module 3', time: '5 minutes ago', location: 'Abuja' },
                { name: 'Grace O.', action: 'shared success story', time: '8 minutes ago', location: 'Port Harcourt' },
                { name: 'Ahmed B.', action: 'just enrolled', time: '12 minutes ago', location: 'Kano' }
              ].map((activity, index) => (
                <div key={index} className="flex items-center justify-between text-sm">
                  <div className="flex items-center space-x-2">
                    <div className="w-2 h-2 bg-green-400 rounded-full animate-pulse" />
                    <span className="text-[#E8E9ED]">
                      <span className="font-semibold">{activity.name}</span> {activity.action}
                    </span>
                  </div>
                  <div className="text-[#E8E9ED]/70">
                    {activity.time} • {activity.location}
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}