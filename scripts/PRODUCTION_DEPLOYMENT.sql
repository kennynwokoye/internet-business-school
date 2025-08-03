-- IBS Platform Complete Database Migration
-- Generated: 2025-08-02T17:44:21.401Z
-- Target: Production Supabase on Coolify
-- 
-- DEPLOYMENT INSTRUCTIONS:
-- 1. Copy this entire SQL content
-- 2. Open your Supabase Studio at: your-supabase-url
-- 3. Go to SQL Editor
-- 4. Paste and execute this SQL
-- 
-- Database Connection Details:
-- Host: supabase-db (internal Coolify network)
-- Port: 5432
-- Database: postgres
-- User: postgres
-- Password: cGF7Q3nYYgOPCEhJbo4R63aNG4YUa9ec

-- ============================================================
-- ENABLE REQUIRED EXTENSIONS
-- ============================================================

-- Enable UUID extension
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- Enable Row Level Security
-- (Will be enabled per table in migration files)

-- ============================================================
-- MIGRATION FILES
-- ============================================================


-- ============================================================
-- 20250802_INITIAL_SCHEMA.SQL
-- ============================================================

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

-- End of 20250802_initial_schema.sql


-- ============================================================
-- 20250802_CRITICAL_SECURITY_FIXES.SQL
-- ============================================================

-- CRITICAL DATABASE SECURITY FIXES
-- Generated by DATABASE AUDIT SPECIALIST Agent
-- Date: 2025-08-02
-- DEPLOY IMMEDIATELY - Contains critical RLS and security fixes

-- ============================================================================
-- CRITICAL RLS POLICY FIXES
-- ============================================================================

-- 1. Fix missing RLS policies for financial tables

-- ORDERS TABLE - Users can only see their own orders
CREATE POLICY "Users view own orders" ON orders 
    FOR SELECT USING (user_id = auth.uid());

CREATE POLICY "Admin full access to orders" ON orders 
    FOR ALL USING (
        EXISTS (
            SELECT 1 FROM users 
            WHERE id = auth.uid() 
            AND role IN ('admin', 'superadmin')
        )
    );

-- ORDER ITEMS - Only accessible with valid order access
CREATE POLICY "Users view own order items" ON order_items 
    FOR SELECT USING (
        order_id IN (
            SELECT id FROM orders WHERE user_id = auth.uid()
        )
    );

CREATE POLICY "Admin access to order items" ON order_items 
    FOR ALL USING (
        EXISTS (
            SELECT 1 FROM users 
            WHERE id = auth.uid() 
            AND role IN ('admin', 'superadmin')
        )
    );

-- COMMISSIONS - Affiliates can only see their own commissions
CREATE POLICY "Affiliates view own commissions" ON commissions 
    FOR SELECT USING (
        affiliate_id IN (
            SELECT id FROM affiliates WHERE user_id = auth.uid()
        )
    );

CREATE POLICY "Admin access to commissions" ON commissions 
    FOR ALL USING (
        EXISTS (
            SELECT 1 FROM users 
            WHERE id = auth.uid() 
            AND role IN ('admin', 'superadmin')
        )
    );

-- 2. Fix missing RLS policies for course content protection

-- COURSE SECTIONS - Only accessible to enrolled users or free content
CREATE POLICY "Enrolled users access course sections" ON course_sections 
    FOR SELECT USING (
        course_id IN (
            SELECT e.course_id FROM enrollments e
            WHERE e.user_id = auth.uid() AND e.status = 'active'
        )
        OR course_id IN (
            SELECT id FROM courses WHERE status = 'published'
        )
    );

-- COURSE MODULES - Only accessible to enrolled users
CREATE POLICY "Enrolled users access course modules" ON course_modules 
    FOR SELECT USING (
        section_id IN (
            SELECT cs.id FROM course_sections cs
            JOIN enrollments e ON cs.course_id = e.course_id
            WHERE e.user_id = auth.uid() AND e.status = 'active'
        )
    );

-- COURSE LESSONS - Only enrolled users or free lessons
CREATE POLICY "Enrolled users access course lessons" ON course_lessons 
    FOR SELECT USING (
        is_free = true
        OR module_id IN (
            SELECT cm.id FROM course_modules cm
            JOIN course_sections cs ON cm.section_id = cs.id
            JOIN enrollments e ON cs.course_id = e.course_id
            WHERE e.user_id = auth.uid() AND e.status = 'active'
        )
    );

-- COURSE RESOURCES - Only for enrolled users
CREATE POLICY "Enrolled users access course resources" ON course_resources 
    FOR SELECT USING (
        lesson_id IN (
            SELECT cl.id FROM course_lessons cl
            JOIN course_modules cm ON cl.module_id = cm.id
            JOIN course_sections cs ON cm.section_id = cs.id
            JOIN enrollments e ON cs.course_id = e.course_id
            WHERE e.user_id = auth.uid() AND e.status = 'active'
        )
    );

-- 3. Fix missing RLS policies for affiliate system

-- AFFILIATE PAYOUTS - Critical financial data protection
CREATE POLICY "Affiliates view own payouts" ON affiliate_payouts 
    FOR SELECT USING (
        affiliate_id IN (
            SELECT id FROM affiliates WHERE user_id = auth.uid()
        )
    );

CREATE POLICY "Affiliates request own payouts" ON affiliate_payouts 
    FOR INSERT WITH CHECK (
        affiliate_id IN (
            SELECT id FROM affiliates 
            WHERE user_id = auth.uid() 
            AND application_status = 'approved'
        )
    );

CREATE POLICY "Admin manage all payouts" ON affiliate_payouts 
    FOR ALL USING (
        EXISTS (
            SELECT 1 FROM users 
            WHERE id = auth.uid() 
            AND role IN ('admin', 'superadmin')
        )
    );

-- 4. Fix missing RLS policies for tracking data (GDPR compliance)

-- CLICK TRACKING - Admin only access (contains PII)
CREATE POLICY "Admin only click tracking" ON click_tracking 
    FOR ALL USING (
        EXISTS (
            SELECT 1 FROM users 
            WHERE id = auth.uid() 
            AND role IN ('admin', 'superadmin')
        )
    );

-- 5. Fix missing RLS policies for progress tracking

-- LESSON PROGRESS - Users can only see their own progress
CREATE POLICY "Users view own lesson progress" ON lesson_progress 
    FOR SELECT USING (
        enrollment_id IN (
            SELECT id FROM enrollments WHERE user_id = auth.uid()
        )
    );

CREATE POLICY "Users update own lesson progress" ON lesson_progress 
    FOR ALL USING (
        enrollment_id IN (
            SELECT id FROM enrollments WHERE user_id = auth.uid()
        )
    );

-- 6. Fix missing RLS policies for certificates

-- CERTIFICATES - Users can only see their own certificates
CREATE POLICY "Users view own certificates" ON certificates 
    FOR SELECT USING (user_id = auth.uid());

CREATE POLICY "Admin access to certificates" ON certificates 
    FOR ALL USING (
        EXISTS (
            SELECT 1 FROM users 
            WHERE id = auth.uid() 
            AND role IN ('admin', 'superadmin')
        )
    );

-- 7. Fix missing RLS policies for sales pages

-- SALES PAGES - Public read access for published courses
CREATE POLICY "Public view sales pages" ON sales_pages 
    FOR SELECT USING (
        course_id IN (
            SELECT id FROM courses WHERE status = 'published'
        )
    );

CREATE POLICY "Admin manage sales pages" ON sales_pages 
    FOR ALL USING (
        EXISTS (
            SELECT 1 FROM users 
            WHERE id = auth.uid() 
            AND role IN ('admin', 'superadmin')
        )
    );

-- 8. Fix missing RLS policies for discount codes

-- DISCOUNT CODES - Public can view active codes
CREATE POLICY "Public view active discount codes" ON discount_codes 
    FOR SELECT USING (
        is_active = true 
        AND (expires_at IS NULL OR expires_at > NOW())
    );

CREATE POLICY "Admin manage discount codes" ON discount_codes 
    FOR ALL USING (
        EXISTS (
            SELECT 1 FROM users 
            WHERE id = auth.uid() 
            AND role IN ('admin', 'superadmin')
        )
    );

-- Affiliates can view their own discount codes
CREATE POLICY "Affiliates view own discount codes" ON discount_codes 
    FOR SELECT USING (
        affiliate_id IN (
            SELECT id FROM affiliates WHERE user_id = auth.uid()
        )
    );

-- ============================================================================
-- SECURITY CONSTRAINT ADDITIONS
-- ============================================================================

-- Add business rule constraints
ALTER TABLE orders ADD CONSTRAINT positive_total CHECK (total >= 0);
ALTER TABLE orders ADD CONSTRAINT positive_subtotal CHECK (subtotal >= 0);
ALTER TABLE orders ADD CONSTRAINT positive_discount CHECK (discount_amount >= 0);

ALTER TABLE commissions ADD CONSTRAINT valid_percentage CHECK (percentage >= 0 AND percentage <= 100);
ALTER TABLE commissions ADD CONSTRAINT positive_amount CHECK (amount >= 0);

ALTER TABLE affiliate_payouts ADD CONSTRAINT positive_payout_amount CHECK (amount > 0);

ALTER TABLE courses ADD CONSTRAINT positive_price CHECK (price >= 0);
ALTER TABLE courses ADD CONSTRAINT valid_commission_percentage CHECK (affiliate_commission_percentage >= 0 AND affiliate_commission_percentage <= 100);

ALTER TABLE enrollments ADD CONSTRAINT valid_progress CHECK (progress_percentage >= 0 AND progress_percentage <= 100);

ALTER TABLE lesson_progress ADD CONSTRAINT positive_watched_seconds CHECK (watched_seconds >= 0);

-- ============================================================================
-- AUDIT LOGGING IMPLEMENTATION
-- ============================================================================

-- Create audit log table for financial transactions
CREATE TABLE IF NOT EXISTS audit_log (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    table_name TEXT NOT NULL,
    operation TEXT NOT NULL,
    user_id UUID REFERENCES auth.users(id),
    record_id UUID NOT NULL,
    old_data JSONB,
    new_data JSONB,
    ip_address INET,
    user_agent TEXT,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Create indexes for audit log
CREATE INDEX IF NOT EXISTS idx_audit_log_table_operation ON audit_log(table_name, operation);
CREATE INDEX IF NOT EXISTS idx_audit_log_user_date ON audit_log(user_id, created_at);
CREATE INDEX IF NOT EXISTS idx_audit_log_record ON audit_log(record_id);

-- Enable RLS on audit log
ALTER TABLE audit_log ENABLE ROW LEVEL SECURITY;

-- Only admins can access audit logs
CREATE POLICY "Admin only audit log access" ON audit_log 
    FOR ALL USING (
        EXISTS (
            SELECT 1 FROM users 
            WHERE id = auth.uid() 
            AND role IN ('admin', 'superadmin')
        )
    );

-- Create audit function
CREATE OR REPLACE FUNCTION audit_trigger() RETURNS TRIGGER AS $$
BEGIN
    IF TG_OP = 'DELETE' THEN
        INSERT INTO audit_log (table_name, operation, user_id, record_id, old_data)
        VALUES (TG_TABLE_NAME, TG_OP, auth.uid(), OLD.id, to_jsonb(OLD));
        RETURN OLD;
    ELSIF TG_OP = 'UPDATE' THEN
        INSERT INTO audit_log (table_name, operation, user_id, record_id, old_data, new_data)
        VALUES (TG_TABLE_NAME, TG_OP, auth.uid(), NEW.id, to_jsonb(OLD), to_jsonb(NEW));
        RETURN NEW;
    ELSIF TG_OP = 'INSERT' THEN
        INSERT INTO audit_log (table_name, operation, user_id, record_id, new_data)
        VALUES (TG_TABLE_NAME, TG_OP, auth.uid(), NEW.id, to_jsonb(NEW));
        RETURN NEW;
    END IF;
    RETURN NULL;
END;
$$ LANGUAGE plpgsql;

-- Add audit triggers to critical financial tables
CREATE TRIGGER audit_orders_trigger
    AFTER INSERT OR UPDATE OR DELETE ON orders
    FOR EACH ROW EXECUTE FUNCTION audit_trigger();

CREATE TRIGGER audit_commissions_trigger
    AFTER INSERT OR UPDATE OR DELETE ON commissions
    FOR EACH ROW EXECUTE FUNCTION audit_trigger();

CREATE TRIGGER audit_affiliate_payouts_trigger
    AFTER INSERT OR UPDATE OR DELETE ON affiliate_payouts
    FOR EACH ROW EXECUTE FUNCTION audit_trigger();

CREATE TRIGGER audit_users_trigger
    AFTER INSERT OR UPDATE OR DELETE ON users
    FOR EACH ROW EXECUTE FUNCTION audit_trigger();

-- ============================================================================
-- FUNCTION SECURITY IMPROVEMENTS
-- ============================================================================

-- Add input validation to affiliate functions
CREATE OR REPLACE FUNCTION increment_affiliate_clicks(p_tracking_code TEXT)
RETURNS VOID AS $$
BEGIN
    -- Input validation
    IF p_tracking_code IS NULL OR LENGTH(p_tracking_code) = 0 THEN
        RAISE EXCEPTION 'Tracking code cannot be null or empty';
    END IF;
    
    IF LENGTH(p_tracking_code) > 50 THEN
        RAISE EXCEPTION 'Tracking code too long';
    END IF;
    
    -- Rate limiting: Max 10 clicks per minute per tracking code
    IF (
        SELECT COUNT(*) FROM click_tracking 
        WHERE tracking_code = p_tracking_code 
        AND clicked_at > NOW() - INTERVAL '1 minute'
    ) >= 10 THEN
        RAISE EXCEPTION 'Rate limit exceeded for tracking code';
    END IF;
    
    -- Update click count
    UPDATE affiliate_links 
    SET clicks = clicks + 1, updated_at = NOW()
    WHERE tracking_code = p_tracking_code;
    
    -- Log the function call
    INSERT INTO audit_log (table_name, operation, user_id, record_id, new_data)
    SELECT 'affiliate_links', 'CLICK_INCREMENT', auth.uid(), id, 
           jsonb_build_object('tracking_code', p_tracking_code, 'timestamp', NOW())
    FROM affiliate_links WHERE tracking_code = p_tracking_code;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Add input validation to earnings update function
CREATE OR REPLACE FUNCTION update_affiliate_earnings(p_affiliate_id UUID, p_amount DECIMAL)
RETURNS VOID AS $$
BEGIN
    -- Input validation
    IF p_affiliate_id IS NULL THEN
        RAISE EXCEPTION 'Affiliate ID cannot be null';
    END IF;
    
    IF p_amount IS NULL OR p_amount <= 0 THEN
        RAISE EXCEPTION 'Amount must be positive';
    END IF;
    
    IF p_amount > 1000000 THEN -- Sanity check: max $10,000 commission
        RAISE EXCEPTION 'Amount exceeds maximum allowed commission';
    END IF;
    
    -- Verify affiliate exists and is approved
    IF NOT EXISTS (
        SELECT 1 FROM affiliates 
        WHERE id = p_affiliate_id 
        AND application_status = 'approved'
    ) THEN
        RAISE EXCEPTION 'Invalid or unapproved affiliate ID';
    END IF;
    
    -- Update earnings
    UPDATE affiliates 
    SET pending_payouts = pending_payouts + p_amount,
        updated_at = NOW()
    WHERE id = p_affiliate_id;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- ============================================================================
-- CRITICAL PERFORMANCE INDEXES
-- ============================================================================

-- Add critical missing indexes
CREATE INDEX CONCURRENTLY IF NOT EXISTS idx_orders_user_status 
    ON orders(user_id, payment_status, created_at);

CREATE INDEX CONCURRENTLY IF NOT EXISTS idx_commissions_affiliate_status 
    ON commissions(affiliate_id, status, created_at);

CREATE INDEX CONCURRENTLY IF NOT EXISTS idx_enrollments_user_course 
    ON enrollments(user_id, course_id, status);

CREATE INDEX CONCURRENTLY IF NOT EXISTS idx_lesson_progress_enrollment 
    ON lesson_progress(enrollment_id, completed);

CREATE INDEX CONCURRENTLY IF NOT EXISTS idx_click_tracking_code_date 
    ON click_tracking(tracking_code, clicked_at);

-- ============================================================================
-- DEPLOYMENT VERIFICATION
-- ============================================================================

-- Function to verify all critical fixes are applied
CREATE OR REPLACE FUNCTION verify_security_fixes()
RETURNS TABLE (
    check_name TEXT,
    status TEXT,
    details TEXT
) AS $$
BEGIN
    -- Check if RLS policies exist for critical tables
    RETURN QUERY
    SELECT 
        'RLS_POLICIES_ORDERS'::TEXT,
        CASE WHEN COUNT(*) >= 2 THEN 'PASS'::TEXT ELSE 'FAIL'::TEXT END,
        'Found ' || COUNT(*) || ' policies for orders table'::TEXT
    FROM pg_policies WHERE tablename = 'orders';
    
    RETURN QUERY
    SELECT 
        'RLS_POLICIES_COMMISSIONS'::TEXT,
        CASE WHEN COUNT(*) >= 2 THEN 'PASS'::TEXT ELSE 'FAIL'::TEXT END,
        'Found ' || COUNT(*) || ' policies for commissions table'::TEXT
    FROM pg_policies WHERE tablename = 'commissions';
    
    RETURN QUERY
    SELECT 
        'RLS_POLICIES_AFFILIATE_PAYOUTS'::TEXT,
        CASE WHEN COUNT(*) >= 3 THEN 'PASS'::TEXT ELSE 'FAIL'::TEXT END,
        'Found ' || COUNT(*) || ' policies for affiliate_payouts table'::TEXT
    FROM pg_policies WHERE tablename = 'affiliate_payouts';
    
    -- Check if audit table exists
    RETURN QUERY
    SELECT 
        'AUDIT_TABLE_EXISTS'::TEXT,
        CASE WHEN EXISTS (SELECT 1 FROM information_schema.tables WHERE table_name = 'audit_log') 
             THEN 'PASS'::TEXT ELSE 'FAIL'::TEXT END,
        'Audit log table creation status'::TEXT;
    
    -- Check if constraints are added
    RETURN QUERY
    SELECT 
        'FINANCIAL_CONSTRAINTS'::TEXT,
        CASE WHEN COUNT(*) >= 3 THEN 'PASS'::TEXT ELSE 'FAIL'::TEXT END,
        'Found ' || COUNT(*) || ' financial constraints'::TEXT
    FROM information_schema.check_constraints 
    WHERE constraint_name LIKE '%positive%' OR constraint_name LIKE '%valid%';
    
END;
$$ LANGUAGE plpgsql;

-- ============================================================================
-- IMMEDIATE DEPLOYMENT NOTES
-- ============================================================================

/*
CRITICAL DEPLOYMENT INSTRUCTIONS:

1. BACKUP DATABASE BEFORE RUNNING THIS MIGRATION
2. Run during low-traffic period
3. Monitor for any RLS policy conflicts
4. Verify with: SELECT * FROM verify_security_fixes();
5. Test all major user flows after deployment
6. Monitor error logs for access denied issues

EXPECTED IMPACT:
- All API routes using admin client will need proper authorization
- Some queries may temporarily fail until app code is updated
- Performance may improve due to new indexes
- All financial data will be properly secured

POST-DEPLOYMENT ACTIONS:
1. Update application code to handle new RLS policies
2. Test affiliate dashboard functionality
3. Verify course content access for enrolled users
4. Check admin panel functionality
5. Monitor audit log for suspicious activity
*/

-- End of Critical Security Fixes

-- End of 20250802_critical_security_fixes.sql


-- ============================================================
-- 20250802_AFFILIATE_ENHANCEMENTS.SQL
-- ============================================================

-- Affiliate system enhancements
-- Add missing tables and functions for complete affiliate functionality

-- Payout status enum
CREATE TYPE payout_status AS ENUM ('pending', 'processing', 'completed', 'failed');

-- Affiliate payouts table
CREATE TABLE affiliate_payouts (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    affiliate_id UUID NOT NULL REFERENCES affiliates(id) ON DELETE CASCADE,
    amount DECIMAL(10,2) NOT NULL,
    status payout_status NOT NULL DEFAULT 'pending',
    bank_name TEXT NOT NULL,
    account_number TEXT NOT NULL,
    account_name TEXT NOT NULL,
    paystack_transfer_code TEXT,
    paystack_transfer_id TEXT,
    failure_reason TEXT,
    notes TEXT,
    requested_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    processed_at TIMESTAMP WITH TIME ZONE,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Create indexes for affiliate payouts
CREATE INDEX idx_affiliate_payouts_affiliate ON affiliate_payouts(affiliate_id);
CREATE INDEX idx_affiliate_payouts_status ON affiliate_payouts(status);
CREATE INDEX idx_affiliate_payouts_requested ON affiliate_payouts(requested_at);

-- Add RLS for affiliate payouts
ALTER TABLE affiliate_payouts ENABLE ROW LEVEL SECURITY;

-- Affiliates can view their own payouts
CREATE POLICY "Affiliates can view own payouts" ON affiliate_payouts 
    FOR SELECT USING (
        affiliate_id IN (
            SELECT id FROM affiliates WHERE user_id = auth.uid()
        )
    );

-- Function to increment affiliate link clicks
CREATE OR REPLACE FUNCTION increment_affiliate_clicks(p_tracking_code TEXT)
RETURNS VOID AS $$
BEGIN
    UPDATE affiliate_links 
    SET clicks = clicks + 1, updated_at = NOW()
    WHERE tracking_code = p_tracking_code;
END;
$$ LANGUAGE plpgsql;

-- Function to increment affiliate link conversions
CREATE OR REPLACE FUNCTION increment_affiliate_conversions(p_tracking_code TEXT, p_earnings DECIMAL)
RETURNS VOID AS $$
BEGIN
    UPDATE affiliate_links 
    SET conversions = conversions + 1, 
        earnings = earnings + p_earnings,
        updated_at = NOW()
    WHERE tracking_code = p_tracking_code;
END;
$$ LANGUAGE plpgsql;

-- Function to update affiliate earnings
CREATE OR REPLACE FUNCTION update_affiliate_earnings(p_affiliate_id UUID, p_amount DECIMAL)
RETURNS VOID AS $$
BEGIN
    UPDATE affiliates 
    SET pending_payouts = pending_payouts + p_amount,
        updated_at = NOW()
    WHERE id = p_affiliate_id;
END;
$$ LANGUAGE plpgsql;

-- Function to process affiliate commission
CREATE OR REPLACE FUNCTION process_affiliate_commission()
RETURNS TRIGGER AS $$
DECLARE
    affiliate_record RECORD;
    commission_amount DECIMAL(10,2);
    commission_percentage INTEGER;
BEGIN
    -- Only process when order is completed
    IF NEW.payment_status = 'completed' AND (OLD.payment_status IS NULL OR OLD.payment_status != 'completed') THEN
        -- Check if order has affiliate attribution
        IF NEW.affiliate_id IS NOT NULL THEN
            -- Get affiliate and course information for each order item
            FOR affiliate_record IN 
                SELECT 
                    oi.course_id,
                    oi.price,
                    c.affiliate_commission_percentage,
                    NEW.affiliate_id as affiliate_id
                FROM order_items oi
                JOIN courses c ON oi.course_id = c.id
                WHERE oi.order_id = NEW.id
            LOOP
                commission_percentage := affiliate_record.affiliate_commission_percentage;
                commission_amount := (affiliate_record.price * commission_percentage) / 100;
                
                -- Create commission record
                INSERT INTO commissions (
                    affiliate_id,
                    order_id,
                    course_id,
                    amount,
                    percentage,
                    status
                ) VALUES (
                    affiliate_record.affiliate_id,
                    NEW.id,
                    affiliate_record.course_id,
                    commission_amount,
                    commission_percentage,
                    'pending'
                );
                
                -- Update affiliate pending earnings
                PERFORM update_affiliate_earnings(affiliate_record.affiliate_id, commission_amount);
            END LOOP;
        END IF;
    END IF;
    
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- Trigger to automatically process commissions when order is completed
CREATE TRIGGER process_commission_trigger
    AFTER UPDATE ON orders
    FOR EACH ROW 
    EXECUTE FUNCTION process_affiliate_commission();

-- Function to calculate affiliate stats
CREATE OR REPLACE FUNCTION get_affiliate_stats(p_affiliate_id UUID)
RETURNS TABLE (
    total_clicks BIGINT,
    total_conversions BIGINT,
    total_earnings DECIMAL(10,2),
    pending_earnings DECIMAL(10,2),
    clicks_this_month BIGINT,
    earnings_this_month DECIMAL(10,2)
) AS $$
BEGIN
    RETURN QUERY
    SELECT 
        -- Total clicks
        COALESCE(SUM(al.clicks), 0)::BIGINT as total_clicks,
        -- Total conversions
        COALESCE(SUM(al.conversions), 0)::BIGINT as total_conversions,
        -- Total earnings
        COALESCE(SUM(al.earnings), 0) as total_earnings,
        -- Pending earnings
        COALESCE(
            (SELECT SUM(amount) FROM commissions WHERE affiliate_id = p_affiliate_id AND status = 'pending'), 
            0
        ) as pending_earnings,
        -- Clicks this month
        COALESCE(
            (SELECT COUNT(*) FROM click_tracking ct 
             JOIN affiliate_links al2 ON ct.tracking_code = al2.tracking_code 
             WHERE al2.affiliate_id = p_affiliate_id 
             AND ct.clicked_at >= date_trunc('month', CURRENT_DATE)), 
            0
        )::BIGINT as clicks_this_month,
        -- Earnings this month
        COALESCE(
            (SELECT SUM(amount) FROM commissions 
             WHERE affiliate_id = p_affiliate_id 
             AND created_at >= date_trunc('month', CURRENT_DATE)), 
            0
        ) as earnings_this_month
    FROM affiliate_links al
    WHERE al.affiliate_id = p_affiliate_id;
END;
$$ LANGUAGE plpgsql;

-- Update existing affiliate links to ensure they have proper structure
-- Add any missing columns if they don't exist (this is safe to run multiple times)
DO $$ 
BEGIN
    -- Add clicks column if it doesn't exist
    IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name = 'affiliate_links' AND column_name = 'clicks') THEN
        ALTER TABLE affiliate_links ADD COLUMN clicks INTEGER DEFAULT 0;
    END IF;
    
    -- Add conversions column if it doesn't exist  
    IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name = 'affiliate_links' AND column_name = 'conversions') THEN
        ALTER TABLE affiliate_links ADD COLUMN conversions INTEGER DEFAULT 0;
    END IF;
    
    -- Add earnings column if it doesn't exist
    IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name = 'affiliate_links' AND column_name = 'earnings') THEN
        ALTER TABLE affiliate_links ADD COLUMN earnings DECIMAL(10,2) DEFAULT 0;
    END IF;
END $$;

-- Create tracking code index if it doesn't exist
DO $$
BEGIN
    IF NOT EXISTS (SELECT 1 FROM pg_class c JOIN pg_namespace n ON n.oid = c.relnamespace WHERE c.relname = 'idx_affiliate_links_tracking' AND n.nspname = 'public') THEN
        CREATE INDEX idx_affiliate_links_tracking ON affiliate_links(tracking_code);
    END IF;
END $$;

-- End of 20250802_affiliate_enhancements.sql


-- ============================================================
-- 20250802_PAYMENT_SECURITY_FIXES.SQL
-- ============================================================

-- Payment Security Enhancement Tables
-- Migration for critical payment security fixes

-- 1. Webhook events table for idempotency and replay protection
CREATE TABLE IF NOT EXISTS webhook_events (
    id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
    event_id TEXT NOT NULL UNIQUE,
    event_type TEXT NOT NULL,
    reference TEXT,
    processed_at TIMESTAMPTZ DEFAULT NOW(),
    raw_payload JSONB,
    created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Index for fast webhook event lookups
CREATE INDEX IF NOT EXISTS idx_webhook_events_event_id ON webhook_events(event_id);
CREATE INDEX IF NOT EXISTS idx_webhook_events_reference ON webhook_events(reference);
CREATE INDEX IF NOT EXISTS idx_webhook_events_processed_at ON webhook_events(processed_at);

-- 2. Distributed locks table for race condition prevention
CREATE TABLE IF NOT EXISTS distributed_locks (
    id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
    lock_key TEXT NOT NULL UNIQUE,
    lock_id TEXT NOT NULL,
    expires_at TIMESTAMPTZ NOT NULL,
    created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Index for lock management
CREATE INDEX IF NOT EXISTS idx_distributed_locks_key ON distributed_locks(lock_key);
CREATE INDEX IF NOT EXISTS idx_distributed_locks_expires ON distributed_locks(expires_at);

-- 3. Customer authorizations table for secure authorization tracking
CREATE TABLE IF NOT EXISTS customer_authorizations (
    id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
    authorization_code TEXT NOT NULL,
    customer_email TEXT NOT NULL,
    customer_code TEXT,
    status TEXT DEFAULT 'active' CHECK (status IN ('active', 'inactive', 'expired')),
    card_last4 TEXT,
    card_type TEXT,
    bank TEXT,
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- Indexes for authorization validation
CREATE INDEX IF NOT EXISTS idx_customer_auth_code ON customer_authorizations(authorization_code);
CREATE INDEX IF NOT EXISTS idx_customer_auth_email ON customer_authorizations(customer_email);
CREATE INDEX IF NOT EXISTS idx_customer_auth_status ON customer_authorizations(status);

-- 4. Payment audit log for comprehensive tracking
CREATE TABLE IF NOT EXISTS payment_audit_log (
    id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
    email TEXT NOT NULL,
    amount DECIMAL(15,2) NOT NULL,
    ip_address INET,
    user_agent TEXT,
    course_id TEXT,
    reference TEXT,
    status TEXT NOT NULL CHECK (status IN ('success', 'failed', 'pending')),
    fraud_score INTEGER,
    fraud_factors TEXT[],
    country_code TEXT,
    created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Indexes for fraud analysis and audit
CREATE INDEX IF NOT EXISTS idx_payment_audit_email ON payment_audit_log(email);
CREATE INDEX IF NOT EXISTS idx_payment_audit_ip ON payment_audit_log(ip_address);
CREATE INDEX IF NOT EXISTS idx_payment_audit_created ON payment_audit_log(created_at);
CREATE INDEX IF NOT EXISTS idx_payment_audit_status ON payment_audit_log(status);
CREATE INDEX IF NOT EXISTS idx_payment_audit_reference ON payment_audit_log(reference);

-- 5. IP blacklist table for fraud prevention
CREATE TABLE IF NOT EXISTS ip_blacklist (
    id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
    ip_address INET NOT NULL UNIQUE,
    reason TEXT NOT NULL,
    added_by TEXT NOT NULL,
    is_active BOOLEAN DEFAULT TRUE,
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- Index for IP blacklist checks
CREATE INDEX IF NOT EXISTS idx_ip_blacklist_ip ON ip_blacklist(ip_address);
CREATE INDEX IF NOT EXISTS idx_ip_blacklist_active ON ip_blacklist(is_active);

-- 6. Security audit log for general security events
CREATE TABLE IF NOT EXISTS security_audit_log (
    id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
    event_type TEXT NOT NULL,
    user_ip INET,
    user_agent TEXT,
    user_email TEXT,
    details JSONB,
    severity TEXT DEFAULT 'info' CHECK (severity IN ('info', 'warning', 'error', 'critical')),
    timestamp TIMESTAMPTZ DEFAULT NOW()
);

-- Indexes for security audit
CREATE INDEX IF NOT EXISTS idx_security_audit_type ON security_audit_log(event_type);
CREATE INDEX IF NOT EXISTS idx_security_audit_ip ON security_audit_log(user_ip);
CREATE INDEX IF NOT EXISTS idx_security_audit_timestamp ON security_audit_log(timestamp);
CREATE INDEX IF NOT EXISTS idx_security_audit_severity ON security_audit_log(severity);

-- 7. Affiliate attributions table for tracking attribution security
CREATE TABLE IF NOT EXISTS affiliate_attributions (
    id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
    order_id UUID REFERENCES orders(id),
    affiliate_id UUID REFERENCES affiliates(id),
    attribution_method TEXT NOT NULL CHECK (attribution_method IN ('cookie', 'account', 'direct')),
    tracking_code TEXT,
    ip_address INET,
    user_agent TEXT,
    timestamp TIMESTAMPTZ DEFAULT NOW()
);

-- Indexes for affiliate attribution tracking
CREATE INDEX IF NOT EXISTS idx_affiliate_attr_order ON affiliate_attributions(order_id);
CREATE INDEX IF NOT EXISTS idx_affiliate_attr_affiliate ON affiliate_attributions(affiliate_id);
CREATE INDEX IF NOT EXISTS idx_affiliate_attr_method ON affiliate_attributions(attribution_method);

-- 8. Charge history table for authorization abuse prevention
CREATE TABLE IF NOT EXISTS charge_history (
    id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
    authorization_code TEXT NOT NULL,
    customer_email TEXT NOT NULL,
    amount DECIMAL(15,2) NOT NULL,
    reference TEXT NOT NULL,
    status TEXT NOT NULL,
    gateway_response TEXT,
    created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Indexes for charge history analysis
CREATE INDEX IF NOT EXISTS idx_charge_history_auth ON charge_history(authorization_code);
CREATE INDEX IF NOT EXISTS idx_charge_history_email ON charge_history(customer_email);
CREATE INDEX IF NOT EXISTS idx_charge_history_created ON charge_history(created_at);

-- Row Level Security (RLS) Policies
ALTER TABLE webhook_events ENABLE ROW LEVEL SECURITY;
ALTER TABLE distributed_locks ENABLE ROW LEVEL SECURITY;
ALTER TABLE customer_authorizations ENABLE ROW LEVEL SECURITY;
ALTER TABLE payment_audit_log ENABLE ROW LEVEL SECURITY;
ALTER TABLE ip_blacklist ENABLE ROW LEVEL SECURITY;
ALTER TABLE security_audit_log ENABLE ROW LEVEL SECURITY;
ALTER TABLE affiliate_attributions ENABLE ROW LEVEL SECURITY;
ALTER TABLE charge_history ENABLE ROW LEVEL SECURITY;

-- Only service role can access these security tables
CREATE POLICY "Service role only" ON webhook_events FOR ALL USING (auth.role() = 'service_role');
CREATE POLICY "Service role only" ON distributed_locks FOR ALL USING (auth.role() = 'service_role');
CREATE POLICY "Service role only" ON customer_authorizations FOR ALL USING (auth.role() = 'service_role');
CREATE POLICY "Service role only" ON payment_audit_log FOR ALL USING (auth.role() = 'service_role');
CREATE POLICY "Service role only" ON ip_blacklist FOR ALL USING (auth.role() = 'service_role');
CREATE POLICY "Service role only" ON security_audit_log FOR ALL USING (auth.role() = 'service_role');
CREATE POLICY "Service role only" ON affiliate_attributions FOR ALL USING (auth.role() = 'service_role');
CREATE POLICY "Service role only" ON charge_history FOR ALL USING (auth.role() = 'service_role');

-- Stored procedures for fraud detection
CREATE OR REPLACE FUNCTION get_course_fraud_stats(course_id TEXT)
RETURNS TABLE(chargeback_rate DECIMAL) AS $$
BEGIN
    RETURN QUERY
    SELECT 
        CASE 
            WHEN COUNT(*) = 0 THEN 0::DECIMAL
            ELSE COUNT(*) FILTER (WHERE status = 'chargeback')::DECIMAL / COUNT(*)::DECIMAL
        END as chargeback_rate
    FROM payment_audit_log 
    WHERE payment_audit_log.course_id = get_course_fraud_stats.course_id
    AND created_at >= NOW() - INTERVAL '30 days';
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Function to clean up expired locks
CREATE OR REPLACE FUNCTION cleanup_expired_locks()
RETURNS INTEGER AS $$
DECLARE
    deleted_count INTEGER;
BEGIN
    DELETE FROM distributed_locks 
    WHERE expires_at < NOW();
    
    GET DIAGNOSTICS deleted_count = ROW_COUNT;
    RETURN deleted_count;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Function to get affiliate from tracking code (security enhanced)
CREATE OR REPLACE FUNCTION get_affiliate_from_secure_tracking_code(tracking_code TEXT)
RETURNS UUID AS $$
DECLARE
    affiliate_uuid UUID;
    actual_code TEXT;
BEGIN
    -- Extract the code part before the signature
    actual_code := split_part(tracking_code, '.', 1);
    
    SELECT affiliate_id INTO affiliate_uuid
    FROM affiliate_links 
    WHERE affiliate_links.tracking_code = actual_code
    LIMIT 1;
    
    RETURN affiliate_uuid;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Trigger to automatically update updated_at timestamps
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = NOW();
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER update_customer_authorizations_updated_at
    BEFORE UPDATE ON customer_authorizations
    FOR EACH ROW
    EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_ip_blacklist_updated_at
    BEFORE UPDATE ON ip_blacklist
    FOR EACH ROW
    EXECUTE FUNCTION update_updated_at_column();

-- Grant necessary permissions to authenticated and service roles
GRANT SELECT, INSERT, UPDATE, DELETE ON ALL TABLES IN SCHEMA public TO service_role;
GRANT EXECUTE ON ALL FUNCTIONS IN SCHEMA public TO service_role;

-- Comments for documentation
COMMENT ON TABLE webhook_events IS 'Stores webhook events for idempotency and replay attack prevention';
COMMENT ON TABLE distributed_locks IS 'Implements distributed locking to prevent race conditions in payment processing';
COMMENT ON TABLE customer_authorizations IS 'Tracks customer payment authorizations for security validation';
COMMENT ON TABLE payment_audit_log IS 'Comprehensive audit log for all payment attempts and fraud analysis';
COMMENT ON TABLE ip_blacklist IS 'Blacklisted IP addresses for fraud prevention';
COMMENT ON TABLE security_audit_log IS 'General security events and incidents';
COMMENT ON TABLE affiliate_attributions IS 'Tracks affiliate attribution for commission security';
COMMENT ON TABLE charge_history IS 'History of authorization charges for abuse prevention';

-- Create initial admin user for security management (optional)
-- INSERT INTO ip_blacklist (ip_address, reason, added_by, is_active) 
-- VALUES ('0.0.0.0', 'Test blacklist entry', 'system', false);

COMMIT;

-- End of 20250802_payment_security_fixes.sql


-- ============================================================
-- 20250802_EMAIL_COMPLIANCE_GDPR.SQL
-- ============================================================

-- Email Compliance and GDPR Consent Management System
-- This migration creates tables for managing user consent and email compliance
-- Complies with GDPR Articles 6, 7, 15, and 30

-- Enable Row Level Security
ALTER DEFAULT PRIVILEGES REVOKE EXECUTE ON FUNCTIONS FROM public;

-- Create consent_records table for storing user consent data
CREATE TABLE IF NOT EXISTS consent_records (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    email TEXT NOT NULL,
    consent_type TEXT NOT NULL CHECK (consent_type IN ('explicit', 'implied', 'legitimate_interest')),
    consent_source TEXT NOT NULL CHECK (consent_source IN ('signup_form', 'checkout', 'manual_import', 'newsletter_signup')),
    consent_timestamp TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT NOW(),
    ip_address TEXT NOT NULL,
    user_agent TEXT NOT NULL,
    double_optin_confirmed BOOLEAN NOT NULL DEFAULT FALSE,
    double_optin_token TEXT,
    double_optin_timestamp TIMESTAMP WITH TIME ZONE,
    withdrawal_timestamp TIMESTAMP WITH TIME ZONE,
    privacy_policy_version TEXT NOT NULL DEFAULT '2025-01-01',
    legal_basis TEXT NOT NULL CHECK (legal_basis IN ('consent', 'contract', 'legitimate_interest')),
    marketing_consent BOOLEAN NOT NULL DEFAULT FALSE,
    data_processing_consent BOOLEAN NOT NULL DEFAULT FALSE,
    consent_language TEXT NOT NULL DEFAULT 'en',
    country TEXT,
    is_active BOOLEAN NOT NULL DEFAULT TRUE,
    last_updated TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT NOW(),
    created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT NOW(),
    
    -- Indexes for performance
    CONSTRAINT unique_active_consent_per_email UNIQUE (email, is_active) DEFERRABLE INITIALLY DEFERRED
);

-- Create pending_consents table for double opt-in process
CREATE TABLE IF NOT EXISTS pending_consents (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    email TEXT NOT NULL,
    token TEXT NOT NULL UNIQUE,
    consent_source TEXT NOT NULL,
    timestamp TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT NOW(),
    expires_at TIMESTAMP WITH TIME ZONE NOT NULL,
    ip_address TEXT NOT NULL,
    user_agent TEXT NOT NULL,
    privacy_policy_version TEXT NOT NULL DEFAULT '2025-01-01',
    is_used BOOLEAN NOT NULL DEFAULT FALSE,
    created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT NOW()
);

-- Create consent_audit_log table for GDPR compliance audit trail
CREATE TABLE IF NOT EXISTS consent_audit_log (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    action TEXT NOT NULL,
    email TEXT NOT NULL,
    timestamp TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT NOW(),
    details JSONB,
    ip_address TEXT,
    user_agent TEXT,
    created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT NOW()
);

-- Create email_audit_log table for email sending audit
CREATE TABLE IF NOT EXISTS email_audit_log (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    action TEXT NOT NULL CHECK (action IN ('sent', 'opened', 'clicked', 'unsubscribed', 'bounced', 'complained')),
    email TEXT NOT NULL,
    template_id TEXT,
    subject TEXT,
    consent_verified BOOLEAN NOT NULL DEFAULT FALSE,
    legal_basis TEXT CHECK (legal_basis IN ('consent', 'contract', 'legitimate_interest')),
    ip_address TEXT,
    user_agent TEXT,
    brevo_message_id TEXT,
    timestamp TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT NOW(),
    created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT NOW()
);

-- Create unsubscribe_requests table for CAN-SPAM compliance
CREATE TABLE IF NOT EXISTS unsubscribe_requests (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    email TEXT NOT NULL,
    reason TEXT,
    timestamp TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT NOW(),
    processed_immediately BOOLEAN NOT NULL DEFAULT TRUE,
    compliance_deadline TIMESTAMP WITH TIME ZONE NOT NULL,
    confirmation_sent BOOLEAN NOT NULL DEFAULT FALSE,
    processing_complete BOOLEAN NOT NULL DEFAULT FALSE,
    ip_address TEXT,
    user_agent TEXT,
    created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT NOW()
);

-- Create data_subject_requests table for GDPR data subject rights
CREATE TABLE IF NOT EXISTS data_subject_requests (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    email TEXT NOT NULL,
    request_type TEXT NOT NULL CHECK (request_type IN ('access', 'rectification', 'erasure', 'portability', 'objection')),
    status TEXT NOT NULL DEFAULT 'pending' CHECK (status IN ('pending', 'processing', 'completed', 'rejected')),
    request_details JSONB,
    verification_token TEXT,
    verified_at TIMESTAMP WITH TIME ZONE,
    deadline TIMESTAMP WITH TIME ZONE NOT NULL,
    completed_at TIMESTAMP WITH TIME ZONE,
    rejection_reason TEXT,
    ip_address TEXT,
    user_agent TEXT,
    created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT NOW()
);

-- Create indexes for performance
CREATE INDEX IF NOT EXISTS idx_consent_records_email ON consent_records(email);
CREATE INDEX IF NOT EXISTS idx_consent_records_active ON consent_records(email, is_active) WHERE is_active = TRUE;
CREATE INDEX IF NOT EXISTS idx_consent_records_timestamp ON consent_records(consent_timestamp);
CREATE INDEX IF NOT EXISTS idx_consent_records_marketing ON consent_records(email, marketing_consent, is_active);

CREATE INDEX IF NOT EXISTS idx_pending_consents_token ON pending_consents(token);
CREATE INDEX IF NOT EXISTS idx_pending_consents_email ON pending_consents(email);
CREATE INDEX IF NOT EXISTS idx_pending_consents_expires ON pending_consents(expires_at);

CREATE INDEX IF NOT EXISTS idx_consent_audit_email ON consent_audit_log(email);
CREATE INDEX IF NOT EXISTS idx_consent_audit_timestamp ON consent_audit_log(timestamp);
CREATE INDEX IF NOT EXISTS idx_consent_audit_action ON consent_audit_log(action);

CREATE INDEX IF NOT EXISTS idx_email_audit_email ON email_audit_log(email);
CREATE INDEX IF NOT EXISTS idx_email_audit_timestamp ON email_audit_log(timestamp);
CREATE INDEX IF NOT EXISTS idx_email_audit_action ON email_audit_log(action);

CREATE INDEX IF NOT EXISTS idx_unsubscribe_email ON unsubscribe_requests(email);
CREATE INDEX IF NOT EXISTS idx_unsubscribe_timestamp ON unsubscribe_requests(timestamp);
CREATE INDEX IF NOT EXISTS idx_unsubscribe_deadline ON unsubscribe_requests(compliance_deadline);

CREATE INDEX IF NOT EXISTS idx_data_subject_email ON data_subject_requests(email);
CREATE INDEX IF NOT EXISTS idx_data_subject_status ON data_subject_requests(status);
CREATE INDEX IF NOT EXISTS idx_data_subject_deadline ON data_subject_requests(deadline);

-- Create function to automatically update last_updated timestamp
CREATE OR REPLACE FUNCTION update_last_updated()
RETURNS TRIGGER AS $$
BEGIN
    NEW.last_updated = NOW();
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- Create triggers for automatic timestamp updates
CREATE TRIGGER update_consent_records_last_updated
    BEFORE UPDATE ON consent_records
    FOR EACH ROW
    EXECUTE FUNCTION update_last_updated();

CREATE TRIGGER update_data_subject_requests_updated
    BEFORE UPDATE ON data_subject_requests
    FOR EACH ROW
    EXECUTE FUNCTION update_last_updated();

-- Create function to automatically expire old pending consents
CREATE OR REPLACE FUNCTION cleanup_expired_pending_consents()
RETURNS void AS $$
BEGIN
    DELETE FROM pending_consents 
    WHERE expires_at < NOW() - INTERVAL '7 days';
END;
$$ LANGUAGE plpgsql;

-- Create function to generate compliance report
CREATE OR REPLACE FUNCTION generate_compliance_metrics(
    start_date TIMESTAMP WITH TIME ZONE DEFAULT NOW() - INTERVAL '30 days',
    end_date TIMESTAMP WITH TIME ZONE DEFAULT NOW()
)
RETURNS TABLE (
    metric TEXT,
    value BIGINT,
    description TEXT
) AS $$
BEGIN
    RETURN QUERY
    SELECT 'total_consents'::TEXT, 
           COUNT(*)::BIGINT, 
           'Total consent records created'::TEXT
    FROM consent_records 
    WHERE consent_timestamp BETWEEN start_date AND end_date
    
    UNION ALL
    
    SELECT 'explicit_consents'::TEXT, 
           COUNT(*)::BIGINT, 
           'Explicit consents with double opt-in'::TEXT
    FROM consent_records 
    WHERE consent_type = 'explicit' 
    AND double_optin_confirmed = TRUE
    AND consent_timestamp BETWEEN start_date AND end_date
    
    UNION ALL
    
    SELECT 'withdrawn_consents'::TEXT, 
           COUNT(*)::BIGINT, 
           'Consents withdrawn by users'::TEXT
    FROM consent_records 
    WHERE withdrawal_timestamp BETWEEN start_date AND end_date
    
    UNION ALL
    
    SELECT 'active_marketing_consents'::TEXT, 
           COUNT(*)::BIGINT, 
           'Currently active marketing consents'::TEXT
    FROM consent_records 
    WHERE is_active = TRUE 
    AND marketing_consent = TRUE 
    AND withdrawal_timestamp IS NULL
    
    UNION ALL
    
    SELECT 'data_subject_requests'::TEXT, 
           COUNT(*)::BIGINT, 
           'GDPR data subject requests'::TEXT
    FROM data_subject_requests 
    WHERE created_at BETWEEN start_date AND end_date;
END;
$$ LANGUAGE plpgsql;

-- Row Level Security Policies

-- Enable RLS on all tables
ALTER TABLE consent_records ENABLE ROW LEVEL SECURITY;
ALTER TABLE pending_consents ENABLE ROW LEVEL SECURITY;
ALTER TABLE consent_audit_log ENABLE ROW LEVEL SECURITY;
ALTER TABLE email_audit_log ENABLE ROW LEVEL SECURITY;
ALTER TABLE unsubscribe_requests ENABLE ROW LEVEL SECURITY;
ALTER TABLE data_subject_requests ENABLE ROW LEVEL SECURITY;

-- Policies for consent_records (admin access only for full table, users can view their own)
CREATE POLICY "Users can view their own consent records" 
ON consent_records FOR SELECT 
USING (auth.jwt() ->> 'email' = email);

CREATE POLICY "Admins can view all consent records" 
ON consent_records FOR ALL 
USING (auth.jwt() ->> 'role' = 'admin');

CREATE POLICY "System can insert consent records" 
ON consent_records FOR INSERT 
WITH CHECK (true);

-- Policies for pending_consents (system access only)
CREATE POLICY "System can manage pending consents" 
ON pending_consents FOR ALL 
USING (true);

-- Policies for audit logs (admin read-only)
CREATE POLICY "Admins can view audit logs" 
ON consent_audit_log FOR SELECT 
USING (auth.jwt() ->> 'role' = 'admin');

CREATE POLICY "System can insert audit logs" 
ON consent_audit_log FOR INSERT 
WITH CHECK (true);

CREATE POLICY "Admins can view email audit logs" 
ON email_audit_log FOR SELECT 
USING (auth.jwt() ->> 'role' = 'admin');

CREATE POLICY "System can insert email audit logs" 
ON email_audit_log FOR INSERT 
WITH CHECK (true);

-- Policies for unsubscribe_requests
CREATE POLICY "Users can view their own unsubscribe requests" 
ON unsubscribe_requests FOR SELECT 
USING (auth.jwt() ->> 'email' = email);

CREATE POLICY "System can manage unsubscribe requests" 
ON unsubscribe_requests FOR ALL 
USING (true);

-- Policies for data_subject_requests
CREATE POLICY "Users can view their own data subject requests" 
ON data_subject_requests FOR SELECT 
USING (auth.jwt() ->> 'email' = email);

CREATE POLICY "Users can create data subject requests" 
ON data_subject_requests FOR INSERT 
WITH CHECK (auth.jwt() ->> 'email' = email);

CREATE POLICY "Admins can manage data subject requests" 
ON data_subject_requests FOR ALL 
USING (auth.jwt() ->> 'role' = 'admin');

-- Insert initial privacy policy version record
INSERT INTO consent_records (
    email, 
    consent_type, 
    consent_source, 
    ip_address, 
    user_agent, 
    privacy_policy_version, 
    legal_basis, 
    marketing_consent, 
    data_processing_consent,
    consent_language
) VALUES (
    'system@ibs.ng',
    'legitimate_interest',
    'manual_import',
    '127.0.0.1',
    'System/1.0',
    '2025-01-01',
    'legitimate_interest',
    FALSE,
    FALSE,
    'en'
) ON CONFLICT DO NOTHING;

-- Create a view for active consents (for easy querying)
CREATE OR REPLACE VIEW active_marketing_consents AS
SELECT 
    email,
    consent_type,
    consent_source,
    consent_timestamp,
    double_optin_confirmed,
    legal_basis,
    privacy_policy_version,
    consent_language,
    country
FROM consent_records
WHERE is_active = TRUE
AND marketing_consent = TRUE
AND withdrawal_timestamp IS NULL
AND (
    consent_type != 'explicit' OR 
    (consent_type = 'explicit' AND double_optin_confirmed = TRUE)
);

-- Grant necessary permissions
GRANT SELECT ON active_marketing_consents TO authenticated;
GRANT EXECUTE ON FUNCTION generate_compliance_metrics TO authenticated;
GRANT EXECUTE ON FUNCTION cleanup_expired_pending_consents TO authenticated;

-- Add comments for documentation
COMMENT ON TABLE consent_records IS 'GDPR-compliant storage of user consent records with full audit trail';
COMMENT ON TABLE pending_consents IS 'Temporary storage for double opt-in confirmation tokens';
COMMENT ON TABLE consent_audit_log IS 'Complete audit trail of all consent-related activities for GDPR compliance';
COMMENT ON TABLE email_audit_log IS 'Audit trail of all email sending activities for compliance monitoring';
COMMENT ON TABLE unsubscribe_requests IS 'CAN-SPAM compliant unsubscribe request tracking';
COMMENT ON TABLE data_subject_requests IS 'GDPR data subject rights requests (access, erasure, etc.)';

COMMENT ON FUNCTION generate_compliance_metrics IS 'Generate compliance metrics report for GDPR and marketing analytics';
COMMENT ON FUNCTION cleanup_expired_pending_consents IS 'Clean up expired pending consent records (run daily)';

COMMENT ON VIEW active_marketing_consents IS 'View of all valid marketing consents for email campaign targeting';

-- End of 20250802_email_compliance_gdpr.sql


-- ============================================================
-- 20250802_INTEGRATION_BUG_FIXES.SQL
-- ============================================================

-- Integration bug fixes for IBS platform
-- Fixes missing tables, policies, and database schema mismatches

-- Add missing tables for proper TypeScript integration

-- Security audit log table for tracking security events
CREATE TABLE IF NOT EXISTS security_audit_log (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    event_type TEXT NOT NULL,
    user_ip INET,
    user_agent TEXT,
    details JSONB,
    timestamp TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Affiliate attributions table for tracking conversion sources
CREATE TABLE IF NOT EXISTS affiliate_attributions (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    order_id UUID NOT NULL REFERENCES orders(id) ON DELETE CASCADE,
    affiliate_id UUID REFERENCES affiliates(id),
    attribution_method TEXT NOT NULL, -- 'cookie', 'direct', 'account'
    tracking_code TEXT,
    ip_address TEXT,
    timestamp TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Notifications table for real-time user notifications
CREATE TABLE IF NOT EXISTS notifications (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    title TEXT NOT NULL,
    message TEXT NOT NULL,
    read BOOLEAN NOT NULL DEFAULT false,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Distributed locks table for preventing race conditions
CREATE TABLE IF NOT EXISTS distributed_locks (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    lock_key TEXT UNIQUE NOT NULL,
    lock_id TEXT NOT NULL,
    acquired_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    expires_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT (NOW() + INTERVAL '5 minutes')
);

-- Add missing indexes for performance
CREATE INDEX IF NOT EXISTS idx_security_audit_log_event_type ON security_audit_log(event_type);
CREATE INDEX IF NOT EXISTS idx_security_audit_log_timestamp ON security_audit_log(timestamp DESC);
CREATE INDEX IF NOT EXISTS idx_affiliate_attributions_order ON affiliate_attributions(order_id);
CREATE INDEX IF NOT EXISTS idx_affiliate_attributions_affiliate ON affiliate_attributions(affiliate_id);
CREATE INDEX IF NOT EXISTS idx_notifications_user_read ON notifications(user_id, read);
CREATE INDEX IF NOT EXISTS idx_notifications_created_at ON notifications(created_at DESC);
CREATE INDEX IF NOT EXISTS idx_distributed_locks_key ON distributed_locks(lock_key);
CREATE INDEX IF NOT EXISTS idx_distributed_locks_expires ON distributed_locks(expires_at);

-- Enable RLS on new tables
ALTER TABLE security_audit_log ENABLE ROW LEVEL SECURITY;
ALTER TABLE affiliate_attributions ENABLE ROW LEVEL SECURITY;
ALTER TABLE notifications ENABLE ROW LEVEL SECURITY;
ALTER TABLE distributed_locks ENABLE ROW LEVEL SECURITY;

-- Add missing RLS policies for order_items
CREATE POLICY IF NOT EXISTS "Users view own order items" ON order_items 
    FOR SELECT USING (
        order_id IN (
            SELECT id FROM orders WHERE user_id = auth.uid()
        )
    );

CREATE POLICY IF NOT EXISTS "Admin access to order items" ON order_items 
    FOR ALL USING (
        EXISTS (
            SELECT 1 FROM users 
            WHERE id = auth.uid() 
            AND role IN ('admin', 'superadmin')
        )
    );

-- Notifications policies
CREATE POLICY "Users view own notifications" ON notifications 
    FOR SELECT USING (auth.uid() = user_id);

CREATE POLICY "Users update own notifications" ON notifications 
    FOR UPDATE USING (auth.uid() = user_id);

CREATE POLICY "System can insert notifications" ON notifications 
    FOR INSERT WITH CHECK (true); -- Allow system to create notifications

-- Security audit log policies (admin-only access)
CREATE POLICY "Admins view security audit log" ON security_audit_log 
    FOR SELECT USING (
        EXISTS (
            SELECT 1 FROM users 
            WHERE id = auth.uid() 
            AND role IN ('admin', 'superadmin')
        )
    );

CREATE POLICY "System can insert audit logs" ON security_audit_log 
    FOR INSERT WITH CHECK (true); -- Allow system to create audit logs

-- Affiliate attributions policies
CREATE POLICY "Affiliates view own attributions" ON affiliate_attributions 
    FOR SELECT USING (
        affiliate_id IN (
            SELECT id FROM affiliates WHERE user_id = auth.uid()
        )
    );

CREATE POLICY "Admins view all attributions" ON affiliate_attributions 
    FOR ALL USING (
        EXISTS (
            SELECT 1 FROM users 
            WHERE id = auth.uid() 
            AND role IN ('admin', 'superadmin')
        )
    );

-- Distributed locks policies (service role only)
CREATE POLICY "Service role access to locks" ON distributed_locks 
    FOR ALL USING (auth.role() = 'service_role');

-- Add functions for affiliate link management with better error handling
CREATE OR REPLACE FUNCTION increment_affiliate_clicks(p_tracking_code TEXT)
RETURNS BOOLEAN AS $$
DECLARE
    link_exists BOOLEAN;
BEGIN
    -- Check if affiliate link exists
    SELECT EXISTS(
        SELECT 1 FROM affiliate_links 
        WHERE tracking_code = p_tracking_code
    ) INTO link_exists;
    
    IF NOT link_exists THEN
        RAISE WARNING 'Tracking code not found: %', p_tracking_code;
        RETURN FALSE;
    END IF;
    
    -- Update click count
    UPDATE affiliate_links 
    SET clicks = clicks + 1, 
        updated_at = NOW() 
    WHERE tracking_code = p_tracking_code;
    
    RETURN TRUE;
EXCEPTION
    WHEN OTHERS THEN
        RAISE WARNING 'Error incrementing clicks for tracking code %: %', p_tracking_code, SQLERRM;
        RETURN FALSE;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

CREATE OR REPLACE FUNCTION increment_affiliate_conversions(
    p_tracking_code TEXT,
    p_earnings DECIMAL(10,2)
)
RETURNS BOOLEAN AS $$
DECLARE
    link_exists BOOLEAN;
BEGIN
    -- Check if affiliate link exists
    SELECT EXISTS(
        SELECT 1 FROM affiliate_links 
        WHERE tracking_code = p_tracking_code
    ) INTO link_exists;
    
    IF NOT link_exists THEN
        RAISE WARNING 'Tracking code not found: %', p_tracking_code;
        RETURN FALSE;
    END IF;
    
    -- Update conversion count and earnings
    UPDATE affiliate_links 
    SET conversions = conversions + 1,
        earnings = earnings + p_earnings,
        updated_at = NOW()
    WHERE tracking_code = p_tracking_code;
    
    RETURN TRUE;
EXCEPTION
    WHEN OTHERS THEN
        RAISE WARNING 'Error incrementing conversions for tracking code %: %', p_tracking_code, SQLERRM;
        RETURN FALSE;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

CREATE OR REPLACE FUNCTION update_affiliate_earnings(
    p_affiliate_id UUID,
    p_amount DECIMAL(10,2)
)
RETURNS BOOLEAN AS $$
BEGIN
    UPDATE affiliates 
    SET total_earnings = total_earnings + p_amount,
        pending_payouts = pending_payouts + p_amount,
        updated_at = NOW()
    WHERE id = p_affiliate_id;
    
    RETURN FOUND;
EXCEPTION
    WHEN OTHERS THEN
        RAISE WARNING 'Error updating affiliate earnings for %: %', p_affiliate_id, SQLERRM;
        RETURN FALSE;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Function to clean up expired distributed locks
CREATE OR REPLACE FUNCTION cleanup_expired_locks()
RETURNS INTEGER AS $$
DECLARE
    deleted_count INTEGER;
BEGIN
    DELETE FROM distributed_locks 
    WHERE expires_at < NOW();
    
    GET DIAGNOSTICS deleted_count = ROW_COUNT;
    
    RETURN deleted_count;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Trigger to automatically clean up expired locks
CREATE OR REPLACE FUNCTION trigger_cleanup_expired_locks()
RETURNS TRIGGER AS $$
BEGIN
    PERFORM cleanup_expired_locks();
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- Create trigger to clean up locks on insert (runs cleanup periodically)
DROP TRIGGER IF EXISTS cleanup_locks_trigger ON distributed_locks;
CREATE TRIGGER cleanup_locks_trigger
    AFTER INSERT ON distributed_locks
    FOR EACH STATEMENT EXECUTE FUNCTION trigger_cleanup_expired_locks();

-- Add constraints to ensure data integrity
ALTER TABLE affiliate_attributions 
ADD CONSTRAINT check_attribution_method 
CHECK (attribution_method IN ('cookie', 'direct', 'account'));

ALTER TABLE notifications 
ADD CONSTRAINT check_title_not_empty 
CHECK (LENGTH(TRIM(title)) > 0);

ALTER TABLE notifications 
ADD CONSTRAINT check_message_not_empty 
CHECK (LENGTH(TRIM(message)) > 0);

-- Add helpful views for analytics
CREATE OR REPLACE VIEW affiliate_performance AS
SELECT 
    a.id as affiliate_id,
    u.email as affiliate_email,
    u.first_name,
    u.last_name,
    a.total_earnings,
    a.pending_payouts,
    COUNT(al.id) as total_links,
    SUM(al.clicks) as total_clicks,
    SUM(al.conversions) as total_conversions,
    CASE 
        WHEN SUM(al.clicks) > 0 THEN 
            ROUND((SUM(al.conversions)::DECIMAL / SUM(al.clicks)::DECIMAL) * 100, 2)
        ELSE 0 
    END as conversion_rate
FROM affiliates a
JOIN users u ON a.user_id = u.id
LEFT JOIN affiliate_links al ON a.id = al.affiliate_id
WHERE a.application_status = 'approved'
GROUP BY a.id, u.email, u.first_name, u.last_name, a.total_earnings, a.pending_payouts;

-- Grant necessary permissions
GRANT SELECT ON affiliate_performance TO authenticated;
GRANT EXECUTE ON FUNCTION increment_affiliate_clicks(TEXT) TO service_role;
GRANT EXECUTE ON FUNCTION increment_affiliate_conversions(TEXT, DECIMAL) TO service_role;
GRANT EXECUTE ON FUNCTION update_affiliate_earnings(UUID, DECIMAL) TO service_role;
GRANT EXECUTE ON FUNCTION cleanup_expired_locks() TO service_role;

-- Add comment for documentation
COMMENT ON TABLE security_audit_log IS 'Security audit trail for tracking affiliate fraud and system security events';
COMMENT ON TABLE affiliate_attributions IS 'Tracks the source of affiliate conversions for proper attribution';
COMMENT ON TABLE notifications IS 'Real-time notifications for users in the platform';
COMMENT ON TABLE distributed_locks IS 'Distributed locking mechanism to prevent race conditions in critical operations';

-- End of 20250802_integration_bug_fixes.sql


-- ============================================================
-- 20250802_COMPREHENSIVE_SECURITY_ENHANCEMENTS.SQL
-- ============================================================

-- Comprehensive Security Enhancements Migration
-- Generated: 2025-08-02
-- Purpose: Implement all critical security measures for IBS platform

-- Enable Row Level Security on all critical tables
ALTER TABLE users ENABLE ROW LEVEL SECURITY;
ALTER TABLE courses ENABLE ROW LEVEL SECURITY;
ALTER TABLE payments ENABLE ROW LEVEL SECURITY;
ALTER TABLE affiliates ENABLE ROW LEVEL SECURITY;
ALTER TABLE affiliate_links ENABLE ROW LEVEL SECURITY;
ALTER TABLE affiliate_commissions ENABLE ROW LEVEL SECURITY;
ALTER TABLE email_campaigns ENABLE ROW LEVEL SECURITY;
ALTER TABLE user_sessions ENABLE ROW LEVEL SECURITY;
ALTER TABLE security_logs ENABLE ROW LEVEL SECURITY;

-- Create security audit table for tracking security events
CREATE TABLE IF NOT EXISTS security_audit (
    id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
    event_type TEXT NOT NULL CHECK (event_type IN ('AUTH_FAILURE', 'RATE_LIMIT', 'SUSPICIOUS_REQUEST', 'PAYMENT_FRAUD', 'DATA_ACCESS', 'ADMIN_ACTION')),
    user_id UUID REFERENCES users(id),
    ip_address INET,
    user_agent TEXT,
    event_details JSONB,
    severity TEXT NOT NULL CHECK (severity IN ('LOW', 'MEDIUM', 'HIGH', 'CRITICAL')),
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    resolved_at TIMESTAMP WITH TIME ZONE,
    resolved_by UUID REFERENCES users(id)
);

-- Create webhook events table for idempotency tracking
CREATE TABLE IF NOT EXISTS webhook_events (
    id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
    event_id TEXT UNIQUE NOT NULL,
    event_type TEXT NOT NULL,
    reference TEXT,
    processed_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    raw_payload JSONB,
    processing_status TEXT DEFAULT 'completed' CHECK (processing_status IN ('pending', 'completed', 'failed'))
);

-- Create rate limiting table
CREATE TABLE IF NOT EXISTS rate_limit_records (
    id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
    identifier TEXT NOT NULL,
    endpoint TEXT NOT NULL,
    request_count INTEGER DEFAULT 1,
    window_start TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    blocked_until TIMESTAMP WITH TIME ZONE,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    UNIQUE(identifier, endpoint, window_start)
);

-- Create fraud detection table
CREATE TABLE IF NOT EXISTS fraud_detection_logs (
    id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
    payment_reference TEXT,
    email TEXT,
    ip_address INET,
    fraud_score DECIMAL(5,2),
    fraud_factors JSONB,
    action_taken TEXT CHECK (action_taken IN ('allow', 'flag', 'block')),
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Create blacklisted IPs table
CREATE TABLE IF NOT EXISTS blacklisted_ips (
    id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
    ip_address INET UNIQUE NOT NULL,
    reason TEXT,
    blocked_by UUID REFERENCES users(id),
    blocked_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    expires_at TIMESTAMP WITH TIME ZONE,
    is_active BOOLEAN DEFAULT TRUE
);

-- Enhanced users table security
ALTER TABLE users ADD COLUMN IF NOT EXISTS last_login_at TIMESTAMP WITH TIME ZONE;
ALTER TABLE users ADD COLUMN IF NOT EXISTS failed_login_attempts INTEGER DEFAULT 0;
ALTER TABLE users ADD COLUMN IF NOT EXISTS locked_until TIMESTAMP WITH TIME ZONE;
ALTER TABLE users ADD COLUMN IF NOT EXISTS password_changed_at TIMESTAMP WITH TIME ZONE DEFAULT NOW();
ALTER TABLE users ADD COLUMN IF NOT EXISTS two_factor_enabled BOOLEAN DEFAULT FALSE;
ALTER TABLE users ADD COLUMN IF NOT EXISTS two_factor_secret TEXT;

-- Enhanced payments table security
ALTER TABLE payments ADD COLUMN IF NOT EXISTS fraud_score DECIMAL(5,2);
ALTER TABLE payments ADD COLUMN IF NOT EXISTS ip_address INET;
ALTER TABLE payments ADD COLUMN IF NOT EXISTS user_agent TEXT;
ALTER TABLE payments ADD COLUMN IF NOT EXISTS verified_by_webhook BOOLEAN DEFAULT FALSE;
ALTER TABLE payments ADD COLUMN IF NOT EXISTS security_flags JSONB DEFAULT '{}';

-- Row Level Security Policies

-- Users can only view and update their own data
DROP POLICY IF EXISTS "Users can view own data" ON users;
CREATE POLICY "Users can view own data" ON users 
    FOR SELECT USING (auth.uid() = id);

DROP POLICY IF EXISTS "Users can update own data" ON users 
    FOR UPDATE USING (auth.uid() = id);

-- Admins can view all users
DROP POLICY IF EXISTS "Admins can view all users" ON users;
CREATE POLICY "Admins can view all users" ON users 
    FOR SELECT USING (
        EXISTS (
            SELECT 1 FROM users 
            WHERE id = auth.uid() 
            AND role IN ('admin', 'superadmin')
        )
    );

-- Courses - Public read access, admin-only write
DROP POLICY IF EXISTS "Public can view published courses" ON courses;
CREATE POLICY "Public can view published courses" ON courses 
    FOR SELECT USING (is_published = TRUE);

DROP POLICY IF EXISTS "Admins can manage all courses" ON courses;
CREATE POLICY "Admins can manage all courses" ON courses 
    FOR ALL USING (
        EXISTS (
            SELECT 1 FROM users 
            WHERE id = auth.uid() 
            AND role IN ('admin', 'superadmin')
        )
    );

-- Payments - Users can view their own payments, admins can view all
DROP POLICY IF EXISTS "Users can view own payments" ON payments;
CREATE POLICY "Users can view own payments" ON payments 
    FOR SELECT USING (user_id = auth.uid());

DROP POLICY IF EXISTS "Admins can view all payments" ON payments;
CREATE POLICY "Admins can view all payments" ON payments 
    FOR SELECT USING (
        EXISTS (
            SELECT 1 FROM users 
            WHERE id = auth.uid() 
            AND role IN ('admin', 'superadmin')
        )
    );

-- Affiliates - Self-access and admin access
DROP POLICY IF EXISTS "Affiliates can view own data" ON affiliates;
CREATE POLICY "Affiliates can view own data" ON affiliates 
    FOR SELECT USING (user_id = auth.uid());

DROP POLICY IF EXISTS "Affiliates can update own data" ON affiliates;
CREATE POLICY "Affiliates can update own data" ON affiliates 
    FOR UPDATE USING (user_id = auth.uid());

-- Affiliate Links - Affiliate and admin access
DROP POLICY IF EXISTS "Affiliates can manage own links" ON affiliate_links;
CREATE POLICY "Affiliates can manage own links" ON affiliate_links 
    FOR ALL USING (
        affiliate_id IN (
            SELECT id FROM affiliates WHERE user_id = auth.uid()
        )
    );

-- Security audit - Admin only access
DROP POLICY IF EXISTS "Admins can view security audit" ON security_audit;
CREATE POLICY "Admins can view security audit" ON security_audit 
    FOR SELECT USING (
        EXISTS (
            SELECT 1 FROM users 
            WHERE id = auth.uid() 
            AND role IN ('admin', 'superadmin')
        )
    );

-- Webhook events - System access only (no RLS for webhook processing)
ALTER TABLE webhook_events DISABLE ROW LEVEL SECURITY;

-- Rate limiting - System access only
ALTER TABLE rate_limit_records DISABLE ROW LEVEL SECURITY;

-- Fraud detection - Admin access only
DROP POLICY IF EXISTS "Admins can view fraud logs" ON fraud_detection_logs;
CREATE POLICY "Admins can view fraud logs" ON fraud_detection_logs 
    FOR SELECT USING (
        EXISTS (
            SELECT 1 FROM users 
            WHERE id = auth.uid() 
            AND role IN ('admin', 'superadmin')
        )
    );

-- Blacklisted IPs - Admin access only
DROP POLICY IF EXISTS "Admins can manage blacklisted IPs" ON blacklisted_ips;
CREATE POLICY "Admins can manage blacklisted IPs" ON blacklisted_ips 
    FOR ALL USING (
        EXISTS (
            SELECT 1 FROM users 
            WHERE id = auth.uid() 
            AND role IN ('admin', 'superadmin')
        )
    );

-- Security Functions

-- Function to log security events
CREATE OR REPLACE FUNCTION log_security_event(
    p_event_type TEXT,
    p_user_id UUID DEFAULT NULL,
    p_ip_address INET DEFAULT NULL,
    p_user_agent TEXT DEFAULT NULL,
    p_event_details JSONB DEFAULT '{}',
    p_severity TEXT DEFAULT 'MEDIUM'
)
RETURNS UUID
LANGUAGE plpgsql
SECURITY DEFINER
AS $$
DECLARE
    audit_id UUID;
BEGIN
    INSERT INTO security_audit (
        event_type,
        user_id,
        ip_address,
        user_agent,
        event_details,
        severity
    ) VALUES (
        p_event_type,
        p_user_id,
        p_ip_address,
        p_user_agent,
        p_event_details,
        p_severity
    ) RETURNING id INTO audit_id;
    
    RETURN audit_id;
END;
$$;

-- Function to check if IP is blacklisted
CREATE OR REPLACE FUNCTION is_ip_blacklisted(p_ip_address INET)
RETURNS BOOLEAN
LANGUAGE plpgsql
SECURITY DEFINER
AS $$
BEGIN
    RETURN EXISTS (
        SELECT 1 FROM blacklisted_ips 
        WHERE ip_address = p_ip_address 
        AND is_active = TRUE 
        AND (expires_at IS NULL OR expires_at > NOW())
    );
END;
$$;

-- Function to record failed login attempt
CREATE OR REPLACE FUNCTION record_failed_login(p_user_id UUID, p_ip_address INET)
RETURNS VOID
LANGUAGE plpgsql
SECURITY DEFINER
AS $$
DECLARE
    attempt_count INTEGER;
BEGIN
    -- Increment failed login attempts
    UPDATE users 
    SET failed_login_attempts = failed_login_attempts + 1,
        locked_until = CASE 
            WHEN failed_login_attempts + 1 >= 5 THEN NOW() + INTERVAL '30 minutes'
            ELSE locked_until
        END
    WHERE id = p_user_id
    RETURNING failed_login_attempts INTO attempt_count;
    
    -- Log security event
    PERFORM log_security_event(
        'AUTH_FAILURE',
        p_user_id,
        p_ip_address,
        NULL,
        jsonb_build_object('attempt_count', attempt_count),
        CASE WHEN attempt_count >= 5 THEN 'HIGH' ELSE 'MEDIUM' END
    );
END;
$$;

-- Function to reset failed login attempts on successful login
CREATE OR REPLACE FUNCTION reset_failed_login_attempts(p_user_id UUID)
RETURNS VOID
LANGUAGE plpgsql
SECURITY DEFINER
AS $$
BEGIN
    UPDATE users 
    SET failed_login_attempts = 0,
        locked_until = NULL,
        last_login_at = NOW()
    WHERE id = p_user_id;
END;
$$;

-- Function to validate webhook idempotency
CREATE OR REPLACE FUNCTION validate_webhook_idempotency(
    p_event_id TEXT,
    p_event_type TEXT,
    p_reference TEXT DEFAULT NULL
)
RETURNS BOOLEAN
LANGUAGE plpgsql
SECURITY DEFINER
AS $$
BEGIN
    -- Check if event already processed
    IF EXISTS (
        SELECT 1 FROM webhook_events 
        WHERE event_id = p_event_id 
        AND event_type = p_event_type
    ) THEN
        RETURN FALSE; -- Event already processed
    END IF;
    
    -- Record the event
    INSERT INTO webhook_events (event_id, event_type, reference)
    VALUES (p_event_id, p_event_type, p_reference);
    
    RETURN TRUE; -- Event is new and recorded
END;
$$;

-- Triggers for security monitoring

-- Trigger to log payment updates
CREATE OR REPLACE FUNCTION log_payment_changes()
RETURNS TRIGGER
LANGUAGE plpgsql
AS $$
BEGIN
    IF TG_OP = 'UPDATE' AND OLD.status != NEW.status THEN
        PERFORM log_security_event(
            'PAYMENT_STATUS_CHANGE',
            NEW.user_id,
            NEW.ip_address,
            NEW.user_agent,
            jsonb_build_object(
                'reference', NEW.reference,
                'old_status', OLD.status,
                'new_status', NEW.status,
                'amount', NEW.amount
            ),
            'MEDIUM'
        );
    END IF;
    
    RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS payment_changes_trigger ON payments;
CREATE TRIGGER payment_changes_trigger
    AFTER UPDATE ON payments
    FOR EACH ROW
    EXECUTE FUNCTION log_payment_changes();

-- Trigger to log user role changes
CREATE OR REPLACE FUNCTION log_user_role_changes()
RETURNS TRIGGER
LANGUAGE plpgsql
AS $$
BEGIN
    IF TG_OP = 'UPDATE' AND OLD.role != NEW.role THEN
        PERFORM log_security_event(
            'USER_ROLE_CHANGE',
            NEW.id,
            NULL,
            NULL,
            jsonb_build_object(
                'old_role', OLD.role,
                'new_role', NEW.role,
                'changed_by', auth.uid()
            ),
            'HIGH'
        );
    END IF;
    
    RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS user_role_changes_trigger ON users;
CREATE TRIGGER user_role_changes_trigger
    AFTER UPDATE ON users
    FOR EACH ROW
    EXECUTE FUNCTION log_user_role_changes();

-- Indexes for performance and security
CREATE INDEX IF NOT EXISTS idx_security_audit_event_type ON security_audit(event_type);
CREATE INDEX IF NOT EXISTS idx_security_audit_severity ON security_audit(severity);
CREATE INDEX IF NOT EXISTS idx_security_audit_created_at ON security_audit(created_at);
CREATE INDEX IF NOT EXISTS idx_security_audit_user_id ON security_audit(user_id);

CREATE INDEX IF NOT EXISTS idx_webhook_events_event_id ON webhook_events(event_id);
CREATE INDEX IF NOT EXISTS idx_webhook_events_event_type ON webhook_events(event_type);
CREATE INDEX IF NOT EXISTS idx_webhook_events_reference ON webhook_events(reference);

CREATE INDEX IF NOT EXISTS idx_rate_limit_identifier ON rate_limit_records(identifier, endpoint);
CREATE INDEX IF NOT EXISTS idx_rate_limit_window_start ON rate_limit_records(window_start);

CREATE INDEX IF NOT EXISTS idx_fraud_logs_email ON fraud_detection_logs(email);
CREATE INDEX IF NOT EXISTS idx_fraud_logs_ip ON fraud_detection_logs(ip_address);
CREATE INDEX IF NOT EXISTS idx_fraud_logs_score ON fraud_detection_logs(fraud_score);

CREATE INDEX IF NOT EXISTS idx_blacklisted_ips_ip ON blacklisted_ips(ip_address);
CREATE INDEX IF NOT EXISTS idx_blacklisted_ips_active ON blacklisted_ips(is_active, expires_at);

CREATE INDEX IF NOT EXISTS idx_users_email ON users(email);
CREATE INDEX IF NOT EXISTS idx_users_role ON users(role);
CREATE INDEX IF NOT EXISTS idx_users_failed_attempts ON users(failed_login_attempts);

CREATE INDEX IF NOT EXISTS idx_payments_reference ON payments(reference);
CREATE INDEX IF NOT EXISTS idx_payments_status ON payments(status);
CREATE INDEX IF NOT EXISTS idx_payments_user_id ON payments(user_id);
CREATE INDEX IF NOT EXISTS idx_payments_fraud_score ON payments(fraud_score);

-- Grant appropriate permissions
GRANT SELECT, INSERT ON security_audit TO authenticated;
GRANT SELECT, INSERT, UPDATE ON webhook_events TO service_role;
GRANT SELECT, INSERT, UPDATE ON rate_limit_records TO service_role;
GRANT SELECT, INSERT ON fraud_detection_logs TO authenticated;
GRANT SELECT ON blacklisted_ips TO authenticated;

-- Enable real-time subscriptions for security monitoring (admin only)
ALTER PUBLICATION supabase_realtime ADD TABLE security_audit;

-- Comments for documentation
COMMENT ON TABLE security_audit IS 'Comprehensive security event logging for audit and monitoring';
COMMENT ON TABLE webhook_events IS 'Idempotency tracking for webhook events to prevent duplicate processing';
COMMENT ON TABLE rate_limit_records IS 'Rate limiting records for API endpoint protection';
COMMENT ON TABLE fraud_detection_logs IS 'Fraud detection analysis logs for payment security';
COMMENT ON TABLE blacklisted_ips IS 'IP address blacklist for blocking malicious traffic';

COMMENT ON FUNCTION log_security_event IS 'Centralized function for logging all security events';
COMMENT ON FUNCTION is_ip_blacklisted IS 'Check if an IP address is currently blacklisted';
COMMENT ON FUNCTION record_failed_login IS 'Record failed login attempts and implement account lockout';
COMMENT ON FUNCTION validate_webhook_idempotency IS 'Ensure webhook events are processed only once';

-- Security configuration
-- Ensure all security-sensitive operations are logged
ALTER DATABASE postgres SET log_statement = 'mod';
ALTER DATABASE postgres SET log_min_duration_statement = 1000;

-- Final security check - ensure all tables have appropriate RLS
DO $$
DECLARE
    rec RECORD;
BEGIN
    FOR rec IN 
        SELECT tablename 
        FROM pg_tables 
        WHERE schemaname = 'public' 
        AND tablename NOT IN ('webhook_events', 'rate_limit_records')
    LOOP
        EXECUTE format('ALTER TABLE %I ENABLE ROW LEVEL SECURITY', rec.tablename);
    END LOOP;
END $$;

-- End of 20250802_comprehensive_security_enhancements.sql


-- ============================================================
-- DEPLOYMENT VERIFICATION QUERIES
-- ============================================================

-- Check that all tables exist
SELECT 
    schemaname,
    tablename,
    tableowner,
    hasindexes,
    hasrules,
    hastriggers,
    rowsecurity
FROM pg_tables 
WHERE schemaname = 'public' 
ORDER BY tablename;

-- Check Row Level Security status
SELECT 
    schemaname,
    tablename,
    rowsecurity as rls_enabled
FROM pg_tables 
WHERE schemaname = 'public' 
    AND rowsecurity = true
ORDER BY tablename;

-- Count records in key tables
SELECT 'courses' as table_name, COUNT(*) as record_count FROM courses
UNION ALL
SELECT 'users', COUNT(*) FROM users  
UNION ALL
SELECT 'affiliates', COUNT(*) FROM affiliates
UNION ALL
SELECT 'orders', COUNT(*) FROM orders
ORDER BY table_name;

-- Check functions exist
SELECT routine_name, routine_type
FROM information_schema.routines
WHERE routine_schema = 'public'
    AND routine_name LIKE '%affiliate%'
    OR routine_name LIKE '%audit%'
ORDER BY routine_name;

-- Deployment complete!
SELECT 'IBS Database Migration Deployment Complete!' as status,
       NOW() as completed_at;
