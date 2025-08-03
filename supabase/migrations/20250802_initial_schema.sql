-- Internet Business School Database Schema
-- Complete schema for courses, users, affiliates, and payments

-- Enable necessary extensions
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";
CREATE EXTENSION IF NOT EXISTS "pgcrypto";

-- User roles enum
CREATE TYPE user_role AS ENUM ('member', 'affiliate', 'admin', 'superadmin');

-- Course status enum
CREATE TYPE course_status AS ENUM ('draft', 'published', 'archived');

-- Enrollment status enum
CREATE TYPE enrollment_status AS ENUM ('active', 'completed', 'cancelled');

-- Payment status enum
CREATE TYPE payment_status AS ENUM ('pending', 'completed', 'failed', 'refunded');

-- Affiliate application status enum
CREATE TYPE application_status AS ENUM ('pending', 'approved', 'rejected');

-- Commission status enum
CREATE TYPE commission_status AS ENUM ('pending', 'approved', 'paid');

-- Users table (extends Supabase auth.users)
CREATE TABLE users (
    id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
    email TEXT UNIQUE NOT NULL,
    first_name TEXT NOT NULL,
    last_name TEXT NOT NULL,
    avatar_url TEXT,
    bio TEXT,
    role user_role NOT NULL DEFAULT 'member',
    is_active BOOLEAN NOT NULL DEFAULT true,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Affiliates table (for affiliate-specific data)
CREATE TABLE affiliates (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    application_status application_status NOT NULL DEFAULT 'pending',
    application_date TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    approval_date TIMESTAMP WITH TIME ZONE,
    bank_name TEXT,
    account_number TEXT,
    account_name TEXT,
    total_earnings DECIMAL(10,2) DEFAULT 0,
    pending_payouts DECIMAL(10,2) DEFAULT 0,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    UNIQUE(user_id)
);

-- Courses table
CREATE TABLE courses (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    title TEXT NOT NULL,
    slug TEXT UNIQUE NOT NULL,
    description TEXT NOT NULL,
    thumbnail_url TEXT,
    price DECIMAL(10,2) NOT NULL DEFAULT 0,
    currency TEXT NOT NULL DEFAULT 'NGN',
    status course_status NOT NULL DEFAULT 'draft',
    level TEXT NOT NULL, -- Beginner, Intermediate, Advanced
    category TEXT NOT NULL,
    tags TEXT[],
    instructor_id UUID NOT NULL REFERENCES users(id),
    student_count INTEGER DEFAULT 0,
    affiliate_commission_percentage INTEGER NOT NULL DEFAULT 50, -- 20-60%
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Course sections
CREATE TABLE course_sections (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    course_id UUID NOT NULL REFERENCES courses(id) ON DELETE CASCADE,
    title TEXT NOT NULL,
    description TEXT,
    order_index INTEGER NOT NULL,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Course modules
CREATE TABLE course_modules (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    section_id UUID NOT NULL REFERENCES course_sections(id) ON DELETE CASCADE,
    title TEXT NOT NULL,
    description TEXT,
    order_index INTEGER NOT NULL,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Course lessons
CREATE TABLE course_lessons (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    module_id UUID NOT NULL REFERENCES course_modules(id) ON DELETE CASCADE,
    title TEXT NOT NULL,
    description TEXT,
    lesson_type TEXT NOT NULL DEFAULT 'video', -- video, text, quiz
    content_url TEXT, -- Vimeo URL for videos
    duration_seconds INTEGER,
    order_index INTEGER NOT NULL,
    is_free BOOLEAN DEFAULT false,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Course resources
CREATE TABLE course_resources (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    lesson_id UUID NOT NULL REFERENCES course_lessons(id) ON DELETE CASCADE,
    title TEXT NOT NULL,
    resource_type TEXT NOT NULL, -- PDF, DOC, ZIP, etc.
    file_url TEXT NOT NULL,
    file_size INTEGER,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Enrollments
CREATE TABLE enrollments (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    course_id UUID NOT NULL REFERENCES courses(id) ON DELETE CASCADE,
    status enrollment_status NOT NULL DEFAULT 'active',
    progress_percentage INTEGER DEFAULT 0,
    enrolled_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    completed_at TIMESTAMP WITH TIME ZONE,
    affiliate_id UUID REFERENCES affiliates(id), -- Track affiliate attribution
    UNIQUE(user_id, course_id)
);

-- Lesson progress tracking
CREATE TABLE lesson_progress (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    enrollment_id UUID NOT NULL REFERENCES enrollments(id) ON DELETE CASCADE,
    lesson_id UUID NOT NULL REFERENCES course_lessons(id) ON DELETE CASCADE,
    completed BOOLEAN DEFAULT false,
    watched_seconds INTEGER DEFAULT 0,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    UNIQUE(enrollment_id, lesson_id)
);

-- Orders
CREATE TABLE orders (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    user_id UUID NOT NULL REFERENCES users(id),
    subtotal DECIMAL(10,2) NOT NULL,
    total DECIMAL(10,2) NOT NULL,
    currency TEXT NOT NULL DEFAULT 'NGN',
    payment_status payment_status NOT NULL DEFAULT 'pending',
    payment_reference TEXT UNIQUE, -- Paystack reference
    affiliate_id UUID REFERENCES affiliates(id), -- Track affiliate attribution
    discount_code TEXT,
    discount_amount DECIMAL(10,2) DEFAULT 0,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    completed_at TIMESTAMP WITH TIME ZONE
);

-- Order items
CREATE TABLE order_items (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    order_id UUID NOT NULL REFERENCES orders(id) ON DELETE CASCADE,
    course_id UUID NOT NULL REFERENCES courses(id),
    price DECIMAL(10,2) NOT NULL,
    item_type TEXT NOT NULL DEFAULT 'main', -- main, upsell, downsell, crosssell
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Affiliate links
CREATE TABLE affiliate_links (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    affiliate_id UUID NOT NULL REFERENCES affiliates(id) ON DELETE CASCADE,
    course_id UUID REFERENCES courses(id), -- NULL for general links
    tracking_code TEXT UNIQUE NOT NULL,
    clicks INTEGER DEFAULT 0,
    conversions INTEGER DEFAULT 0,
    earnings DECIMAL(10,2) DEFAULT 0,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Commissions
CREATE TABLE commissions (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    affiliate_id UUID NOT NULL REFERENCES affiliates(id),
    order_id UUID NOT NULL REFERENCES orders(id),
    course_id UUID NOT NULL REFERENCES courses(id),
    amount DECIMAL(10,2) NOT NULL,
    percentage INTEGER NOT NULL,
    status commission_status NOT NULL DEFAULT 'pending',
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    paid_at TIMESTAMP WITH TIME ZONE
);

-- Certificates
CREATE TABLE certificates (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    user_id UUID NOT NULL REFERENCES users(id),
    course_id UUID NOT NULL REFERENCES courses(id),
    enrollment_id UUID NOT NULL REFERENCES enrollments(id),
    certificate_url TEXT NOT NULL,
    issued_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    UNIQUE(user_id, course_id)
);

-- Sales page content
CREATE TABLE sales_pages (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    course_id UUID NOT NULL REFERENCES courses(id) ON DELETE CASCADE,
    headline TEXT NOT NULL,
    subheadline TEXT,
    vsl_url TEXT, -- Video Sales Letter Vimeo URL
    offer_stack JSONB, -- JSON structure for offer details
    bonuses JSONB, -- JSON structure for bonus items
    faqs JSONB, -- JSON structure for FAQs
    testimonials JSONB, -- JSON structure for testimonials
    about_author TEXT,
    urgency_text TEXT,
    cta_text TEXT DEFAULT 'Enroll Now',
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    UNIQUE(course_id)
);

-- Email automation tracking
CREATE TABLE email_campaigns (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    name TEXT NOT NULL,
    type TEXT NOT NULL, -- welcome, cart_abandonment, marketing
    trigger_event TEXT NOT NULL,
    is_active BOOLEAN DEFAULT true,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Discount codes
CREATE TABLE discount_codes (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    code TEXT UNIQUE NOT NULL,
    description TEXT,
    discount_type TEXT NOT NULL, -- percentage, fixed
    discount_value DECIMAL(10,2) NOT NULL,
    min_amount DECIMAL(10,2),
    max_uses INTEGER,
    current_uses INTEGER DEFAULT 0,
    affiliate_id UUID REFERENCES affiliates(id), -- Affiliate-specific codes
    expires_at TIMESTAMP WITH TIME ZONE,
    is_active BOOLEAN DEFAULT true,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Click tracking for affiliate attribution
CREATE TABLE click_tracking (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    tracking_code TEXT NOT NULL,
    ip_address INET,
    user_agent TEXT,
    referrer TEXT,
    clicked_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Create indexes for performance
CREATE INDEX idx_users_email ON users(email);
CREATE INDEX idx_users_role ON users(role);
CREATE INDEX idx_courses_status ON courses(status);
CREATE INDEX idx_courses_instructor ON courses(instructor_id);
CREATE INDEX idx_enrollments_user ON enrollments(user_id);
CREATE INDEX idx_enrollments_course ON enrollments(course_id);
CREATE INDEX idx_affiliates_user ON affiliates(user_id);
CREATE INDEX idx_affiliate_links_tracking ON affiliate_links(tracking_code);
CREATE INDEX idx_orders_user ON orders(user_id);
CREATE INDEX idx_orders_status ON orders(payment_status);
CREATE INDEX idx_commissions_affiliate ON commissions(affiliate_id);
CREATE INDEX idx_commissions_status ON commissions(status);

-- Row Level Security (RLS) Policies
ALTER TABLE users ENABLE ROW LEVEL SECURITY;
ALTER TABLE affiliates ENABLE ROW LEVEL SECURITY;
ALTER TABLE courses ENABLE ROW LEVEL SECURITY;
ALTER TABLE course_sections ENABLE ROW LEVEL SECURITY;
ALTER TABLE course_modules ENABLE ROW LEVEL SECURITY;
ALTER TABLE course_lessons ENABLE ROW LEVEL SECURITY;
ALTER TABLE course_resources ENABLE ROW LEVEL SECURITY;
ALTER TABLE enrollments ENABLE ROW LEVEL SECURITY;
ALTER TABLE lesson_progress ENABLE ROW LEVEL SECURITY;
ALTER TABLE orders ENABLE ROW LEVEL SECURITY;
ALTER TABLE order_items ENABLE ROW LEVEL SECURITY;
ALTER TABLE affiliate_links ENABLE ROW LEVEL SECURITY;
ALTER TABLE commissions ENABLE ROW LEVEL SECURITY;
ALTER TABLE certificates ENABLE ROW LEVEL SECURITY;
ALTER TABLE sales_pages ENABLE ROW LEVEL SECURITY;
ALTER TABLE discount_codes ENABLE ROW LEVEL SECURITY;

-- Users can view and edit their own data
CREATE POLICY "Users can view own profile" ON users 
    FOR SELECT USING (auth.uid() = id);

CREATE POLICY "Users can update own profile" ON users 
    FOR UPDATE USING (auth.uid() = id);

-- Members can view published courses
CREATE POLICY "Members can view published courses" ON courses 
    FOR SELECT USING (status = 'published');

-- Members can view their own enrollments
CREATE POLICY "Users can view own enrollments" ON enrollments 
    FOR SELECT USING (auth.uid() = user_id);

-- Affiliates can view their own data
CREATE POLICY "Affiliates can view own data" ON affiliates 
    FOR SELECT USING (auth.uid() = user_id);

CREATE POLICY "Affiliates can view own links" ON affiliate_links 
    FOR SELECT USING (
        affiliate_id IN (
            SELECT id FROM affiliates WHERE user_id = auth.uid()
        )
    );

-- Admin and SuperAdmin have full access
CREATE POLICY "Admins have full access" ON users 
    FOR ALL USING (
        EXISTS (
            SELECT 1 FROM users 
            WHERE id = auth.uid() 
            AND role IN ('admin', 'superadmin')
        )
    );

-- Functions for automated tasks
CREATE OR REPLACE FUNCTION update_student_count()
RETURNS TRIGGER AS $$
BEGIN
    IF TG_OP = 'INSERT' THEN
        UPDATE courses 
        SET student_count = student_count + 1 
        WHERE id = NEW.course_id;
        RETURN NEW;
    ELSIF TG_OP = 'DELETE' THEN
        UPDATE courses 
        SET student_count = student_count - 1 
        WHERE id = OLD.course_id;
        RETURN OLD;
    END IF;
    RETURN NULL;
END;
$$ LANGUAGE plpgsql;

-- Trigger to update student count
CREATE TRIGGER enrollment_count_trigger
    AFTER INSERT OR DELETE ON enrollments
    FOR EACH ROW EXECUTE FUNCTION update_student_count();

-- Function to calculate enrollment progress
CREATE OR REPLACE FUNCTION calculate_enrollment_progress(enrollment_uuid UUID)
RETURNS INTEGER AS $$
DECLARE
    total_lessons INTEGER;
    completed_lessons INTEGER;
    progress_percentage INTEGER;
BEGIN
    -- Get total lessons for the course
    SELECT COUNT(*) INTO total_lessons
    FROM course_lessons cl
    JOIN course_modules cm ON cl.module_id = cm.id
    JOIN course_sections cs ON cm.section_id = cs.id
    JOIN enrollments e ON cs.course_id = e.course_id
    WHERE e.id = enrollment_uuid;
    
    -- Get completed lessons
    SELECT COUNT(*) INTO completed_lessons
    FROM lesson_progress lp
    WHERE lp.enrollment_id = enrollment_uuid AND lp.completed = true;
    
    -- Calculate percentage
    IF total_lessons > 0 THEN
        progress_percentage := ROUND((completed_lessons::FLOAT / total_lessons::FLOAT) * 100);
    ELSE
        progress_percentage := 0;
    END IF;
    
    -- Update enrollment progress
    UPDATE enrollments 
    SET progress_percentage = progress_percentage 
    WHERE id = enrollment_uuid;
    
    RETURN progress_percentage;
END;
$$ LANGUAGE plpgsql;

-- Function to update progress when lesson is completed
CREATE OR REPLACE FUNCTION update_enrollment_progress()
RETURNS TRIGGER AS $$
BEGIN
    PERFORM calculate_enrollment_progress(NEW.enrollment_id);
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- Trigger to update progress
CREATE TRIGGER lesson_progress_trigger
    AFTER INSERT OR UPDATE ON lesson_progress
    FOR EACH ROW EXECUTE FUNCTION update_enrollment_progress();

-- Insert initial data for the 9 courses
INSERT INTO courses (title, slug, description, price, level, category, instructor_id, affiliate_commission_percentage, status) VALUES
('WhatsApp Audience Growth Secrets', 'whatsapp-audience-growth-secrets', 'Master the art of building engaged WhatsApp audiences for your business', 12500, 'Beginner', 'Social Media Marketing', '00000000-0000-0000-0000-000000000000', 40, 'published'),
('Organic Traffic ATM Blueprint', 'organic-traffic-atm-blueprint', 'Generate consistent organic traffic that converts into sales on autopilot', 35000, 'Intermediate', 'SEO & Traffic', '00000000-0000-0000-0000-000000000000', 50, 'published'),
('Internet Sales Mastery', 'internet-sales-mastery', 'Complete system for mastering online sales and closing high-ticket deals', 50000, 'Advanced', 'Sales & Conversion', '00000000-0000-0000-0000-000000000000', 50, 'published'),
('Twitter Accelerated Growth Secrets', 'twitter-accelerated-growth-secrets', 'Rapidly grow your Twitter following and monetize your audience', 13500, 'Beginner', 'Social Media Marketing', '00000000-0000-0000-0000-000000000000', 40, 'published'),
('The PATTS Method', 'the-patts-method', 'Revolutionary method for scaling your online business to 6-figures', 95000, 'Advanced', 'Business Strategy', '00000000-0000-0000-0000-000000000000', 50, 'published'),
('ZTHA Affiliate Marketing 8 Weeks Certification Program', 'ztha-affiliate-marketing-certification', 'Comprehensive 8-week program to become a certified affiliate marketer', 72500, 'Intermediate', 'Affiliate Marketing', '00000000-0000-0000-0000-000000000000', 20, 'published'),
('The Unlimited Online Sales Masterclass', 'unlimited-online-sales-masterclass', 'Master the fundamentals of online sales and customer psychology', 8500, 'Beginner', 'Sales & Conversion', '00000000-0000-0000-0000-000000000000', 60, 'published'),
('The 6M In 7 Days Blueprint', '6m-in-7-days-blueprint', 'Proven system to generate 6 million naira in revenue in just 7 days', 8500, 'Intermediate', 'Business Strategy', '00000000-0000-0000-0000-000000000000', 60, 'published'),
('14 Day Copywriting Challenge', '14-day-copywriting-challenge', 'Transform your copywriting skills in just 14 days with daily challenges', 25000, 'Beginner', 'Copywriting', '00000000-0000-0000-0000-000000000000', 50, 'published');