#!/bin/bash

# Simple migration deployment script for IBS platform
# Requires Docker Desktop to be running for local development

echo "🚀 IBS Database Migration Deployment"
echo "====================================="

# Check if Docker is running
if ! docker info > /dev/null 2>&1; then
    echo "❌ Docker Desktop is not running."
    echo "   Please start Docker Desktop and try again."
    echo ""
    echo "📖 To proceed manually:"
    echo "   1. Start Docker Desktop"
    echo "   2. Run: npx supabase start"
    echo "   3. Run: npx supabase db reset"
    echo "   4. Run: npm run dev"
    echo ""
    exit 1
fi

echo "✅ Docker is running. Starting Supabase local development..."

# Start Supabase
echo "🔄 Starting Supabase services..."
npx supabase start

# Check if successful
if [ $? -ne 0 ]; then
    echo "❌ Failed to start Supabase"
    exit 1
fi

echo "✅ Supabase started successfully!"

# Reset database to apply all migrations
echo "🔄 Applying all migrations..."
npx supabase db reset

# Generate TypeScript types
echo "🔄 Generating TypeScript types..."
npx supabase gen types typescript --local > types/supabase.ts

echo "✅ Database deployment completed!"
echo ""
echo "🎯 Next steps:"
echo "   1. Verify deployment: npm run verify-deployment"
echo "   2. Start development: npm run dev"
echo "   3. Access Studio: http://localhost:54323"
echo ""
echo "📊 Local Supabase URLs:"
npx supabase status