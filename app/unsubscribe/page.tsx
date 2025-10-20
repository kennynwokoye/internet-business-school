'use client';

import { useState, useEffect, Suspense } from 'react';
import { useSearchParams } from 'next/navigation';

function UnsubscribeContent() {
  const searchParams = useSearchParams();
  const [email, setEmail] = useState('');
  const [reason, setReason] = useState('');
  const [type, setType] = useState<'all' | 'marketing'>('marketing');
  const [status, setStatus] = useState<'form' | 'loading' | 'success' | 'error'>('form');
  const [message, setMessage] = useState('');

  useEffect(() => {
    const emailParam = searchParams.get('email');
    const typeParam = searchParams.get('type') as 'all' | 'marketing';
    
    if (emailParam) {
      setEmail(decodeURIComponent(emailParam));
    }
    if (typeParam && ['all', 'marketing'].includes(typeParam)) {
      setType(typeParam);
    }
  }, [searchParams]);

  const handleUnsubscribe = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!email || !email.includes('@')) {
      setMessage('Please enter a valid email address.');
      return;
    }

    setStatus('loading');

    try {
      const response = await fetch('/api/email/unsubscribe', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          email,
          reason: reason || 'User request',
          type,
        }),
      });

      const data = await response.json();

      if (response.ok) {
        setStatus('success');
        setMessage(data.message || 'You have been successfully unsubscribed.');
      } else {
        setStatus('error');
        setMessage(data.error || 'An error occurred while processing your request.');
      }
    } catch (error) {
      setStatus('error');
      setMessage('Network error. Please try again later.');
    }
  };

  const getTypeDescription = () => {
    if (type === 'all') {
      return {
        title: 'Unsubscribe from All Emails',
        description: 'You will stop receiving ALL emails from Internet Business School, including marketing, newsletters, and course updates.',
        warning: 'Note: You may still receive transactional emails related to existing purchases or account activities.'
      };
    } else {
      return {
        title: 'Unsubscribe from Marketing Emails',
        description: 'You will stop receiving marketing and promotional emails, but will continue to receive important transactional emails.',
        warning: 'You will still receive: receipts, course access notifications, and important account updates.'
      };
    }
  };

  const typeInfo = getTypeDescription();

  return (
    <div className="min-h-screen bg-gray-50 flex items-center justify-center px-4">
      <div className="max-w-lg w-full bg-white rounded-lg shadow-lg p-8">
        <div className="text-center mb-8">
          <h1 className="text-2xl font-bold text-gray-900">Internet Business School</h1>
          <p className="text-gray-600 text-sm mt-2">Email Subscription Management</p>
        </div>

        {status === 'form' && (
          <div>
            <div className="mb-6">
              <h2 className="text-xl font-semibold text-gray-900 mb-2">{typeInfo.title}</h2>
              <p className="text-gray-600 text-sm">{typeInfo.description}</p>
              <p className="text-orange-600 text-xs mt-2">{typeInfo.warning}</p>
            </div>

            <form onSubmit={handleUnsubscribe} className="space-y-6">
              {/* Email Input */}
              <div>
                <label htmlFor="email" className="block text-sm font-medium text-gray-700 mb-2">
                  Email Address *
                </label>
                <input
                  type="email"
                  id="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  placeholder="Enter your email address"
                  required
                />
              </div>

              {/* Unsubscribe Type */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-3">
                  What would you like to unsubscribe from? *
                </label>
                <div className="space-y-3">
                  <label className="flex items-start">
                    <input
                      type="radio"
                      name="type"
                      value="marketing"
                      checked={type === 'marketing'}
                      onChange={(e) => setType(e.target.value as 'marketing')}
                      className="mt-1 mr-3"
                    />
                    <div>
                      <div className="font-medium text-gray-900">Marketing emails only</div>
                      <div className="text-sm text-gray-600">
                        Stop promotional emails but keep receiving important account notifications
                      </div>
                    </div>
                  </label>
                  
                  <label className="flex items-start">
                    <input
                      type="radio"
                      name="type"
                      value="all"
                      checked={type === 'all'}
                      onChange={(e) => setType(e.target.value as 'all')}
                      className="mt-1 mr-3"
                    />
                    <div>
                      <div className="font-medium text-gray-900">All emails</div>
                      <div className="text-sm text-gray-600">
                        Stop receiving all non-transactional emails from us
                      </div>
                    </div>
                  </label>
                </div>
              </div>

              {/* Reason (Optional) */}
              <div>
                <label htmlFor="reason" className="block text-sm font-medium text-gray-700 mb-2">
                  Reason for unsubscribing (optional)
                </label>
                <select
                  id="reason"
                  value={reason}
                  onChange={(e) => setReason(e.target.value)}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                >
                  <option value="">Select a reason...</option>
                  <option value="Too many emails">Too many emails</option>
                  <option value="Not relevant content">Content not relevant</option>
                  <option value="Never signed up">I never signed up for this</option>
                  <option value="Temporary break">Taking a temporary break</option>
                  <option value="Privacy concerns">Privacy concerns</option>
                  <option value="Other">Other</option>
                </select>
              </div>

              {/* Compliance Notice */}
              <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
                <h4 className="font-medium text-blue-800 text-sm mb-2">Your Privacy Rights</h4>
                <ul className="text-blue-700 text-xs space-y-1">
                  <li>✅ We will process your request immediately (CAN-SPAM compliance)</li>
                  <li>✅ You will receive a confirmation email within minutes</li>
                  <li>✅ You can resubscribe at any time</li>
                  <li>✅ Your data rights are protected under GDPR</li>
                </ul>
              </div>

              {/* Submit Button */}
              <button
                type="submit"
                className="w-full bg-red-600 text-white py-3 px-4 rounded-lg font-semibold hover:bg-red-700 transition-colors"
              >
                Unsubscribe Now
              </button>

              {/* Alternative Actions */}
              <div className="text-center space-y-2">
                <p className="text-sm text-gray-600">
                  Changed your mind?{' '}
                  <a href="/" className="text-blue-600 hover:underline">
                    Go back to homepage
                  </a>
                </p>
                <p className="text-xs text-gray-500">
                  Need help?{' '}
                  <a href="mailto:kenny@ibs.ng" className="text-blue-600 hover:underline">
                    Contact support
                  </a>
                </p>
              </div>
            </form>
          </div>
        )}

        {status === 'loading' && (
          <div className="text-center space-y-4">
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto"></div>
            <h2 className="text-xl font-semibold text-gray-900">Processing Your Request...</h2>
            <p className="text-gray-600">This may take a few moments.</p>
          </div>
        )}

        {status === 'success' && (
          <div className="text-center space-y-6">
            <div className="text-green-600">
              <svg className="mx-auto h-16 w-16" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
              </svg>
            </div>
            
            <div>
              <h2 className="text-2xl font-bold text-gray-900">✅ Unsubscribe Successful</h2>
              <p className="text-gray-600 mt-2">{message}</p>
              <p className="text-sm text-gray-500 mt-2">
                A confirmation email has been sent to: <strong>{email}</strong>
              </p>
            </div>

            <div className="bg-green-50 border border-green-200 rounded-lg p-4">
              <h3 className="font-semibold text-green-800 text-sm mb-2">What happens next?</h3>
              <ul className="text-green-700 text-sm space-y-1">
                <li>✅ Your request has been processed immediately</li>
                <li>✅ You'll receive a confirmation email shortly</li>
                <li>✅ Changes are effective across all our systems</li>
                <li>✅ You can resubscribe anytime if you change your mind</li>
              </ul>
            </div>

            <div className="space-y-3">
              <a
                href="/"
                className="w-full bg-gray-100 text-gray-700 py-3 px-4 rounded-lg font-semibold hover:bg-gray-200 transition-colors inline-block text-center"
              >
                🏠 Return to Homepage
              </a>
              
              <a
                href="/subscribe"
                className="w-full bg-blue-600 text-white py-3 px-4 rounded-lg font-semibold hover:bg-blue-700 transition-colors inline-block text-center"
              >
                🔄 Resubscribe to Updates
              </a>
            </div>
          </div>
        )}

        {status === 'error' && (
          <div className="text-center space-y-6">
            <div className="text-red-600">
              <svg className="mx-auto h-16 w-16" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
              </svg>
            </div>
            
            <div>
              <h2 className="text-xl font-bold text-gray-900">❌ Unsubscribe Failed</h2>
              <p className="text-gray-600 mt-2">{message}</p>
            </div>

            <div className="bg-red-50 border border-red-200 rounded-lg p-4">
              <h3 className="font-semibold text-red-800 text-sm">Need assistance?</h3>
              <p className="text-red-700 text-sm mt-1">
                Please contact our support team at{' '}
                <a href="mailto:kenny@ibs.ng" className="underline">kenny@ibs.ng</a>{' '}
                and we'll manually process your unsubscribe request.
              </p>
            </div>

            <div className="space-y-3">
              <button
                onClick={() => setStatus('form')}
                className="w-full bg-gray-100 text-gray-700 py-3 px-4 rounded-lg font-semibold hover:bg-gray-200 transition-colors"
              >
                🔄 Try Again
              </button>
              
              <a
                href={`mailto:kenny@ibs.ng?subject=Unsubscribe Request&body=Please unsubscribe me from your email list. Email: ${email}`}
                className="w-full bg-blue-600 text-white py-3 px-4 rounded-lg font-semibold hover:bg-blue-700 transition-colors inline-block text-center"
              >
                📧 Email Support Directly
              </a>
            </div>
          </div>
        )}

        {/* Footer */}
        <div className="mt-8 pt-6 border-t border-gray-200 text-center">
          <p className="text-xs text-gray-500">
            This unsubscribe process complies with CAN-SPAM Act and GDPR requirements.
          </p>
          <div className="flex justify-center space-x-4 mt-2">
            <a href="/privacy-policy" className="text-xs text-blue-600 hover:underline">
              Privacy Policy
            </a>
            <a href="/data-subject-rights" className="text-xs text-blue-600 hover:underline">
              Your Data Rights
            </a>
            <a href="mailto:kenny@ibs.ng" className="text-xs text-blue-600 hover:underline">
              Support
            </a>
          </div>
        </div>
      </div>
    </div>
  );
}

export default function UnsubscribePage() {
  return (
    <Suspense fallback={
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
      </div>
    }>
      <UnsubscribeContent />
    </Suspense>
  );
}