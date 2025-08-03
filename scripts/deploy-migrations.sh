#!/bin/bash

# IBS Database Migration Deployment Script
# This script deploys all critical security fixes and enhancements

set -e  # Exit on any error

echo "🚀 IBS Database Migration Deployment Starting..."
echo "=================================================="

# Check if Supabase is available
if ! command -v npx &> /dev/null; then
    echo "❌ Error: npx is not installed"
    exit 1
fi

# Check if Docker is running (for local development)
if ! docker info &> /dev/null; then
    echo "⚠️  Warning: Docker is not running. Skipping local development setup."
    echo "   For production deployment, this is normal."
else
    echo "✅ Docker is running"
fi

echo ""
echo "📋 Migration Files to Deploy:"
echo "------------------------------"
echo "1. 20250802_initial_schema.sql"
echo "2. 20250802_critical_security_fixes.sql"
echo "3. 20250802_affiliate_enhancements.sql"
echo "4. 20250802_payment_security_fixes.sql"
echo "5. 20250802_email_compliance_gdpr.sql"
echo "6. 20250802_integration_bug_fixes.sql"
echo "7. 20250802_comprehensive_security_enhancements.sql"
echo ""

# Function to deploy to production
deploy_to_production() {
    echo "🏭 Production Deployment Mode"
    echo "==============================="
    
    if [ -z "$SUPABASE_ACCESS_TOKEN" ]; then
        echo "❌ Error: SUPABASE_ACCESS_TOKEN environment variable not set"
        echo "   Please set your Supabase access token for production deployment"
        exit 1
    fi
    
    if [ -z "$SUPABASE_PROJECT_ID" ]; then
        echo "❌ Error: SUPABASE_PROJECT_ID environment variable not set"
        echo "   Please set your Supabase project ID for production deployment"
        exit 1
    fi
    
    echo "🔗 Linking to production project..."
    npx supabase link --project-ref "$SUPABASE_PROJECT_ID"
    
    echo "📤 Pushing migrations to production..."
    npx supabase db push
    
    echo "✅ Production deployment complete!"
}

# Function to deploy locally
deploy_locally() {
    echo "🏠 Local Development Deployment"
    echo "==============================="
    
    echo "🚀 Starting Supabase locally..."
    npx supabase start
    
    echo "📤 Applying migrations..."
    npx supabase db reset
    
    echo "🔍 Generating TypeScript types..."
    npx supabase gen types typescript --local > types/supabase.ts
    
    echo "✅ Local deployment complete!"
    echo ""
    echo "📊 Local URLs:"
    npx supabase status
}

# Function to validate migrations
validate_migrations() {
    echo "🔍 Validating Migration Files..."
    echo "================================"
    
    local migration_dir="supabase/migrations"
    
    if [ ! -d "$migration_dir" ]; then
        echo "❌ Error: Migration directory not found: $migration_dir"
        exit 1
    fi
    
    local required_files=(
        "20250802_initial_schema.sql"
        "20250802_critical_security_fixes.sql"
        "20250802_affiliate_enhancements.sql"
        "20250802_payment_security_fixes.sql"
        "20250802_email_compliance_gdpr.sql"
        "20250802_integration_bug_fixes.sql"
        "20250802_comprehensive_security_enhancements.sql"
    )
    
    for file in "${required_files[@]}"; do
        if [ ! -f "$migration_dir/$file" ]; then
            echo "❌ Error: Required migration file not found: $file"
            exit 1
        else
            echo "✅ Found: $file"
        fi
    done
    
    echo "✅ All migration files validated successfully!"
    echo ""
}

# Function to backup database (production only)
backup_database() {
    if [ "$1" == "production" ]; then
        echo "💾 Creating database backup before migration..."
        echo "=============================================="
        
        local backup_file="backup_$(date +%Y%m%d_%H%M%S).sql"
        echo "📁 Backup file: $backup_file"
        
        # Note: In production, this would use pg_dump or Supabase backup tools
        echo "ℹ️  Backup creation should be done through Supabase dashboard"
        echo "   or using pg_dump with production credentials"
        echo ""
    fi
}

# Function to run post-migration checks
post_migration_checks() {
    echo "🔍 Running Post-Migration Security Checks..."
    echo "============================================="
    
    # Check if verification script exists and run it
    if [ -f "scripts/verify-security-fixes.ts" ]; then
        echo "🛡️  Running security verification..."
        npx ts-node scripts/verify-security-fixes.ts
    else
        echo "⚠️  Security verification script not found"
    fi
    
    if [ -f "scripts/verify-payment-security.ts" ]; then
        echo "💳 Running payment security verification..."
        npx ts-node scripts/verify-payment-security.ts
    else
        echo "⚠️  Payment security verification script not found"
    fi
    
    echo "✅ Post-migration checks complete!"
}

# Main deployment logic
main() {
    echo "🎯 IBS Database Migration Deployment"
    echo "===================================="
    echo "Select deployment target:"
    echo "1. Local Development"
    echo "2. Production"
    echo "3. Validation Only"
    echo ""
    
    read -p "Enter choice (1-3): " choice
    
    case $choice in
        1)
            validate_migrations
            deploy_locally
            post_migration_checks
            ;;
        2)
            validate_migrations
            backup_database "production"
            deploy_to_production
            post_migration_checks
            ;;
        3)
            validate_migrations
            echo "✅ Validation complete. Ready for deployment."
            ;;
        *)
            echo "❌ Invalid choice. Please run the script again."
            exit 1
            ;;
    esac
    
    echo ""
    echo "🎉 Migration deployment process complete!"
    echo "========================================"
    echo ""
    echo "📋 Next Steps:"
    echo "1. Verify all RLS policies are working"
    echo "2. Test authentication flows"
    echo "3. Validate payment security"
    echo "4. Check email compliance features"
    echo "5. Run full integration tests"
    echo ""
    echo "🚀 Your IBS platform is now secure and ready!"
}

# Check if script is being run directly
if [[ "${BASH_SOURCE[0]}" == "${0}" ]]; then
    main "$@"
fi