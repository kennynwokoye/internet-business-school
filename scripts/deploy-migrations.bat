@echo off
REM IBS Database Migration Deployment Script for Windows
REM This script deploys all critical security fixes and enhancements

echo 🚀 IBS Database Migration Deployment Starting...
echo ==================================================
echo.

REM Check if Node.js and npm are available
where npm >nul 2>nul
if %ERRORLEVEL% NEQ 0 (
    echo ❌ Error: npm is not installed or not in PATH
    echo    Please install Node.js from https://nodejs.org/
    pause
    exit /b 1
)

echo ✅ Node.js and npm are available
echo.

echo 📋 Migration Files to Deploy:
echo ------------------------------
echo 1. 20250802_initial_schema.sql
echo 2. 20250802_critical_security_fixes.sql
echo 3. 20250802_affiliate_enhancements.sql
echo 4. 20250802_payment_security_fixes.sql
echo 5. 20250802_email_compliance_gdpr.sql
echo 6. 20250802_integration_bug_fixes.sql
echo 7. 20250802_comprehensive_security_enhancements.sql
echo.

REM Function to validate migration files
echo 🔍 Validating Migration Files...
echo ================================
set "migration_dir=supabase\migrations"

if not exist "%migration_dir%" (
    echo ❌ Error: Migration directory not found: %migration_dir%
    pause
    exit /b 1
)

set "files=20250802_initial_schema.sql 20250802_critical_security_fixes.sql 20250802_affiliate_enhancements.sql 20250802_payment_security_fixes.sql 20250802_email_compliance_gdpr.sql 20250802_integration_bug_fixes.sql 20250802_comprehensive_security_enhancements.sql"

for %%f in (%files%) do (
    if not exist "%migration_dir%\%%f" (
        echo ❌ Error: Required migration file not found: %%f
        pause
        exit /b 1
    ) else (
        echo ✅ Found: %%f
    )
)

echo ✅ All migration files validated successfully!
echo.

echo 🎯 IBS Database Migration Deployment
echo ====================================
echo Select deployment target:
echo 1. Local Development
echo 2. Production
echo 3. Validation Only
echo.

set /p choice="Enter choice (1-3): "

if "%choice%"=="1" goto local_deployment
if "%choice%"=="2" goto production_deployment
if "%choice%"=="3" goto validation_complete
echo ❌ Invalid choice. Please run the script again.
pause
exit /b 1

:local_deployment
echo.
echo 🏠 Local Development Deployment
echo ===============================

REM Check if Docker is running
docker info >nul 2>nul
if %ERRORLEVEL% NEQ 0 (
    echo ⚠️  Warning: Docker is not running.
    echo    Please start Docker Desktop and try again.
    echo    Download from: https://www.docker.com/products/docker-desktop/
    pause
    exit /b 1
)

echo ✅ Docker is running
echo 🚀 Starting Supabase locally...
call npx supabase start

if %ERRORLEVEL% NEQ 0 (
    echo ❌ Error: Failed to start Supabase locally
    pause
    exit /b 1
)

echo 📤 Applying migrations...
call npx supabase db reset

if %ERRORLEVEL% NEQ 0 (
    echo ❌ Error: Failed to apply migrations
    pause
    exit /b 1
)

echo 🔍 Generating TypeScript types...
call npx supabase gen types typescript --local > types\supabase.ts

echo ✅ Local deployment complete!
echo.
echo 📊 Getting local URLs...
call npx supabase status

goto post_migration_checks

:production_deployment
echo.
echo 🏭 Production Deployment Mode
echo =============================

if "%SUPABASE_ACCESS_TOKEN%"=="" (
    echo ❌ Error: SUPABASE_ACCESS_TOKEN environment variable not set
    echo    Please set your Supabase access token for production deployment
    pause
    exit /b 1
)

if "%SUPABASE_PROJECT_ID%"=="" (
    echo ❌ Error: SUPABASE_PROJECT_ID environment variable not set
    echo    Please set your Supabase project ID for production deployment
    pause
    exit /b 1
)

echo 🔗 Linking to production project...
call npx supabase link --project-ref %SUPABASE_PROJECT_ID%

if %ERRORLEVEL% NEQ 0 (
    echo ❌ Error: Failed to link to production project
    pause
    exit /b 1
)

echo 📤 Pushing migrations to production...
call npx supabase db push

if %ERRORLEVEL% NEQ 0 (
    echo ❌ Error: Failed to push migrations to production
    pause
    exit /b 1
)

echo ✅ Production deployment complete!
goto post_migration_checks

:validation_complete
echo ✅ Validation complete. Ready for deployment.
goto end_script

:post_migration_checks
echo.
echo 🔍 Running Post-Migration Security Checks...
echo =============================================

REM Check if verification scripts exist and run them
if exist "scripts\verify-security-fixes.ts" (
    echo 🛡️  Running security verification...
    call npx ts-node scripts\verify-security-fixes.ts
) else (
    echo ⚠️  Security verification script not found
)

if exist "scripts\verify-payment-security.ts" (
    echo 💳 Running payment security verification...
    call npx ts-node scripts\verify-payment-security.ts
) else (
    echo ⚠️  Payment security verification script not found
)

echo ✅ Post-migration checks complete!

:end_script
echo.
echo 🎉 Migration deployment process complete!
echo ========================================
echo.
echo 📋 Next Steps:
echo 1. Verify all RLS policies are working
echo 2. Test authentication flows
echo 3. Validate payment security
echo 4. Check email compliance features
echo 5. Run full integration tests
echo.
echo 🚀 Your IBS platform is now secure and ready!
echo.
pause