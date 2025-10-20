'use client';

import { useState, useEffect, useRef } from 'react';
import { Play, Pause, Volume2, VolumeX, Maximize } from 'lucide-react';

interface VideoSalesLetterProps {
  videoId: string;
  title: string;
  description: string;
  duration: string;
  onVideoEnd?: () => void;
  onVideoProgress?: (progress: number) => void;
  showCTAAfter?: number; // Show CTA after X seconds
}

export default function VideoSalesLetter({
  videoId,
  title,
  description,
  duration,
  onVideoEnd,
  onVideoProgress,
  showCTAAfter = 120 // 2 minutes
}: VideoSalesLetterProps) {
  const [isPlaying, setIsPlaying] = useState(false);
  const [currentTime, setCurrentTime] = useState(0);
  const [isMuted, setIsMuted] = useState(false);
  const [showCTA, setShowCTA] = useState(false);
  const [hasStarted, setHasStarted] = useState(false);
  const videoRef = useRef<HTMLIFrameElement>(null);

  useEffect(() => {
    if (currentTime >= showCTAAfter && hasStarted) {
      setShowCTA(true);
    }
  }, [currentTime, showCTAAfter, hasStarted]);

  const handlePlay = () => {
    setIsPlaying(true);
    setHasStarted(true);
  };

  const formatTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = Math.floor(seconds % 60);
    return `${mins}:${secs.toString().padStart(2, '0')}`;
  };

  return (
    <section className="py-16 bg-[#182228]">
      <div className="container mx-auto px-4">
        <div className="max-w-4xl mx-auto">
          
          {/* Video Header */}
          <div className="text-center mb-8">
            <h2 className="text-3xl md:text-4xl font-bold text-[#E8E9ED] mb-4">
              {title}
            </h2>
            <p className="text-lg text-[#E8E9ED]/80 mb-2">
              {description}
            </p>
            <div className="flex items-center justify-center space-x-4 text-[#AA7B58]">
              <span className="flex items-center space-x-1">
                <div className="w-2 h-2 bg-red-500 rounded-full animate-pulse" />
                <span className="text-sm">LIVE TRAINING</span>
              </span>
              <span className="text-sm">Duration: {duration}</span>
            </div>
          </div>

          {/* Video Container */}
          <div className="relative bg-black rounded-xl overflow-hidden shadow-2xl border border-[#AA7B58]/20">
            <div className="aspect-video relative">
              <iframe
                ref={videoRef}
                src={`https://player.vimeo.com/video/${videoId}?title=0&byline=0&portrait=0`}
                className="w-full h-full"
                frameBorder="0"
                allow="autoplay; fullscreen; picture-in-picture"
                allowFullScreen
                onLoad={() => console.log('Video loaded')}
              />
              
              {/* Custom Video Overlay (if needed) */}
              {!hasStarted && (
                <div className="absolute inset-0 bg-gradient-to-br from-[#182228]/80 to-[#AA7B58]/20 flex items-center justify-center">
                  <button
                    onClick={handlePlay}
                    className="group w-24 h-24 bg-[#AA7B58] rounded-full flex items-center justify-center hover:scale-110 transition-transform duration-300 shadow-xl"
                  >
                    <Play className="w-10 h-10 text-[#182228] ml-1" fill="currentColor" />
                  </button>
                </div>
              )}
            </div>

            {/* Video Progress Bar */}
            <div className="absolute bottom-0 left-0 right-0 bg-gradient-to-t from-black/80 to-transparent p-4">
              <div className="flex items-center justify-between text-white text-sm mb-2">
                <span>{formatTime(currentTime)}</span>
                <span>{duration}</span>
              </div>
              <div className="w-full bg-white/20 rounded-full h-1">
                <div 
                  className="bg-[#AA7B58] h-1 rounded-full transition-all duration-300"
                  style={{ width: `${(currentTime / 600) * 100}%` }} // Assuming 10min video
                />
              </div>
            </div>
          </div>

          {/* Video Stats */}
          <div className="mt-6 grid grid-cols-2 md:grid-cols-4 gap-4">
            {[
              { label: 'Students Watching', value: '2,847', icon: '👥' },
              { label: 'Completion Rate', value: '94%', icon: '✅' },
              { label: 'Average Rating', value: '4.9/5', icon: '⭐' },
              { label: 'Revenue Generated', value: '₦2.8B+', icon: '💰' }
            ].map((stat, index) => (
              <div key={index} className="bg-[#AA7B58]/10 border border-[#AA7B58]/20 rounded-lg p-4 text-center">
                <div className="text-2xl mb-1">{stat.icon}</div>
                <div className="text-lg font-bold text-[#E8E9ED]">{stat.value}</div>
                <div className="text-xs text-[#E8E9ED]/70">{stat.label}</div>
              </div>
            ))}
          </div>

          {/* Floating CTA (appears after showCTAAfter seconds) */}
          {showCTA && (
            <div className="fixed bottom-6 left-1/2 transform -translate-x-1/2 z-50 animate-slide-up">
              <div className="bg-[#AA7B58] text-[#182228] px-8 py-4 rounded-full shadow-2xl border-4 border-white">
                <div className="flex items-center space-x-4">
                  <div>
                    <div className="font-bold text-lg">Ready to Start?</div>
                    <div className="text-sm opacity-90">Limited spots available</div>
                  </div>
                  <button className="bg-white text-[#AA7B58] px-6 py-2 rounded-full font-bold hover:scale-105 transition-transform">
                    Enroll Now
                  </button>
                </div>
              </div>
            </div>
          )}

          {/* Video Chapters/Timestamps */}
          <div className="mt-8 bg-[#182228]/50 border border-[#AA7B58]/20 rounded-lg p-6">
            <h3 className="text-xl font-bold text-[#E8E9ED] mb-4">What You'll Learn</h3>
            <div className="space-y-3">
              {[
                { time: '0:00', title: 'The Problem Most People Face', description: 'Why 95% of businesses fail in their first year' },
                { time: '3:45', title: 'The Hidden Opportunity', description: 'The ₦2.8B market everyone is missing' },
                { time: '8:20', title: 'The Simple Solution', description: 'My proven 3-step system revealed' },
                { time: '12:15', title: 'Real Results', description: 'Student success stories and case studies' },
                { time: '16:30', title: 'Your Next Steps', description: 'How to get started today' }
              ].map((chapter, index) => (
                <div key={index} className="flex items-start space-x-4 group cursor-pointer hover:bg-[#AA7B58]/5 rounded-lg p-3 transition-colors">
                  <div className="bg-[#AA7B58] text-[#182228] px-3 py-1 rounded-full text-sm font-bold min-w-fit">
                    {chapter.time}
                  </div>
                  <div className="flex-1">
                    <h4 className="text-[#E8E9ED] font-semibold group-hover:text-[#AA7B58] transition-colors">
                      {chapter.title}
                    </h4>
                    <p className="text-[#E8E9ED]/70 text-sm">
                      {chapter.description}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Video Testimonials */}
          <div className="mt-8 text-center">
            <div className="grid md:grid-cols-3 gap-6">
              {[
                { name: 'Adebayo O.', comment: 'This video changed my perspective completely!', time: '2 min ago' },
                { name: 'Fatima M.', comment: 'Finally someone who speaks the truth', time: '5 min ago' },
                { name: 'Chidi K.', comment: 'Already implementing what I learned', time: '8 min ago' }
              ].map((testimonial, index) => (
                <div key={index} className="bg-[#AA7B58]/10 border border-[#AA7B58]/20 rounded-lg p-4">
                  <div className="text-[#E8E9ED] text-sm mb-2">"{testimonial.comment}"</div>
                  <div className="flex items-center justify-between text-xs text-[#E8E9ED]/70">
                    <span>{testimonial.name}</span>
                    <span>{testimonial.time}</span>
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