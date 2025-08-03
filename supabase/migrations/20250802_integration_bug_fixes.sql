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