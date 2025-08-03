-- Enable Row Level Security on all tables
ALTER TABLE users ENABLE ROW LEVEL SECURITY;
ALTER TABLE courses ENABLE ROW LEVEL SECURITY;
ALTER TABLE sections ENABLE ROW LEVEL SECURITY;
ALTER TABLE modules ENABLE ROW LEVEL SECURITY;
ALTER TABLE lessons ENABLE ROW LEVEL SECURITY;
ALTER TABLE enrollments ENABLE ROW LEVEL SECURITY;
ALTER TABLE transactions ENABLE ROW LEVEL SECURITY;
ALTER TABLE affiliates ENABLE ROW LEVEL SECURITY;
ALTER TABLE affiliate_clicks ENABLE ROW LEVEL SECURITY;
ALTER TABLE orders ENABLE ROW LEVEL SECURITY;
ALTER TABLE abandoned_carts ENABLE ROW LEVEL SECURITY;
ALTER TABLE coupons ENABLE ROW LEVEL SECURITY;
ALTER TABLE audit_logs ENABLE ROW LEVEL SECURITY;

-- Helper functions
CREATE OR REPLACE FUNCTION auth.user_id() 
RETURNS UUID AS $$
  SELECT auth.uid()
$$ LANGUAGE SQL STABLE;

CREATE OR REPLACE FUNCTION auth.is_admin() 
RETURNS BOOLEAN AS $$
  SELECT EXISTS (
    SELECT 1 FROM users 
    WHERE id = auth.uid() 
    AND account_type IN ('admin', 'superadmin')
  )
$$ LANGUAGE SQL STABLE;

CREATE OR REPLACE FUNCTION auth.is_superadmin() 
RETURNS BOOLEAN AS $$
  SELECT EXISTS (
    SELECT 1 FROM users 
    WHERE id = auth.uid() 
    AND account_type = 'superadmin'
  )
$$ LANGUAGE SQL STABLE;

-- Users table policies
CREATE POLICY "Users can view their own profile" ON users
    FOR SELECT USING (id = auth.uid() OR auth.is_admin());

CREATE POLICY "Users can update their own profile" ON users
    FOR UPDATE USING (id = auth.uid())
    WITH CHECK (id = auth.uid() AND account_type = (SELECT account_type FROM users WHERE id = auth.uid()));

CREATE POLICY "Admins can view all users" ON users
    FOR SELECT USING (auth.is_admin());

CREATE POLICY "Superadmins can manage all users" ON users
    FOR ALL USING (auth.is_superadmin());

-- Courses table policies (public read for marketing pages)
CREATE POLICY "Anyone can view active courses" ON courses
    FOR SELECT USING (is_active = true);

CREATE POLICY "Admins can view all courses" ON courses
    FOR SELECT USING (auth.is_admin());

CREATE POLICY "Admins can manage courses" ON courses
    FOR ALL USING (auth.is_admin());

-- Sections, Modules, Lessons policies (public read for course structure)
CREATE POLICY "Anyone can view course sections" ON sections
    FOR SELECT USING (true);

CREATE POLICY "Admins can manage sections" ON sections
    FOR ALL USING (auth.is_admin());

CREATE POLICY "Anyone can view course modules" ON modules
    FOR SELECT USING (true);

CREATE POLICY "Admins can manage modules" ON modules
    FOR ALL USING (auth.is_admin());

CREATE POLICY "Anyone can view course lessons" ON lessons
    FOR SELECT USING (true);

CREATE POLICY "Admins can manage lessons" ON lessons
    FOR ALL USING (auth.is_admin());

-- Enrollments table policies
CREATE POLICY "Users can view their own enrollments" ON enrollments
    FOR SELECT USING (user_id = auth.uid() OR auth.is_admin());

CREATE POLICY "Users can update their own enrollment progress" ON enrollments
    FOR UPDATE USING (user_id = auth.uid())
    WITH CHECK (user_id = auth.uid());

CREATE POLICY "Admins can manage all enrollments" ON enrollments
    FOR ALL USING (auth.is_admin());

-- Transactions table policies
CREATE POLICY "Users can view their own transactions" ON transactions
    FOR SELECT USING (user_id = auth.uid() OR auth.is_admin());

CREATE POLICY "Only system can create transactions" ON transactions
    FOR INSERT WITH CHECK (false); -- Use service role key

CREATE POLICY "Admins can view all transactions" ON transactions
    FOR SELECT USING (auth.is_admin());

-- Affiliates table policies
CREATE POLICY "Users can view their own affiliate data" ON affiliates
    FOR SELECT USING (user_id = auth.uid() OR auth.is_admin());

CREATE POLICY "Users can update their own affiliate data" ON affiliates
    FOR UPDATE USING (user_id = auth.uid())
    WITH CHECK (user_id = auth.uid() AND status = (SELECT status FROM affiliates WHERE user_id = auth.uid()));

CREATE POLICY "Admins can manage all affiliates" ON affiliates
    FOR ALL USING (auth.is_admin());

-- Affiliate clicks policies
CREATE POLICY "Affiliates can view their own clicks" ON affiliate_clicks
    FOR SELECT USING (
        affiliate_id IN (SELECT id FROM affiliates WHERE user_id = auth.uid())
        OR auth.is_admin()
    );

CREATE POLICY "System can insert clicks" ON affiliate_clicks
    FOR INSERT WITH CHECK (true); -- Allow from client with validation

CREATE POLICY "Admins can view all clicks" ON affiliate_clicks
    FOR SELECT USING (auth.is_admin());

-- Orders table policies
CREATE POLICY "Users can view their own orders" ON orders
    FOR SELECT USING (user_id = auth.uid() OR auth.is_admin());

CREATE POLICY "Users can create orders" ON orders
    FOR INSERT WITH CHECK (true); -- Anyone can create an order

CREATE POLICY "Admins can manage all orders" ON orders
    FOR ALL USING (auth.is_admin());

-- Abandoned carts policies
CREATE POLICY "Admins can view abandoned carts" ON abandoned_carts
    FOR SELECT USING (auth.is_admin());

CREATE POLICY "System can manage abandoned carts" ON abandoned_carts
    FOR ALL USING (false); -- Use service role key

-- Coupons table policies
CREATE POLICY "Anyone can view active coupons" ON coupons
    FOR SELECT USING (is_active = true AND NOW() BETWEEN valid_from AND COALESCE(valid_until, '2099-12-31'::TIMESTAMPTZ));

CREATE POLICY "Admins can manage coupons" ON coupons
    FOR ALL USING (auth.is_admin());

-- Audit logs policies
CREATE POLICY "Only superadmins can view audit logs" ON audit_logs
    FOR SELECT USING (auth.is_superadmin());

CREATE POLICY "System can insert audit logs" ON audit_logs
    FOR INSERT WITH CHECK (auth.uid() IS NOT NULL);