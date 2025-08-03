#!/bin/bash

# IBS By VOV Deployment Script
# This script prepares the project for Coolify deployment

set -e

echo "🚀 Preparing IBS By VOV for Coolify deployment..."

# Colors for output
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
NC='\033[0m' # No Color

# Function to print colored output
print_status() {
    echo -e "${GREEN}✅ $1${NC}"
}

print_warning() {
    echo -e "${YELLOW}⚠️  $1${NC}"
}

print_error() {
    echo -e "${RED}❌ $1${NC}"
}

# Check if we're in the right directory
if [ ! -f "package.json" ] || [ ! -f "coolify.yml" ]; then
    print_error "This script must be run from the project root directory"
    exit 1
fi

print_status "Project root directory confirmed"

# Create necessary directories
mkdir -p logs uploads
print_status "Created logs and uploads directories"

# Check if environment example file exists
if [ ! -f ".env.example" ]; then
    print_error ".env.example file not found"
    exit 1
fi

# Create .env file if it doesn't exist
if [ ! -f ".env" ]; then
    cp .env.example .env
    print_warning "Created .env file from .env.example - please update with your values"
else
    print_status ".env file already exists"
fi

# Validate environment variables
print_status "Validating environment configuration..."

required_vars=(
    "DATABASE_URL"
    "JWT_SECRET"
    "STRIPE_SECRET_KEY"
    "STRIPE_PUBLISHABLE_KEY"
)

for var in "${required_vars[@]}"; do
    if grep -q "^${var}=" .env && ! grep -q "^${var}=$" .env; then
        print_status "$var is configured"
    else
        print_warning "$var needs to be configured in .env"
    fi
done

# Check Docker is installed (for local testing)
if command -v docker &> /dev/null; then
    print_status "Docker is installed"
else
    print_warning "Docker not found - needed for local testing"
fi

# Check if Node.js is installed
if command -v node &> /dev/null; then
    NODE_VERSION=$(node --version)
    print_status "Node.js version: $NODE_VERSION"
else
    print_error "Node.js is required but not installed"
    exit 1
fi

# Install dependencies for both backend and frontend
print_status "Installing backend dependencies..."
cd backend && npm install
cd ..

print_status "Installing frontend dependencies..."
cd frontend && npm install
cd ..

print_status "Installing root dependencies..."
npm install

# Generate Prisma client
print_status "Generating Prisma client..."
cd backend && npx prisma generate
cd ..

# Build applications
print_status "Building backend..."
cd backend && npm run build
cd ..

print_status "Building frontend..."
cd frontend && npm run build
cd ..

# Test Docker builds (optional)
if command -v docker &> /dev/null; then
    echo -e "\n${YELLOW}🐳 Testing Docker builds (optional)...${NC}"
    read -p "Do you want to test Docker builds locally? (y/n): " -n 1 -r
    echo
    if [[ $REPLY =~ ^[Yy]$ ]]; then
        print_status "Testing backend Docker build..."
        cd backend && docker build -t ibs-backend-test .
        cd ..
        
        print_status "Testing frontend Docker build..."
        cd frontend && docker build -t ibs-frontend-test --build-arg NEXT_PUBLIC_API_URL=http://localhost:3001 .
        cd ..
        
        print_status "Docker builds completed successfully"
    fi
fi

# Create deployment checklist
cat > DEPLOYMENT_CHECKLIST.md << EOF
# IBS By VOV Deployment Checklist

## Pre-Deployment
- [ ] Environment variables configured in Coolify
- [ ] Domain name configured and DNS pointing to server
- [ ] SSL certificate ready (Let's Encrypt or custom)
- [ ] Stripe account configured with webhook endpoints
- [ ] Email service configured (for notifications)

## Coolify Configuration
- [ ] Project created in Coolify
- [ ] Git repository connected
- [ ] coolify.yml file uploaded
- [ ] Environment variables set
- [ ] Domain configured with SSL

## Post-Deployment Verification
- [ ] All services healthy and running
- [ ] Database migrations completed
- [ ] Frontend accessible at https://yourdomain.com
- [ ] API health check passing: /api/health
- [ ] User registration working
- [ ] User login working
- [ ] Payment processing working (test mode)
- [ ] File uploads working
- [ ] Email notifications working

## Production Setup
- [ ] Create admin user account
- [ ] Configure backup strategy
- [ ] Set up monitoring and alerts
- [ ] Test all critical user flows
- [ ] Performance optimization applied
- [ ] Security hardening completed

## Go-Live
- [ ] Switch Stripe to live mode
- [ ] Update frontend URLs to production
- [ ] Announce launch to users
- [ ] Monitor for issues in first 24 hours
EOF

print_status "Created DEPLOYMENT_CHECKLIST.md"

# Generate deployment summary
echo -e "\n${GREEN}🎉 Deployment preparation completed!${NC}"
echo -e "\n${YELLOW}Next Steps:${NC}"
echo "1. Review and complete your .env file configuration"
echo "2. Push your code to Git repository"
echo "3. Set up project in Coolify using coolify.yml"
echo "4. Configure environment variables in Coolify"
echo "5. Deploy and follow DEPLOYMENT_CHECKLIST.md"
echo -e "\n${YELLOW}Important Files:${NC}"
echo "- coolify.yml (Coolify configuration)"
echo "- docs/deployment/COOLIFY_DEPLOYMENT.md (detailed guide)"
echo "- DEPLOYMENT_CHECKLIST.md (deployment checklist)"
echo "- .env (environment variables - DO NOT commit to Git)"

echo -e "\n${GREEN}Your IBS By VOV course platform is ready for deployment! 🚀${NC}"