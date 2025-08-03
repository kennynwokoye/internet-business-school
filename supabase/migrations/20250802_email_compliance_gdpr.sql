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