'use client';

import React from 'react';
import { EmailTemplateData, EMAIL_STYLES } from '@/lib/brevo';

interface EmailTemplateProps {
  title: string;
  children: React.ReactNode;
  data?: EmailTemplateData;
  preview?: boolean;
}

export default function EmailTemplate({ 
  title, 
  children, 
  data = {}, 
  preview = false 
}: EmailTemplateProps) {
  const defaultData: EmailTemplateData = {
    firstName: 'John',
    lastName: 'Doe',
    email: 'john.doe@example.com',
    courseName: 'Sample Course',
    courseId: 'sample-course',
    cartValue: 25000,
    affiliateCode: 'SAMPLE123',
    commissionRate: 30,
    loginUrl: 'https://ibs.ng/login',
    dashboardUrl: 'https://ibs.ng/member/dashboard',
    unsubscribeUrl: 'https://ibs.ng/unsubscribe',
    supportEmail: 'kenny@ibs.ng',
    brandColor: EMAIL_STYLES.secondaryColor,
    logoUrl: 'https://ibs.ng/logo.png',
    ...data,
  };

  if (preview) {
    return (
      <div className="max-w-4xl mx-auto p-6 bg-gray-50 min-h-screen">
        <div className="bg-white rounded-lg shadow-lg overflow-hidden">
          <div className="bg-gray-800 text-white p-4">
            <h2 className="text-xl font-bold">Email Preview: {title}</h2>
            <p className="text-gray-300 text-sm">This is how the email will appear to recipients</p>
          </div>
          
          <div className="p-6">
            <EmailTemplateContent data={defaultData}>
              {children}
            </EmailTemplateContent>
          </div>
          
          <div className="bg-gray-100 p-4 border-t">
            <h3 className="font-semibold mb-2">Template Data Preview:</h3>
            <div className="grid grid-cols-2 gap-4 text-sm">
              {Object.entries(defaultData).map(([key, value]) => (
                <div key={key} className="flex">
                  <span className="font-medium text-gray-600 w-32">{key}:</span>
                  <span className="text-gray-800">{String(value)}</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <EmailTemplateContent data={defaultData}>
      {children}
    </EmailTemplateContent>
  );
}

function EmailTemplateContent({ 
  children, 
  data 
}: { 
  children: React.ReactNode; 
  data: EmailTemplateData 
}) {
  return (
    <div 
      style={{
        fontFamily: EMAIL_STYLES.fontFamily,
        lineHeight: '1.6',
        color: EMAIL_STYLES.primaryColor,
        backgroundColor: '#f4f4f4',
        margin: 0,
        padding: 0,
      }}
    >
      <div 
        style={{
          maxWidth: '600px',
          margin: '0 auto',
          backgroundColor: 'white',
          padding: '20px',
        }}
      >
        {/* Header */}
        <div 
          style={{
            backgroundColor: EMAIL_STYLES.primaryColor,
            color: 'white',
            padding: '20px',
            textAlign: 'center',
          }}
        >
          <h1 
            style={{
              fontFamily: EMAIL_STYLES.headerFont,
              margin: 0,
              fontSize: '24px',
              fontWeight: 'bold',
            }}
          >
            Internet Business School
          </h1>
          <p style={{ margin: '5px 0 0 0', fontSize: '14px' }}>
            Master the Internet. Build Your Empire.
          </p>
        </div>

        {/* Content */}
        <div style={{ padding: '30px 20px' }}>
          {typeof children === 'string' 
            ? <div dangerouslySetInnerHTML={{ __html: personalizeContent(children, data) }} />
            : children
          }
        </div>

        {/* Footer */}
        <div 
          style={{
            backgroundColor: EMAIL_STYLES.backgroundColor,
            padding: '20px',
            textAlign: 'center',
            fontSize: '12px',
            color: '#666',
          }}
        >
          <p style={{ margin: '0 0 10px 0' }}>
            © 2025 Internet Business School by Kenny Nwokoye
          </p>
          
          {/* CAN-SPAM Act Compliance: Physical Address Required */}
          <p style={{ margin: '0 0 15px 0', fontSize: '11px' }}>
            <strong>Physical Address:</strong><br />
            Internet Business School<br />
            Suite 15, Victoria Island Business Complex<br />
            Akin Adesola Street, Victoria Island<br />
            Lagos 101241, Nigeria
          </p>
          
          <p style={{ margin: '0 0 15px 0' }}>
            You received this email because you're part of our learning community and have provided explicit consent to receive marketing communications.
          </p>
          
          {/* CAN-SPAM Act Compliance: Clear Unsubscribe */}
          <p style={{ margin: '0 0 15px 0' }}>
            <a 
              href={data.unsubscribeUrl} 
              style={{ color: '#666', textDecoration: 'underline' }}
            >
              📧 Unsubscribe from all emails
            </a>
            {' | '}
            <a 
              href={`${data.unsubscribeUrl}?type=marketing`}
              style={{ color: '#666', textDecoration: 'underline' }}
            >
              🎯 Unsubscribe from marketing only
            </a>
            {' | '}
            <a 
              href={`mailto:${data.supportEmail}`} 
              style={{ color: '#666', textDecoration: 'underline' }}
            >
              📞 Contact Support
            </a>
          </p>
          
          {/* GDPR Compliance Information */}
          <div 
            style={{
              marginTop: '15px',
              paddingTop: '15px',
              borderTop: '1px solid #ddd',
              fontSize: '11px',
              color: '#999',
            }}
          >
            <p style={{ margin: '0 0 8px 0' }}>
              <strong>Privacy & Data Protection:</strong>
            </p>
            <p style={{ margin: '0 0 8px 0' }}>
              We process your data in accordance with GDPR and Nigerian Data Protection laws. 
              You have the right to access, rectify, or delete your personal data at any time.
            </p>
            <p style={{ margin: '0 0 8px 0' }}>
              <a href={`${data.dashboardUrl?.replace('/member/dashboard', '')}/privacy-policy`} style={{ color: '#999', textDecoration: 'underline' }}>
                Privacy Policy
              </a>
              {' | '}
              <a href={`${data.dashboardUrl?.replace('/member/dashboard', '')}/data-subject-rights`} style={{ color: '#999', textDecoration: 'underline' }}>
                Your Data Rights
              </a>
              {' | '}
              <a href={`${data.dashboardUrl?.replace('/member/dashboard', '')}/cookie-policy`} style={{ color: '#999', textDecoration: 'underline' }}>
                Cookie Policy
              </a>
            </p>
            <p style={{ margin: 0, fontSize: '10px' }}>
              Legal Basis: {data.legalBasis || 'Legitimate Interest'} | Consent Date: {data.consentDate || 'N/A'}
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}

// Utility function to personalize content
function personalizeContent(content: string, data: EmailTemplateData): string {
  let personalized = content;
  
  Object.entries(data).forEach(([key, value]) => {
    const placeholder = `{{params.${key}}}`;
    personalized = personalized.replace(new RegExp(placeholder, 'g'), String(value || ''));
  });
  
  return personalized;
}

// Reusable email components
export function EmailButton({ 
  href, 
  children, 
  style = {} 
}: { 
  href: string; 
  children: React.ReactNode; 
  style?: React.CSSProperties;
}) {
  return (
    <div style={{ textAlign: 'center', margin: '20px 0' }}>
      <a
        href={href}
        style={{
          display: 'inline-block',
          backgroundColor: EMAIL_STYLES.secondaryColor,
          color: 'white',
          padding: '12px 30px',
          textDecoration: 'none',
          borderRadius: '5px',
          fontWeight: 'bold',
          ...style,
        }}
      >
        {children}
      </a>
    </div>
  );
}

export function EmailHighlight({ 
  children, 
  type = 'info' 
}: { 
  children: React.ReactNode; 
  type?: 'info' | 'success' | 'warning' | 'error';
}) {
  const colors = {
    info: { bg: '#e8f4fd', border: '#007bff' },
    success: { bg: '#d4edda', border: '#28a745' },
    warning: { bg: '#fff3cd', border: '#ffc107' },
    error: { bg: '#f8d7da', border: '#dc3545' },
  };

  return (
    <div
      style={{
        backgroundColor: colors[type].bg,
        padding: '20px',
        margin: '20px 0',
        borderRadius: '8px',
        borderLeft: `4px solid ${colors[type].border}`,
      }}
    >
      {children}
    </div>
  );
}

export function EmailTestimonial({ 
  quote, 
  author, 
  location 
}: { 
  quote: string; 
  author: string; 
  location?: string;
}) {
  return (
    <div
      style={{
        backgroundColor: '#e8f5e8',
        padding: '20px',
        margin: '20px 0',
        borderRadius: '8px',
        borderLeft: '4px solid #28a745',
        fontStyle: 'italic',
      }}
    >
      <p style={{ margin: '0 0 10px 0' }}>"{quote}"</p>
      <p style={{ margin: 0, fontWeight: 'bold', fontStyle: 'normal' }}>
        - {author}{location && `, ${location}`}
      </p>
    </div>
  );
}

export function EmailList({ 
  items, 
  type = 'unordered' 
}: { 
  items: string[]; 
  type?: 'ordered' | 'unordered' | 'checklist';
}) {
  const ListComponent = type === 'ordered' ? 'ol' : 'ul';
  const getIcon = (index: number) => {
    if (type === 'checklist') return '✅';
    if (type === 'ordered') return `${index + 1}.`;
    return '•';
  };

  return (
    <ListComponent style={{ paddingLeft: '20px', margin: '15px 0' }}>
      {items.map((item, index) => (
        <li key={index} style={{ margin: '8px 0' }}>
          {type === 'checklist' ? (
            <>
              <span style={{ marginRight: '8px' }}>✅</span>
              {item}
            </>
          ) : (
            item
          )}
        </li>
      ))}
    </ListComponent>
  );
}

export function EmailStats({ 
  stats 
}: { 
  stats: Array<{ label: string; value: string | number; highlight?: boolean }>;
}) {
  return (
    <div
      style={{
        backgroundColor: '#f8f9fa',
        padding: '20px',
        margin: '20px 0',
        borderRadius: '8px',
        textAlign: 'center',
      }}
    >
      <div style={{ display: 'flex', justifyContent: 'space-around', flexWrap: 'wrap' }}>
        {stats.map((stat, index) => (
          <div key={index} style={{ margin: '10px' }}>
            <div
              style={{
                fontSize: '24px',
                fontWeight: 'bold',
                color: stat.highlight ? EMAIL_STYLES.secondaryColor : EMAIL_STYLES.primaryColor,
              }}
            >
              {stat.value}
            </div>
            <div style={{ fontSize: '12px', color: '#666' }}>
              {stat.label}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

// Email template preview wrapper
export function EmailPreview({ 
  template, 
  data 
}: { 
  template: string; 
  data?: EmailTemplateData;
}) {
  return (
    <EmailTemplate title="Preview" data={data} preview>
      <div dangerouslySetInnerHTML={{ __html: template }} />
    </EmailTemplate>
  );
}