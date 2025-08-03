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