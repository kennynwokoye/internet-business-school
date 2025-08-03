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