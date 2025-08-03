'use client';

import { useEffect, useState } from 'react';
import { useSearchParams } from 'next/navigation';
import { Suspense } from 'react';

function ConfirmConsentContent() {
  const searchParams = useSearchParams();
  const [status, setStatus] = useState<'loading' | 'success' | 'error' | 'expired'>('loading');
  const [message, setMessage] = useState('');
  const [email, setEmail] = useState('');

  useEffect(() => {
    const token = searchParams.get('token');
    
    if (!token) {
      setStatus('error');
      setMessage('Invalid confirmation link. No token provided.');
      return;
    }

    confirmConsent(token);
  }, [searchParams]);

  const confirmConsent = async (token: string) => {
    try {
      const response = await fetch('/api/email/confirm-consent', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ token }),
      });

      const data = await response.json();

      if (response.ok) {
        setStatus('success');
        setEmail(data.email);
        setMessage('Your subscription has been confirmed successfully!');
      } else if (response.status === 410) {
        setStatus('expired');
        setMessage('This confirmation link has expired. Please subscribe again.');
      } else {
        setStatus('error');
        setMessage(data.error || 'An error occurred while confirming your subscription.');
      }
    } catch (error) {
      setStatus('error');
      setMessage('Network error. Please try again later.');
    }
  };

  const resendConfirmation = async () => {
    if (!email) return;
    
    try {
      const response = await fetch('/api/email/resend-confirmation', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ email }),
      });

      if (response.ok) {
        setMessage('A new confirmation email has been sent to your inbox.');
      } else {
        setMessage('Failed to resend confirmation email. Please try again.');
      }
    } catch (error) {
      setMessage('Network error. Please try again later.');
    }
  };

  return (
    <div className="min-h-screen bg-gray-50 flex items-center justify-center px-4">
      <div className="max-w-md w-full bg-white rounded-lg shadow-lg p-8">
        <div className="text-center">
          {/* Logo/Brand */}
          <div className="mb-8">
            <h1 className="text-2xl font-bold text-gray-900">Internet Business School</h1>
            <p className="text-gray-600 text-sm mt-2">Master the Internet. Build Your Empire.</p>
          </div>

          {/* Loading State */}
          {status === 'loading' && (
            <div className="space-y-4">
              <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto"></div>
              <h2 className="text-xl font-semibold text-gray-900">Confirming Your Subscription...</h2>
              <p className="text-gray-600">Please wait while we confirm your email address.</p>
            </div>
          )}

          {/* Success State */}
          {status === 'success' && (
            <div className="space-y-6">
              <div className="text-green-600">
                <svg className="mx-auto h-16 w-16" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
                </svg>
              </div>
              
              <div>
                <h2 className="text-2xl font-bold text-gray-900">🎉 Welcome to the Family!</h2>
                <p className="text-gray-600 mt-2">{message}</p>
                {email && (
                  <p className="text-sm text-gray-500 mt-2">
                    Confirmation completed for: <strong>{email}</strong>
                  </p>
                )}
              </div>

              <div className="space-y-4">
                <div className="bg-green-50 border border-green-200 rounded-lg p-4">
                  <h3 className="font-semibold text-green-800 text-sm">What's Next?</h3>
                  <ul className="text-green-700 text-sm mt-2 space-y-1">
                    <li>✅ You'll receive our welcome email shortly</li>
                    <li>✅ Get exclusive business training content</li>
                    <li>✅ Weekly tips for building online income</li>
                    <li>✅ First access to new courses</li>
                  </ul>
                </div>

                <div className="space-y-3">
                  <a
                    href="/member/dashboard"
                    className="w-full bg-blue-600 text-white py-3 px-4 rounded-lg font-semibold hover:bg-blue-700 transition-colors inline-block text-center"
                  >
                    🚀 Go to Your Dashboard
                  </a>
                  
                  <a
                    href="/courses"
                    className="w-full bg-gray-100 text-gray-700 py-3 px-4 rounded-lg font-semibold hover:bg-gray-200 transition-colors inline-block text-center"
                  >
                    📚 Browse Courses
                  </a>
                </div>
              </div>
            </div>
          )}

          {/* Expired State */}
          {status === 'expired' && (
            <div className="space-y-6">
              <div className="text-orange-600">
                <svg className="mx-auto h-16 w-16" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
                </svg>
              </div>
              
              <div>
                <h2 className="text-xl font-bold text-gray-900">⏰ Link Expired</h2>
                <p className="text-gray-600 mt-2">{message}</p>
              </div>

              <div className="bg-orange-50 border border-orange-200 rounded-lg p-4">
                <h3 className="font-semibold text-orange-800 text-sm">Why did this happen?</h3>
                <p className="text-orange-700 text-sm mt-1">
                  For security reasons, confirmation links expire after 24 hours. This protects your email from unauthorized subscriptions.
                </p>
              </div>

              <a
                href="/"
                className="w-full bg-blue-600 text-white py-3 px-4 rounded-lg font-semibold hover:bg-blue-700 transition-colors inline-block text-center"
              >
                🔄 Subscribe Again
              </a>
            </div>
          )}

          {/* Error State */}
          {status === 'error' && (
            <div className="space-y-6">
              <div className="text-red-600">
                <svg className="mx-auto h-16 w-16" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                </svg>
              </div>
              
              <div>
                <h2 className="text-xl font-bold text-gray-900">❌ Confirmation Failed</h2>
                <p className="text-gray-600 mt-2">{message}</p>
              </div>

              <div className="bg-red-50 border border-red-200 rounded-lg p-4">
                <h3 className="font-semibold text-red-800 text-sm">Need Help?</h3>
                <p className="text-red-700 text-sm mt-1">
                  If you continue having issues, please contact our support team at kenny@ibs.ng
                </p>
              </div>

              <div className="space-y-3">
                <button
                  onClick={() => window.location.reload()}
                  className="w-full bg-gray-100 text-gray-700 py-3 px-4 rounded-lg font-semibold hover:bg-gray-200 transition-colors"
                >
                  🔄 Try Again
                </button>
                
                <a
                  href="/"
                  className="w-full bg-blue-600 text-white py-3 px-4 rounded-lg font-semibold hover:bg-blue-700 transition-colors inline-block text-center"
                >
                  🏠 Go to Homepage
                </a>
              </div>
            </div>
          )}

          {/* Footer */}
          <div className="mt-8 pt-6 border-t border-gray-200">
            <p className="text-xs text-gray-500">
              This confirmation process ensures GDPR compliance and protects your privacy.
            </p>
            <div className="flex justify-center space-x-4 mt-2">
              <a href="/privacy-policy" className="text-xs text-blue-600 hover:underline">
                Privacy Policy
              </a>
              <a href="/terms" className="text-xs text-blue-600 hover:underline">
                Terms of Service
              </a>
              <a href="mailto:kenny@ibs.ng" className="text-xs text-blue-600 hover:underline">
                Support
              </a>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

export default function ConfirmConsentPage() {
  return (
    <Suspense fallback={
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
      </div>
    }>
      <ConfirmConsentContent />
    </Suspense>
  );
}