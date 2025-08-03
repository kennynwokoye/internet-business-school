'use client';

import { useState, useEffect } from 'react';
import { Clock, Zap, AlertTriangle } from 'lucide-react';

interface CountdownTimerProps {
  targetDate: Date;
  title?: string;
  subtitle?: string;
  urgencyMessage?: string;
  showMilliseconds?: boolean;
  onExpired?: () => void;
  variant?: 'default' | 'urgent' | 'minimal';
  position?: 'inline' | 'sticky' | 'floating';
}

interface TimeLeft {
  days: number;
  hours: number;
  minutes: number;
  seconds: number;
  milliseconds: number;
}

export default function CountdownTimer({
  targetDate,
  title = "Limited Time Offer Expires In:",
  subtitle = "Don't miss out on this exclusive opportunity",
  urgencyMessage = "Offer expires soon!",
  showMilliseconds = false,
  onExpired,
  variant = 'default',
  position = 'inline'
}: CountdownTimerProps) {
  const [timeLeft, setTimeLeft] = useState<TimeLeft>({
    days: 0,
    hours: 0,
    minutes: 0,
    seconds: 0,
    milliseconds: 0
  });
  const [isExpired, setIsExpired] = useState(false);
  const [isUrgent, setIsUrgent] = useState(false);

  useEffect(() => {
    const timer = setInterval(() => {
      const now = new Date().getTime();
      const distance = targetDate.getTime() - now;

      if (distance < 0) {
        setIsExpired(true);
        if (onExpired) onExpired();
        clearInterval(timer);
        return;
      }

      // Set urgent when less than 1 hour remains
      setIsUrgent(distance < 3600000);

      const days = Math.floor(distance / (1000 * 60 * 60 * 24));
      const hours = Math.floor((distance % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60));
      const minutes = Math.floor((distance % (1000 * 60 * 60)) / (1000 * 60));
      const seconds = Math.floor((distance % (1000 * 60)) / 1000);
      const milliseconds = Math.floor((distance % 1000) / 10);

      setTimeLeft({ days, hours, minutes, seconds, milliseconds });
    }, showMilliseconds ? 10 : 1000);

    return () => clearInterval(timer);
  }, [targetDate, onExpired, showMilliseconds]);

  const formatNumber = (num: number) => {
    return num.toString().padStart(2, '0');
  };

  const getVariantStyles = () => {
    switch (variant) {
      case 'urgent':
        return {
          container: 'bg-gradient-to-r from-red-600 to-red-500 border-red-400',
          text: 'text-white',
          timer: 'bg-white/20 border-white/30',
          timerText: 'text-white'
        };
      case 'minimal':
        return {
          container: 'bg-[#182228]/50 border-[#AA7B58]/20',
          text: 'text-[#E8E9ED]',
          timer: 'bg-[#AA7B58]/10 border-[#AA7B58]/30',
          timerText: 'text-[#AA7B58]'
        };
      default:
        return {
          container: 'bg-gradient-to-br from-[#AA7B58]/20 to-[#182228]/50 border-[#AA7B58]/30',
          text: 'text-[#E8E9ED]',
          timer: 'bg-[#182228]/50 border-[#AA7B58]/30',
          timerText: 'text-[#E8E9ED]'
        };
    }
  };

  const getPositionStyles = () => {
    switch (position) {
      case 'sticky':
        return 'sticky top-0 z-50';
      case 'floating':
        return 'fixed bottom-6 left-1/2 transform -translate-x-1/2 z-50 max-w-md mx-auto';
      default:
        return '';
    }
  };

  const styles = getVariantStyles();

  if (isExpired) {
    return (
      <div className={`${styles.container} ${getPositionStyles()} border rounded-xl p-6 text-center`}>
        <div className="flex items-center justify-center space-x-2 mb-2">
          <AlertTriangle className="w-6 h-6 text-red-400" />
          <span className="text-xl font-bold text-red-400">Offer Expired</span>
        </div>
        <p className={`${styles.text} opacity-80`}>
          This exclusive offer has ended. Contact us for current pricing.
        </p>
      </div>
    );
  }

  return (
    <div className={`${styles.container} ${getPositionStyles()} border rounded-xl p-6 ${
      isUrgent && variant !== 'minimal' ? 'animate-pulse' : ''
    }`}>
      
      {/* Header */}
      <div className="text-center mb-6">
        <div className="flex items-center justify-center space-x-2 mb-2">
          {isUrgent ? (
            <Zap className="w-6 h-6 text-yellow-400 animate-bounce" />
          ) : (
            <Clock className="w-6 h-6 text-[#AA7B58]" />
          )}
          <h3 className={`text-xl md:text-2xl font-bold ${styles.text}`}>
            {title}
          </h3>
        </div>
        {subtitle && (
          <p className={`${styles.text} opacity-80`}>
            {subtitle}
          </p>
        )}
      </div>

      {/* Timer Display */}
      <div className="grid grid-cols-4 gap-2 md:gap-4 mb-6">
        {[
          { value: timeLeft.days, label: 'Days' },
          { value: timeLeft.hours, label: 'Hours' },
          { value: timeLeft.minutes, label: 'Minutes' },
          { value: timeLeft.seconds, label: 'Seconds' }
        ].map((unit, index) => (
          <div key={index} className={`${styles.timer} border rounded-lg p-3 md:p-4 text-center`}>
            <div className={`text-2xl md:text-3xl lg:text-4xl font-bold ${styles.timerText} tabular-nums`}>
              {formatNumber(unit.value)}
            </div>
            <div className={`text-xs md:text-sm ${styles.timerText} opacity-80 font-semibold`}>
              {unit.label}
            </div>
          </div>
        ))}
      </div>

      {/* Milliseconds (if enabled) */}
      {showMilliseconds && (
        <div className="text-center mb-4">
          <div className={`${styles.timer} border rounded-lg p-2 inline-block`}>
            <span className={`text-lg font-bold ${styles.timerText} tabular-nums`}>
              {formatNumber(timeLeft.milliseconds)}
            </span>
            <span className={`text-xs ${styles.timerText} opacity-80 ml-1`}>
              ms
            </span>
          </div>
        </div>
      )}

      {/* Urgency Message */}
      {isUrgent && (
        <div className="text-center mb-4">
          <div className="bg-yellow-500/20 border border-yellow-500/30 rounded-lg p-3">
            <div className="flex items-center justify-center space-x-2 text-yellow-400">
              <Zap className="w-5 h-5 animate-bounce" />
              <span className="font-bold">{urgencyMessage}</span>
            </div>
          </div>
        </div>
      )}

      {/* Action Section */}
      <div className="text-center space-y-3">
        <p className={`${styles.text} opacity-80 text-sm`}>
          {isUrgent ? 'Last chance to secure your spot!' : 'Limited spots available'}
        </p>
        
        <button className={`w-full font-bold py-3 px-6 rounded-lg transition-all duration-300 transform hover:scale-105 ${
          isUrgent 
            ? 'bg-yellow-500 hover:bg-yellow-400 text-black animate-pulse'
            : 'bg-[#AA7B58] hover:bg-[#AA7B58]/90 text-[#182228]'
        }`}>
          {isUrgent ? 'Claim Your Spot Now!' : 'Get Instant Access'}
        </button>
      </div>

      {/* Progress Bar */}
      <div className="mt-4">
        <div className="flex justify-between text-xs mb-1">
          <span className={`${styles.text} opacity-60`}>Offer Started</span>
          <span className={`${styles.text} opacity-60`}>Offer Ends</span>
        </div>
        <div className="w-full bg-white/20 rounded-full h-2">
          <div 
            className={`h-2 rounded-full transition-all duration-300 ${
              isUrgent ? 'bg-yellow-400' : 'bg-[#AA7B58]'
            }`}
            style={{ 
              width: `${Math.max(0, Math.min(100, 
                ((new Date().getTime() - (targetDate.getTime() - 24 * 60 * 60 * 1000)) / 
                (24 * 60 * 60 * 1000)) * 100
              ))}%` 
            }}
          />
        </div>
      </div>

      {/* Small Print */}
      <div className="text-center mt-4">
        <p className={`${styles.text} opacity-60 text-xs`}>
          This offer cannot be combined with other promotions
        </p>
      </div>
    </div>
  );
}