'use client';

import { useState } from 'react';

type RequestType = 'access' | 'rectification' | 'erasure' | 'portability' | 'objection';

export default function DataSubjectRightsPage() {
  const [requestType, setRequestType] = useState<RequestType>('access');
  const [email, setEmail] = useState('');
  const [details, setDetails] = useState('');
  const [status, setStatus] = useState<'form' | 'loading' | 'success' | 'error'>('form');
  const [message, setMessage] = useState('');

  const requestTypes = {
    access: {
      title: 'Access My Data',
      description: 'Get a copy of all personal data we hold about you',
      icon: '📄',
      details: 'You will receive a comprehensive export of your personal data including email history, consent records, course progress, and affiliate information.',
    },
    rectification: {
      title: 'Correct My Data',
      description: 'Update or correct inaccurate personal information',
      icon: '✏️',
      details: 'Request corrections to your personal information such as name, email address, phone number, or other profile details.',
    },
    erasure: {
      title: 'Delete My Data',
      description: 'Request deletion of your personal data (Right to be Forgotten)',
      icon: '🗑️',
      details: 'Request complete deletion of your personal data. Note: We may retain minimal information for legal compliance.',
    },
    portability: {
      title: 'Export My Data',
      description: 'Receive your data in a machine-readable format',
      icon: '📦',
      details: 'Get your personal data in JSON format that can be easily imported into other services.',
    },
    objection: {
      title: 'Object to Processing',
      description: 'Object to certain types of data processing',
      icon: '🛑',
      details: 'Object to the processing of your personal data for marketing purposes or other specific uses.',
    },
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!email || !email.includes('@')) {
      setMessage('Please enter a valid email address.');
      return;
    }

    setStatus('loading');

    try {
      const response = await fetch('/api/data-subject-rights/submit', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          email,
          requestType,
          requestDetails: details || undefined,
        }),
      });

      const data = await response.json();

      if (response.ok) {
        setStatus('success');
        setMessage('Your request has been submitted successfully. Please check your email for verification instructions.');
      } else {
        setStatus('error');
        setMessage(data.error || 'An error occurred while submitting your request.');
      }
    } catch (error) {
      setStatus('error');
      setMessage('Network error. Please try again later.');
    }
  };

  const currentRequest = requestTypes[requestType];

  return (
    <div className="min-h-screen bg-gray-50 py-12">
      <div className="max-w-4xl mx-auto px-4">
        {/* Header */}
        <div className="text-center mb-12">
          <h1 className="text-3xl font-bold text-gray-900 mb-4">Your Data Rights</h1>
          <p className="text-lg text-gray-600 max-w-2xl mx-auto">
            Under GDPR, you have several rights regarding your personal data. 
            Use this portal to exercise your data protection rights with Internet Business School.
          </p>
        </div>

        <div className="grid lg:grid-cols-3 gap-8">
          {/* Request Types Sidebar */}
          <div className="lg:col-span-1">
            <div className="bg-white rounded-lg shadow-lg p-6 sticky top-6">
              <h2 className="text-xl font-semibold text-gray-900 mb-4">Data Rights</h2>
              <div className="space-y-2">
                {Object.entries(requestTypes).map(([key, type]) => (
                  <button
                    key={key}
                    onClick={() => setRequestType(key as RequestType)}
                    className={`w-full text-left p-3 rounded-lg transition-colors ${
                      requestType === key
                        ? 'bg-blue-100 border-2 border-blue-500 text-blue-900'
                        : 'bg-gray-50 hover:bg-gray-100 border-2 border-transparent text-gray-700'
                    }`}
                  >
                    <div className="flex items-center space-x-3">
                      <span className="text-xl">{type.icon}</span>
                      <div>
                        <div className="font-medium text-sm">{type.title}</div>
                        <div className="text-xs opacity-75">{type.description}</div>
                      </div>
                    </div>
                  </button>
                ))}
              </div>

              {/* Legal Information */}
              <div className="mt-6 pt-6 border-t border-gray-200">
                <h3 className="font-medium text-gray-900 text-sm mb-2">Legal Information</h3>
                <ul className="text-xs text-gray-600 space-y-1">
                  <li>✅ Processed under GDPR Article 12-22</li>
                  <li>⏱️ Response within 30 days</li>
                  <li>🔒 Identity verification required</li>
                  <li>📧 Email confirmation sent</li>
                </ul>
              </div>
            </div>
          </div>

          {/* Main Form */}
          <div className="lg:col-span-2">
            <div className="bg-white rounded-lg shadow-lg p-8">
              {status === 'form' && (
                <div>
                  {/* Current Request Info */}
                  <div className="mb-8">
                    <div className="flex items-center space-x-3 mb-4">
                      <span className="text-3xl">{currentRequest.icon}</span>
                      <div>
                        <h2 className="text-2xl font-bold text-gray-900">{currentRequest.title}</h2>
                        <p className="text-gray-600">{currentRequest.description}</p>
                      </div>
                    </div>
                    
                    <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
                      <p className="text-blue-800 text-sm">{currentRequest.details}</p>
                    </div>
                  </div>

                  {/* Form */}
                  <form onSubmit={handleSubmit} className="space-y-6">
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
                        className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                        placeholder="Enter the email address associated with your account"
                        required
                      />
                      <p className="text-xs text-gray-500 mt-1">
                        We'll send verification instructions to this email address.
                      </p>
                    </div>

                    {/* Additional Details */}
                    <div>
                      <label htmlFor="details" className="block text-sm font-medium text-gray-700 mb-2">
                        Additional Details (Optional)
                      </label>
                      <textarea
                        id="details"
                        value={details}
                        onChange={(e) => setDetails(e.target.value)}
                        rows={4}
                        className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                        placeholder={getDetailsPlaceholder(requestType)}
                      />
                      <p className="text-xs text-gray-500 mt-1">
                        Provide any additional information that might help us process your request.
                      </p>
                    </div>

                    {/* Processing Information */}
                    <div className="bg-gray-50 border border-gray-200 rounded-lg p-4">
                      <h3 className="font-medium text-gray-900 mb-3">Processing Information</h3>
                      <div className="grid sm:grid-cols-2 gap-4 text-sm">
                        <div>
                          <span className="font-medium text-gray-700">Response Time:</span>
                          <div className="text-gray-600">Within 30 days</div>
                        </div>
                        <div>
                          <span className="font-medium text-gray-700">Verification:</span>
                          <div className="text-gray-600">Email verification required</div>
                        </div>
                        <div>
                          <span className="font-medium text-gray-700">Legal Basis:</span>
                          <div className="text-gray-600">GDPR Articles 15-21</div>
                        </div>
                        <div>
                          <span className="font-medium text-gray-700">Fee:</span>
                          <div className="text-gray-600">Free of charge</div>
                        </div>
                      </div>
                    </div>

                    {/* Submit Button */}
                    <button
                      type="submit"
                      className="w-full bg-blue-600 text-white py-3 px-6 rounded-lg font-semibold hover:bg-blue-700 transition-colors"
                    >
                      Submit {currentRequest.title} Request
                    </button>

                    {/* Help Text */}
                    <div className="text-center">
                      <p className="text-sm text-gray-600">
                        Need help? Contact our privacy team at{' '}
                        <a href="mailto:kenny@ibs.ng" className="text-blue-600 hover:underline">
                          kenny@ibs.ng
                        </a>
                      </p>
                    </div>
                  </form>
                </div>
              )}

              {status === 'loading' && (
                <div className="text-center space-y-4">
                  <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto"></div>
                  <h2 className="text-xl font-semibold text-gray-900">Submitting Your Request...</h2>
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
                    <h2 className="text-2xl font-bold text-gray-900">✅ Request Submitted Successfully</h2>
                    <p className="text-gray-600 mt-2">{message}</p>
                  </div>

                  <div className="bg-green-50 border border-green-200 rounded-lg p-4 text-left">
                    <h3 className="font-semibold text-green-800 text-sm mb-2">What happens next?</h3>
                    <ul className="text-green-700 text-sm space-y-1">
                      <li>📧 Check your email for verification instructions</li>
                      <li>🔒 Click the verification link to confirm your identity</li>
                      <li>⚙️ We'll process your request within 30 days</li>
                      <li>📬 You'll receive updates via email throughout the process</li>
                    </ul>
                  </div>

                  <div className="space-y-3">
                    <button
                      onClick={() => {
                        setStatus('form');
                        setMessage('');
                        setEmail('');
                        setDetails('');
                      }}
                      className="w-full bg-gray-100 text-gray-700 py-3 px-4 rounded-lg font-semibold hover:bg-gray-200 transition-colors"
                    >
                      Submit Another Request
                    </button>
                    
                    <a
                      href="/"
                      className="w-full bg-blue-600 text-white py-3 px-4 rounded-lg font-semibold hover:bg-blue-700 transition-colors inline-block text-center"
                    >
                      🏠 Return to Homepage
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
                    <h2 className="text-xl font-bold text-gray-900">❌ Request Failed</h2>
                    <p className="text-gray-600 mt-2">{message}</p>
                  </div>

                  <div className="bg-red-50 border border-red-200 rounded-lg p-4">
                    <h3 className="font-semibold text-red-800 text-sm">Need assistance?</h3>
                    <p className="text-red-700 text-sm mt-1">
                      Please contact our privacy team directly at{' '}
                      <a href="mailto:kenny@ibs.ng" className="underline">kenny@ibs.ng</a>{' '}
                      and we'll manually process your request.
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
                      href="mailto:kenny@ibs.ng?subject=Data Subject Rights Request&body=Please help me with my data subject rights request. Type: " + requestType + " Email: " + email
                      className="w-full bg-blue-600 text-white py-3 px-4 rounded-lg font-semibold hover:bg-blue-700 transition-colors inline-block text-center"
                    >
                      📧 Email Privacy Team
                    </a>
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Legal Footer */}
        <div className="mt-12 bg-white rounded-lg shadow-lg p-8">
          <h2 className="text-xl font-semibold text-gray-900 mb-4">Your Rights Under GDPR</h2>
          <div className="grid md:grid-cols-2 gap-6 text-sm text-gray-700">
            <div>
              <h3 className="font-medium mb-2">Data Protection Rights:</h3>
              <ul className="space-y-1">
                <li>• Right to be informed about data collection</li>
                <li>• Right of access to your personal data</li>
                <li>• Right to rectification of inaccurate data</li>
                <li>• Right to erasure (right to be forgotten)</li>
                <li>• Right to restrict processing</li>
                <li>• Right to data portability</li>
                <li>• Right to object to processing</li>
              </ul>
            </div>
            <div>
              <h3 className="font-medium mb-2">Our Commitments:</h3>
              <ul className="space-y-1">
                <li>• Respond to requests within 30 days</li>
                <li>• Verify your identity before processing</li>
                <li>• Provide clear information about our processing</li>
                <li>• No charge for most requests</li>
                <li>• Regular review of data retention periods</li>
                <li>• Secure handling of your personal data</li>
                <li>• Transparent privacy practices</li>
              </ul>
            </div>
          </div>
          
          <div className="mt-6 pt-6 border-t border-gray-200 text-center">
            <p className="text-xs text-gray-500">
              Internet Business School is committed to protecting your privacy and complying with GDPR. 
              For more information, see our{' '}
              <a href="/privacy-policy" className="text-blue-600 hover:underline">Privacy Policy</a>.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}

function getDetailsPlaceholder(requestType: RequestType): string {
  switch (requestType) {
    case 'access':
      return 'Specify any particular data you\'re interested in (e.g., email history, course progress, affiliate data)...';
    case 'rectification':
      return 'Describe what information needs to be corrected and what the correct information should be...';
    case 'erasure':
      return 'Explain why you want your data deleted (optional, but helps us process your request)...';
    case 'portability':
      return 'Specify the format you prefer or any particular data you need for portability...';
    case 'objection':
      return 'Explain what type of processing you object to and your reasons for objecting...';
    default:
      return 'Provide any additional details about your request...';
  }
}