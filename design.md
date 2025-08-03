# Design Document

## Overview

The Internet Business School platform is a Next.js application deployed on Coolify that serves as a comprehensive e-learning and affiliate management system. The architecture follows a modern full-stack approach with Supabase as the backend-as-a-service, providing authentication, database, and storage capabilities.

The platform serves three distinct user types through role-based access control:
- **Members**: Course consumers with access to learning materials and progress tracking
- **Affiliates**: Marketers who promote courses and earn commissions through a comprehensive affiliate program
- **Admins/Super Admins**: Platform managers with varying levels of administrative control

The system implements a sophisticated course delivery mechanism with hierarchical content structure (Sections > Modules > Lessons), progress tracking, certificate generation, and a robust affiliate management system with cookie-based and account-based attribution.

## Architecture

### High-Level Architecture

```mermaid
graph TB
    A[Next.js Frontend/Backend] --> B[Supabase Auth]
    A --> C[Supabase Database]
    A --> D[Supabase Storage]
    A --> E[Coolify Deployment]
    
    A --> F[Paystack API]
    A --> G[Brevo Email API]
    A --> H[Vimeo API]
    
    I[Cookie Attribution System] --> A
    J[Email Automation] --> G
    K[Certificate Generator] --> A
    L[Affiliate Link Generator] --> A
```

### Technology Stack

- **Frontend/Backend**: Next.js 14 with App Router for full-stack development
- **Database**: Supabase PostgreSQL with real-time subscriptions
- **Authentication**: Supabase Auth with Row Level Security (RLS) for role-based access
- **Storage**: Supabase Storage for file uploads and certificate storage
- **Deployment**: Coolify for self-hosted deployment and management
- **Payment Processing**: Paystack for Nigerian market focus
- **Email Marketing**: Brevo for automated email campaigns
- **Video Hosting**: Vimeo for secure, privacy-controlled video delivery

### Design Rationale

Supabase provides a complete backend solution with PostgreSQL, real-time capabilities, and built-in authentication, eliminating the need for separate serverless functions. Next.js API routes handle all backend logic, making the architecture simpler and more maintainable. Coolify offers flexible deployment options with Docker containerization. Paystack remains the optimal choice for Nigerian payment processing.

## Components and Interfaces

### Authentication System

**Registration Flow**
- Multi-step registration with account type selection
- Email/password authentication via Firebase Auth
- Onboarding flow directing users to appropriate dashboards
- Affiliate application process with admin approval workflow

**Role-Based Access Control**
- Supabase Auth with custom user metadata for role management
- Row Level Security (RLS) policies for database-level access control
- Route protection middleware for dashboard access
- User impersonation capability for super admins

### Course Management System

**Course Structure**
```typescript
interface Course {
  id: string;
  name: string;
  description: string;
  price: number;
  affiliateCommission: number;
  sections: Section[];
  salesPageContent: SalesPageContent;
  studentCount: number;
  isActive: boolean;
}

interface Section {
  id: string;
  title: string;
  order: number;
  modules: Module[];
}

interface Module {
  id: string;
  title: string;
  order: number;
  lessons: Lesson[];
}

interface Lesson {
  id: string;
  title: string;
  type: 'video' | 'text' | 'quiz';
  content: string; // Vimeo URL for videos
  order: number;
  duration?: number;
}
```

**Course Catalog**
The platform will launch with the following course offerings:
- WhatsApp Audience Growth Secrets (NGN12,500, 40% affiliate commission)
- Organic Traffic ATM Blueprint (NGN35,000, 50% affiliate commission)
- Internet Sales Mastery (NGN50,000, 50% affiliate commission)
- Twitter Accelerated Growth Secrets (NGN13,500, 40% affiliate commission)
- The PATTS Method (NGN95,000, 50% affiliate commission)
- ZTHA Affiliate Marketing 8 Weeks Certification Program (NGN72,500, 20% affiliate commission)
- The Unlimited Online Sales Masterclass (NGN8,500, 60% affiliate commission)
- The 6M In 7 Days Blueprint (NGN8,500, 60% affiliate commission)
- 14 Day Copywriting Challenge (NGN25,000, 50% affiliate commission)

**Sales Page System**
- Dynamic sales page generation with conversion-optimized templates featuring:
  - Irresistible headline and subheadline
  - Video Sales Letter (VSL) integration with Vimeo
  - Strong call-to-action buttons
  - Powerful social proof with real-time student counts
  - Detailed course information and offer stack
  - Offer stack with bonuses section
  - Comprehensive FAQ sections
  - About the author section
  - Strong seamless urgency/scarcity elements
- Homepage course cards display name, curiosity-sparking copy, and student count (no price)
- Course cards redirect to dedicated sales pages when clicked

### Checkout and Payment System

**Checkout Flow**
```mermaid
graph LR
    A[Course Selection] --> B[Checkout Page]
    B --> C[Payment Processing]
    C --> D[One-Click Upsells]
    D --> E[Upsells/Downsells/Cross-sells]
    E --> F[Order Confirmation]
    F --> G[Course Access Grant]
```

**Payment Processing**
- Paystack integration with all available payment methods
- One-click upsell system during checkout flow
- Smart upsell/downsell/cross-sell recommendations based on purchase history
- Order confirmation and receipt generation

### Affiliate Management System

**Attribution System**
- 90-day cookie-based attribution for anonymous visitors
- 30-day account-based attribution for registered users
- Real-time commission calculation and tracking
- Automated affiliate link generation with unique tracking codes

**Payout System**
- T+1 working day payout processing via Paystack
- Minimum payout threshold of NGN5,000
- NGN100 processing fee per transaction
- Automated payout calculations and bank transfer initiation

### Dashboard Systems

**Member Dashboard (/member/dashboard)**
- Course progress overview with completion percentages
- Certificate display and download functionality
- Community section integration
- Personalized learning recommendations

**Affiliate Dashboard (/affiliate/dashboard)**
- Real-time performance analytics and statistics
- Promotional link management with tracking
- Creative assets and marketing materials library
- Payout history and earnings tracking
- Discount code management

**Admin Dashboard (/admin/dashboard)**
- User management with impersonation capabilities
- Course content management system
- Affiliate performance monitoring
- Payout processing interface

**Super Admin Dashboard (/superadmin/dashboard)**
- Complete platform oversight and control
- Integration management interface
- System configuration and settings
- Advanced analytics and reporting

### Video Delivery System

**Vimeo Integration**
- Privacy-controlled video hosting
- Secure video streaming with access control
- Progress tracking integration
- Adaptive bitrate streaming for optimal performance

### Email Marketing System

**Brevo Integration**
- Automated email sequences for user onboarding
- Cart abandonment recovery campaigns
- Welcome email series for new registrations
- Marketing campaign management
- Template-based email system with admin control

**Email Automation Triggers**
- New user registration → Welcome sequence
- Cart abandonment → Recovery email series
- Course completion → Certificate delivery and upsell campaigns
- Affiliate approval → Welcome and training materials

### Integration Management System

**Third-Party Service Integrations**
- **Vimeo**: Video hosting and delivery with privacy controls
- **Zoom**: Live session integration for real-time interactions
- **Paystack**: Payment processing and automated payouts
- **Brevo**: Email marketing automation and campaigns
- **Webhook Integration**: ZTHA Affiliate Marketing course delivery to ztha.academy

**Integration Management Interface**
- Centralized integration control panel in Super Admin dashboard
- API key management and configuration
- Integration status monitoring and health checks
- Webhook endpoint management and testing

## Data Models

### User Management

```typescript
interface User {
  id: string; // Supabase UUID
  email: string;
  firstName: string;
  lastName: string;
  role: 'member' | 'affiliate' | 'admin' | 'superadmin';
  createdAt: string; // ISO timestamp
  lastLogin: string;
  isActive: boolean;
}

interface Member extends User {
  enrolledCourses: string[];
  completedCourses: string[];
  certificates: Certificate[];
  progress: CourseProgress[];
}

interface Affiliate extends User {
  applicationStatus: 'pending' | 'approved' | 'rejected';
  applicationDate: string;
  approvalDate?: string;
  bankDetails: BankDetails;
  totalEarnings: number;
  pendingPayouts: number;
  affiliateLinks: AffiliateLink[];
  discountCodes: DiscountCode[];
}
```

### Course Progress Tracking

```typescript
interface CourseProgress {
  userId: string;
  courseId: string;
  completedLessons: string[];
  completedModules: string[];
  completedSections: string[];
  overallProgress: number;
  lastAccessedAt: string;
  certificateIssued: boolean;
}

interface Certificate {
  id: string;
  userId: string;
  courseId: string;
  issuedAt: string;
  certificateUrl: string; // Supabase Storage URL
}
```

### Affiliate Tracking

```typescript
interface AffiliateLink {
  id: string;
  affiliateId: string;
  courseId: string;
  trackingCode: string;
  clicks: number;
  conversions: number;
  earnings: number;
  createdAt: string;
}

interface Commission {
  id: string;
  affiliateId: string;
  orderId: string;
  courseId: string;
  amount: number;
  percentage: number;
  status: 'pending' | 'approved' | 'paid';
  createdAt: string;
  paidAt?: string;
}
```

### Order Management

```typescript
interface Order {
  id: string;
  userId: string;
  items: OrderItem[];
  subtotal: number;
  total: number;
  paymentStatus: 'pending' | 'completed' | 'failed';
  affiliateId?: string;
  discountCode?: string;
  createdAt: string;
  completedAt?: string;
}

interface OrderItem {
  courseId: string;
  price: number;
  type: 'main' | 'upsell' | 'downsell' | 'crosssell';
}
```

## Error Handling

### Client-Side Error Handling
- React Error Boundaries for component-level error isolation
- Toast notifications for user-friendly error messages
- Retry mechanisms for network failures
- Graceful degradation for offline scenarios

### Server-Side Error Handling
- Next.js API route error logging and monitoring
- Payment failure handling with retry logic
- Email delivery failure fallbacks
- Supabase transaction rollback mechanisms

### Security Considerations
- Input validation and sanitization
- Rate limiting for API endpoints
- CORS configuration for secure cross-origin requests
- Secure cookie handling for affiliate attribution

## Testing Strategy

### Unit Testing
- Jest for component and utility function testing
- Supabase local development for database testing
- Mock implementations for external API integrations

### Integration Testing
- End-to-end testing with Cypress for critical user flows
- Payment flow testing with Paystack test environment
- Email delivery testing with Brevo sandbox

### Performance Testing
- Lighthouse audits for page performance optimization
- Load testing for high-traffic scenarios
- Video streaming performance validation

### User Acceptance Testing
- Role-based testing scenarios for each user type
- Cross-browser compatibility testing
- Mobile responsiveness validation

## Brand and Design System

### Color Palette
- **Primary**: Dark Jungle Green (#182228) - Headers, navigation, primary buttons
- **Secondary**: Café Au Lait (#AA7B58) - Accent elements, secondary buttons, highlights
- **Background**: Bright Gray (#E8E9ED) - Page backgrounds, card backgrounds

### Typography
- **Headers**: Playfair Display Bold - Course titles, page headers
- **Subheadings**: Montserrat SemiBold - Section titles, card headers
- **Body Text**: Helvetica Neue Light - Paragraphs, descriptions
- **Quotes/Testimonials**: Recoleta Italic - Social proof, testimonials

### Design Rationale
The color palette creates a professional, trustworthy appearance while maintaining warmth through the Café Au Lait accent. Typography choices balance readability with brand personality, using serif fonts for authority (headers) and clean sans-serif for optimal reading experience.
   