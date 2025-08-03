# Requirements Document

## Introduction

The Internet Business School (internetbusiness.school) is a comprehensive e-learning platform that enables course hosting, sales, delivery, and affiliate management. The platform will serve three primary user types: students (members), affiliates, and administrators. It features a complete course management system with video delivery via Vimeo, progress tracking, certification, and a robust affiliate program with commission tracking and payouts.

## Requirements

### Requirement 1: User Registration and Account Management

**User Story:** As a visitor, I want to register for an account and choose my account type (Member or Affiliate), so that I can access the appropriate dashboard and features.

#### Acceptance Criteria

1. WHEN a new user visits the registration page THEN the system SHALL provide a registration form with email, password, first name and last name fields
2. WHEN a user completes registration THEN the system SHALL redirect them to an onboarding page to select account type (Member or Affiliate)
3. WHEN a user selects member as their account type THEN the system SHALL redirect them to their appropriate dashboard.
4. When a user selects affiliate as their account type, then the system shall redirect them to the affiliates multistep application form.
5. When a user submits an affiliate application, he will see the confirmation messagage + next steps.
6. Users can only access their affiliate dashboard after their application has been approved by an admin or superadmin.
7. WHEN a member account is created THEN the system SHALL allow upgrade to affiliate status without re-registration
8. IF a user already has an account THEN the system SHALL provide login functionality with email and password

### Requirement 2: Course Management and Display

**User Story:** As a platform owner, I want to manage courses with detailed content structure and display them attractively as course cards on the homepage, so that visitors are enticed to purchase.

#### Acceptance Criteria

1. WHEN courses are displayed on the homepage THEN the system SHALL show course cards with name, curiosity-sparking copy, and student count only (no price)
2. WHEN a course is structured THEN the system SHALL support hierarchy of Sections > Modules > Lessons
3. The system SHALL allow for vimeo links to be added as lessons
4. WHEN the Call to action on a course card is clicked THEN the system SHALL redirect to the dedicated sales page for that course
5. WHEN courses are managed THEN the system SHALL support the following catalog:
   - WhatsApp Audience Growth Secrets (NGN12,500, 40% affiliate commission)
   - Organic Traffic ATM Blueprint (NGN35,000, 50% affiliate commission)
   - Internet Sales Mastery (NGN50,000, 50% affiliate commission)
   - Twitter Accelerated Growth Secrets (NGN13,500, 40% affiliate commission)
   - The PATTS Method (NGN95,000, 50% affiliate commission)
   - ZTHA Affiliate Marketing 8 Weeks Certification Program (NGN72,500, 20% affiliate commission)
   - The Unlimited Online Sales Masterclass (NGN8,500, 60% affiliate commission)
   - The 6M In 7 Days Blueprint (NGN8,500, 60% affiliate commission)
   - 14 Day Copywriting Challenge (NGN25,000, 50% affiliate commission)

### Requirement 3: Sales Pages and Checkout System

**User Story:** As a potential customer, I want to view an irresistible headline + subheadline, Video Sales Letter, detailed course information, one click upsells and complete purchases easily with upsells, downsells and crosssells so that I can buy courses and additional products efficiently.

#### Acceptance Criteria

1. WHEN a course sales page is accessed THEN the system SHALL display a unique conversion-optimized content with an irresistible headline, subheadline, VSL, strong CTAs, Powerful Social Proof, course details, Offer Stack, Offer Stack + Bonuses, FAQs section, About the Author, Strong Seamless Urgency/scarcity
2. WHEN a customer proceeds to checkout THEN the system SHALL provide a simple, fluid checkout process
3. WHEN checkout is initiated THEN the system SHALL support one-click upsells during the flow
4. WHEN payment is processed then upsells are presented immediately after THEN the system SHALL show smart downsell/cross-sell options to maximize AOV
5. WHEN payment is processed THEN the system SHALL support all available Paystack payment methods

### Requirement 4: Course Delivery and Progress Tracking

**User Story:** As a member, I want to access my purchased courses with progress tracking and earn certificates upon completion, so that I can learn effectively and demonstrate my achievements.

#### Acceptance Criteria

1. WHEN a member accesses their courses THEN the system SHALL display an intuitive course player
2. WHEN a member progresses through content THEN the system SHALL track completion status for Lessons, Modules, and Sections
3. WHEN a member completes a course THEN the system SHALL generate a downloadable PDF certificate with their full name
4. WHEN courses are accessed THEN the system SHALL ensure they remain evergreen and self-paced
5. WHEN video content is played THEN the system SHALL use privacy-controlled Vimeo links managed by the platform owner

### Requirement 5: Affiliate Management System

**User Story:** As an affiliate, I want to promote courses and track my performance with proper attribution and payouts, so that I can earn commissions effectively.

#### Acceptance Criteria

1. Affiliate links SHALL be auto-generated for each course by the system and the links should be fully trackable with real time stats displaying on the affiliate dashboard.
2. WHEN a visitor clicks an affiliate link THEN the system SHALL implement 90-day cookie-based attribution for anonymous visitors
3. WHEN a visitor signs up after clicking an affiliate link THEN the system SHALL implement 30-day account-based attribution for subsequent purchases
4. WHEN commissions are earned THEN the system SHALL calculate based on the specified percentage for each course and credited to the respective affiliate's account on the platform.
5. WHEN payouts are processed THEN the system SHALL execute T+1 working day transfers via Paystack bank transfer
6. WHEN payout thresholds are met THEN the system SHALL require minimum NGN5,000 before processing
7. The system shall charge NGN100 processing fee for every transaction.
7. WHEN discount codes are needed THEN the system SHALL allow admins to generate discount codes for affiliate use

### Requirement 6: Member Dashboard

**User Story:** As a member, I want a comprehensive dashboard to manage my learning experience, so that I can track progress and access my courses efficiently.

#### Acceptance Criteria

1. WHEN a member accesses /member/dashboard THEN the system SHALL display an overview of their account
2. WHEN viewing courses THEN the system SHALL show "My Courses" section with enrolled courses and progress
3. WHEN certificates are earned THEN the system SHALL display them in a "Certificates" section
4. The system SHALL provide a "Community" section
5. WHEN course content is accessed THEN the system SHALL provide direct links to continue learning
6. The dashboard SHALL have it's unique header menu and side menu

### Requirement 7: Affiliate Dashboard

**User Story:** As an affiliate, I want a dashboard to manage my promotional activities and track earnings, so that I can optimize my marketing efforts.

#### Acceptance Criteria

1. WHEN an affiliate accesses /affiliate/dashboard THEN the system SHALL display performance overview with stats
2. WHEN promotional materials are needed THEN the system SHALL provide "Links" section with tracking URLs
3. WHEN marketing assets are required THEN the system SHALL offer "Creatives" section with promotional materials
4. WHEN payout information is needed THEN the system SHALL display "Payout" section with earnings and payment history
5. WHEN discount codes are available THEN the system SHALL show them in "Coupons & Promos" page
6. The dashboard SHALL have it's unique header menu and side menu

### Requirement 8: Admin and Super Admin Dashboards

**User Story:** As an administrator, I want comprehensive management tools to oversee the platform operations, so that I can manage users, courses, and system settings effectively.

#### Acceptance Criteria

1. WHEN accessing admin/dashboard THEN the system SHALL provide administrative overview and controls
2. WHEN accessing superadmin/dashboard THEN the system SHALL provide complete platform management capabilities
3. WHEN managing members THEN the system SHALL offer Member Management with user oversight and seamless user impersonation.
4. WHEN managing affiliates THEN the system SHALL provide Affiliate Management with performance tracking
5. WHEN managing courses THEN the system SHALL offer Course Management with content control
6. WHEN processing payouts THEN the system SHALL provide Payouts management interface
7. WHEN configuring system THEN the system SHALL offer Platform Settings for global configuration
8. WHEN user support is needed THEN super admins SHALL be able to impersonate users

### Requirement 9: Email Marketing Integration

**User Story:** As a platform owner, I want automated email marketing capabilities, so that I can nurture leads and recover abandoned carts effectively.

#### Acceptance Criteria

1. WHEN cart abandonment occurs THEN the system SHALL trigger automated reminder emails via Brevo
2. WHEN new users register THEN the system SHALL send welcome sequence emails
3. WHEN email campaigns are needed THEN admins SHALL be able to manage welcome emails, onboarding, abandoned cart, and marketing emails
4. WHEN email integration is active THEN the system SHALL connect with Brevo for email delivery
5. WHEN email templates are managed THEN admins SHALL have full control over email content and timing

### Requirement 10: Platform Integrations

**User Story:** As a platform owner, I want seamless integrations with third-party services, so that the platform can deliver comprehensive functionality... There SHALL be a page in the Super admin sidemenu "Integrations" where all integrations can be fully managed.

#### Acceptance Criteria

1. WHEN video content is delivered THEN the system SHALL integrate with Vimeo for video hosting
2. WHEN live sessions are conducted THEN the system SHALL integrate with Zoom
3. WHEN payments are processed THEN the system SHALL integrate with Paystack
4. WHEN emails are sent THEN the system SHALL integrate with Brevo for email marketing
5. WHEN webhook delivery is required THEN the system SHALL support webhook integration for ZTHA Affiliate Marketing course delivery to ztha.academy

### Requirement 11: Brand Consistency and Design

**User Story:** As a platform owner, I want the platform to reflect my brand identity consistently, so that users have a cohesive brand experience.

#### Acceptance Criteria

1. WHEN the platform is styled THEN the system SHALL use the 3-color palette: Dark Jungle Green (#182228), Café Au Lait (#AA7B58), and Bright Gray (#E8E9ED)
2. WHEN typography is applied THEN the system SHALL use Playfair Display Bold for headers, Montserrat SemiBold for subheadings, Helvetica Neue Light for body text, and Recoleta Italic for quotes
3. WHEN UI elements are designed THEN the system SHALL maintain brand consistency across all pages and dashboards
4. WHEN buttons and interactive elements are styled THEN the system SHALL follow the specified color and typography guidelines
5. WHEN the platform is accessed THEN the system SHALL provide a cohesive Kenny Nwokoye brand experience