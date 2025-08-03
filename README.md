# Firebase to Supabase Migration - Internet Business School

This project migrates the Internet Business School platform from Firebase + Firestore to Supabase + PostgreSQL, deployed on Hostinger VPS with Coolify.

## 🚀 Key Benefits

- **70-80% Cost Reduction**: From $175-350/month to $50-80/month
- **Better Performance**: PostgreSQL with optimized queries
- **Enhanced Security**: Row Level Security (RLS) policies
- **Git-based Deployment**: Easy deployment via Coolify

## 📁 Project Structure

```
├── migrations/           # PostgreSQL schema migrations
├── scripts/             # Migration scripts (export/import)
├── server/              # Express.js API server
├── .env.supabase.example # Environment variables template
├── docker-compose.yml   # Production deployment
├── MIGRATION_GUIDE.md   # Detailed migration steps
└── README.md           # This file
```

## 🛠 Quick Start

### 1. Environment Setup

```bash
cp .env.supabase.example .env.local
# Edit .env.local with your actual credentials
```

### 2. Database Migration

```bash
# Export data from Firebase
npm run migrate:export

# Import data to Supabase
npm run migrate:import

# Migrate storage files
npm run migrate:storage
```

### 3. Development

```bash
npm install
npm run dev
```

### 4. Production Deployment

```bash
# Deploy to Coolify
npm run deploy:production
```

## 📋 Migration Phases

1. **Infrastructure Setup** - Deploy Supabase on Coolify
2. **Database Migration** - Schema + data migration
3. **Storage Migration** - File migration with URL mapping
4. **Application Updates** - Replace Firebase with Supabase
5. **API Server** - Deploy Express.js webhooks/jobs server
6. **Testing** - Comprehensive validation
7. **Go Live** - DNS + SSL configuration

## 🔧 Services Architecture

- **Frontend**: Next.js (Port 3000)
- **API Server**: Express.js (Port 3001)
- **Database**: PostgreSQL via Supabase
- **Storage**: Supabase Storage
- **Deployment**: Coolify on Hostinger VPS

## 📄 Documentation

- [Migration Guide](./MIGRATION_GUIDE.md) - Step-by-step instructions
- [Environment Variables](./.env.supabase.example) - Configuration template

## 🔗 URLs

- **Coolify Dashboard**: http://31.97.193.90:8000/
- **Production Site**: https://internetbusiness.school
- **GitHub Repository**: https://github.com/kennynwokoye/internet-business-school

## 🎯 Features Migrated

- ✅ User authentication (Firebase Auth → Supabase Auth)
- ✅ Database (Firestore → PostgreSQL)
- ✅ File storage (Firebase Storage → Supabase Storage)
- ✅ Payment processing (Paystack + Stripe webhooks)
- ✅ Background jobs (Affiliate payouts, abandoned carts)
- ✅ Email notifications (Brevo integration)
- ✅ Course management and access control

## 🚀 Deployment Ready

This project is configured for immediate deployment to Coolify with Git-based deployment strategy.