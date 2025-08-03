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