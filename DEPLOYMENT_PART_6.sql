-- ============================================================
-- IBS DATABASE DEPLOYMENT - PART 6: INITIAL DATA
-- Run this last in Supabase SQL Editor
-- ============================================================

-- Insert initial course data
INSERT INTO courses (id, title, description, short_description, price, sale_price, status, category, difficulty_level, duration_hours) VALUES
('550e8400-e29b-41d4-a716-446655440001', 'Digital Marketing Fundamentals', 'Master the basics of digital marketing including SEO, social media, and content marketing.', 'Learn digital marketing from scratch', 49000.00, 29000.00, 'published', 'Marketing', 'beginner', 8),
('550e8400-e29b-41d4-a716-446655440002', 'E-commerce Business Blueprint', 'Build and scale your online store with proven strategies and practical implementation.', 'Complete e-commerce guide', 89000.00, 69000.00, 'published', 'Business', 'intermediate', 12),
('550e8400-e29b-41d4-a716-446655440003', 'Social Media Marketing Mastery', 'Dominate social platforms and grow your brand with advanced social media strategies.', 'Master social media marketing', 59000.00, 39000.00, 'published', 'Marketing', 'intermediate', 10),
('550e8400-e29b-41d4-a716-446655440004', 'Affiliate Marketing Success', 'Build passive income streams through strategic affiliate marketing campaigns.', 'Earn through affiliate marketing', 69000.00, 49000.00, 'published', 'Marketing', 'beginner', 9),
('550e8400-e29b-41d4-a716-446655440005', 'Content Creation & Monetization', 'Create valuable content and turn your expertise into profitable digital products.', 'Monetize your content', 79000.00, 59000.00, 'published', 'Content', 'intermediate', 11),
('550e8400-e29b-41d4-a716-446655440006', 'Email Marketing Automation', 'Build automated email sequences that convert subscribers into loyal customers.', 'Automate your email marketing', 39000.00, 29000.00, 'published', 'Marketing', 'beginner', 6),
('550e8400-e29b-41d4-a716-446655440007', 'Online Course Creation', 'Package your knowledge into profitable online courses and build a teaching business.', 'Create and sell online courses', 99000.00, 79000.00, 'published', 'Education', 'advanced', 15),
('550e8400-e29b-41d4-a716-446655440008', 'Personal Branding for Entrepreneurs', 'Build a powerful personal brand that attracts opportunities and increases your income.', 'Build your personal brand', 49000.00, 39000.00, 'published', 'Branding', 'beginner', 7),
('550e8400-e29b-41d4-a716-446655440009', 'Advanced Business Analytics', 'Use data to make informed business decisions and optimize your digital strategies.', 'Master business analytics', 89000.00, 69000.00, 'published', 'Analytics', 'advanced', 13)
ON CONFLICT (id) DO NOTHING;

-- Continue with RLS policies for remaining tables
CREATE POLICY "Anyone can view sections of published courses" ON course_sections FOR SELECT USING (
    course_id IN (SELECT id FROM courses WHERE status = 'published')
);

CREATE POLICY "Anyone can view lessons of published courses" ON course_lessons FOR SELECT USING (
    section_id IN (
        SELECT cs.id FROM course_sections cs
        JOIN courses c ON cs.course_id = c.id
        WHERE c.status = 'published'
    )
);

CREATE POLICY "Users view own progress" ON user_progress FOR SELECT USING (auth.uid() = user_id);
CREATE POLICY "Users update own progress" ON user_progress FOR ALL USING (auth.uid() = user_id);

CREATE POLICY "Users view own certificates" ON certificates FOR SELECT USING (auth.uid() = user_id);

CREATE POLICY "Users view own notifications" ON notifications FOR SELECT USING (auth.uid() = user_id);
CREATE POLICY "Users update own notifications" ON notifications FOR UPDATE USING (auth.uid() = user_id);

-- Final deployment verification
SELECT 'DEPLOYMENT COMPLETE!' as status;

-- Check all tables
SELECT COUNT(*) as total_tables_created 
FROM information_schema.tables 
WHERE table_schema = 'public';

-- Check courses loaded
SELECT COUNT(*) as courses_loaded FROM courses;

-- Check RLS enabled
SELECT COUNT(*) as tables_with_rls 
FROM pg_tables 
WHERE schemaname = 'public' AND rowsecurity = true;

-- Final status
SELECT 
    'IBS Database Migration Complete!' as status,
    NOW() as completed_at,
    (SELECT COUNT(*) FROM courses) as courses_loaded,
    (SELECT COUNT(*) FROM pg_tables WHERE schemaname = 'public') as total_tables,
    (SELECT COUNT(*) FROM pg_tables WHERE schemaname = 'public' AND rowsecurity = true) as rls_enabled_tables;