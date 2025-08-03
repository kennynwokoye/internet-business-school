'use client';

import { useState, useEffect } from 'react';
import { Play } from 'lucide-react';

interface SalesPageHeroProps {
  courseTitle: string;
  headline: string;
  subHeadline: string;
  videoId?: string;
  originalPrice: number;
  currentPrice: number;
  studentsCount: number;
  revenueGenerated: string;
}

export default function SalesPageHero({
  courseTitle,
  headline,
  subHeadline,
  videoId,
  originalPrice,
  currentPrice,
  studentsCount,
  revenueGenerated
}: SalesPageHeroProps) {
  const [showVideo, setShowVideo] = useState(false);
  const [scrollY, setScrollY] = useState(0);

  useEffect(() => {
    const handleScroll = () => setScrollY(window.scrollY);
    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  const savings = originalPrice - currentPrice;
  const discountPercentage = Math.round((savings / originalPrice) * 100);

  return (
    <section className="relative min-h-screen bg-gradient-to-br from-[#182228] via-[#1a252c] to-[#0f1519] overflow-hidden">
      {/* Animated Background Elements */}
      <div className="absolute inset-0">
        <div 
          className="absolute top-1/4 left-1/4 w-96 h-96 bg-[#AA7B58] rounded-full opacity-5 blur-3xl"
          style={{ transform: `translateY(${scrollY * 0.3}px)` }}
        />
        <div 
          className="absolute bottom-1/4 right-1/4 w-80 h-80 bg-[#E8E9ED] rounded-full opacity-5 blur-3xl"
          style={{ transform: `translateY(${scrollY * -0.2}px)` }}
        />
      </div>

      <div className="relative z-10 container mx-auto px-4 py-16 lg:py-24">
        <div className="grid lg:grid-cols-2 gap-12 items-center">
          
          {/* Left Column - Copy */}
          <div className="space-y-8">
            {/* Social Proof Badge */}
            <div className="inline-flex items-center bg-[#AA7B58]/10 border border-[#AA7B58]/20 rounded-full px-6 py-3">
              <div className="flex items-center space-x-2">
                <div className="w-2 h-2 bg-green-400 rounded-full animate-pulse" />
                <span className="text-[#E8E9ED] text-sm font-medium">
                  {studentsCount.toLocaleString()}+ students already enrolled
                </span>
              </div>
            </div>

            {/* Main Headline */}
            <div className="space-y-4">
              <h1 className="text-4xl md:text-5xl lg:text-6xl font-bold text-[#E8E9ED] leading-tight">
                {headline.split(' ').map((word, index) => (
                  <span key={index} className={
                    word.toLowerCase().includes('breakthrough') || 
                    word.toLowerCase().includes('secret') || 
                    word.toLowerCase().includes('formula') ||
                    word.toLowerCase().includes('system')
                      ? 'text-[#AA7B58]' 
                      : ''
                  }>
                    {word}{' '}
                  </span>
                ))}
              </h1>
              
              <p className="text-xl md:text-2xl text-[#E8E9ED]/80 leading-relaxed">
                {subHeadline}
              </p>
            </div>

            {/* Revenue Proof */}
            <div className="bg-gradient-to-r from-[#AA7B58]/20 to-transparent border border-[#AA7B58]/30 rounded-lg p-6">
              <div className="flex items-center space-x-4">
                <div className="w-12 h-12 bg-[#AA7B58] rounded-full flex items-center justify-center">
                  <span className="text-[#182228] font-bold text-lg">₦</span>
                </div>
                <div>
                  <p className="text-[#E8E9ED] font-semibold text-lg">
                    {revenueGenerated} in Student Revenue Generated
                  </p>
                  <p className="text-[#E8E9ED]/70 text-sm">
                    Proven system that actually works
                  </p>
                </div>
              </div>
            </div>

            {/* Pricing */}
            <div className="space-y-4">
              <div className="flex items-center space-x-4">
                <span className="text-3xl md:text-4xl font-bold text-[#E8E9ED]">
                  ₦{currentPrice.toLocaleString()}
                </span>
                <span className="text-xl text-[#E8E9ED]/50 line-through">
                  ₦{originalPrice.toLocaleString()}
                </span>
                <span className="bg-red-500 text-white px-3 py-1 rounded-full text-sm font-bold">
                  {discountPercentage}% OFF
                </span>
              </div>
              <p className="text-[#E8E9ED]/70">
                Save ₦{savings.toLocaleString()} - Limited time offer
              </p>
            </div>

            {/* CTA Button */}
            <button className="group relative w-full md:w-auto bg-[#AA7B58] hover:bg-[#AA7B58]/90 text-[#182228] font-bold text-lg px-8 py-4 rounded-lg transition-all duration-300 transform hover:scale-105 hover:shadow-xl">
              <span className="relative z-10">
                Get Instant Access Now
              </span>
              <div className="absolute inset-0 bg-white/20 rounded-lg opacity-0 group-hover:opacity-100 transition-opacity duration-300" />
            </button>

            {/* Risk Reversal */}
            <p className="text-[#E8E9ED]/60 text-sm">
              30-day money-back guarantee • Instant access • Lifetime updates
            </p>
          </div>

          {/* Right Column - Video */}
          <div className="relative">
            {!showVideo ? (
              <div className="relative group cursor-pointer" onClick={() => setShowVideo(true)}>
                <div className="aspect-video bg-gradient-to-br from-[#AA7B58]/20 to-[#182228]/40 rounded-xl border border-[#AA7B58]/30 flex items-center justify-center overflow-hidden">
                  {/* Video Thumbnail Placeholder */}
                  <div className="absolute inset-0 bg-gradient-to-br from-[#AA7B58]/10 to-transparent" />
                  
                  {/* Play Button */}
                  <div className="relative z-10 w-20 h-20 bg-[#AA7B58] rounded-full flex items-center justify-center group-hover:scale-110 transition-transform duration-300 shadow-xl">
                    <Play className="w-8 h-8 text-[#182228] ml-1" fill="currentColor" />
                  </div>
                  
                  {/* Video Title Overlay */}
                  <div className="absolute bottom-0 left-0 right-0 bg-gradient-to-t from-[#182228]/90 to-transparent p-6">
                    <h3 className="text-[#E8E9ED] font-semibold text-lg">
                      Watch: How {courseTitle} Changed Everything
                    </h3>
                    <p className="text-[#E8E9ED]/70 text-sm">
                      Free preview • 5 minutes
                    </p>
                  </div>
                </div>

                {/* Video Stats */}
                <div className="mt-4 flex items-center justify-center space-x-6 text-[#E8E9ED]/70 text-sm">
                  <span>🎯 100% Practical</span>
                  <span>⚡ Instant Results</span>
                  <span>🔥 Proven System</span>
                </div>
              </div>
            ) : (
              <div className="aspect-video rounded-xl overflow-hidden border border-[#AA7B58]/30">
                {videoId ? (
                  <iframe
                    src={`https://player.vimeo.com/video/${videoId}?autoplay=1&title=0&byline=0&portrait=0`}
                    className="w-full h-full"
                    frameBorder="0"
                    allow="autoplay; fullscreen; picture-in-picture"
                    allowFullScreen
                  />
                ) : (
                  <div className="w-full h-full bg-[#182228] flex items-center justify-center">
                    <p className="text-[#E8E9ED]">Video will be embedded here</p>
                  </div>
                )}
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Scroll Indicator */}
      <div className="absolute bottom-8 left-1/2 transform -translate-x-1/2 animate-bounce">
        <div className="w-6 h-10 border-2 border-[#AA7B58] rounded-full flex justify-center">
          <div className="w-1 h-3 bg-[#AA7B58] rounded-full mt-2 animate-pulse" />
        </div>
      </div>
    </section>
  );
}