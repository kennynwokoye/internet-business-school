# IBS By VOV - Online Course Platform

## Overview
A comprehensive online course platform that enables instructors to create, manage, and sell courses while providing students with an engaging learning experience.

## Architecture
- **Frontend**: Next.js with TypeScript and Tailwind CSS
- **Backend**: Node.js with Express and TypeScript
- **Database**: PostgreSQL with Prisma ORM
- **Authentication**: JWT with bcrypt
- **Payment**: Stripe integration
- **File Storage**: Cloud storage for videos and resources
- **Deployment**: Coolify container deployment

## Quick Start

### Prerequisites
- Node.js 18+
- PostgreSQL 14+
- npm or yarn

### Installation
```bash
# Clone the repository
git clone <your-repo-url>
cd ibsbyvov

# Install dependencies
npm install

# Set up environment variables
cp .env.example .env

# Start development servers
npm run dev
```

## Project Structure
```
ibsbyvov/
├── backend/          # Express API server
├── frontend/         # Next.js application
├── shared/           # Shared types and utilities
├── docs/             # Documentation
├── scripts/          # Build and deployment scripts
└── docker-compose.yml # Container orchestration
```

## Features
- ✅ User authentication and authorization
- ✅ Course creation and management
- ✅ Video streaming and progress tracking
- ✅ Payment processing with Stripe
- ✅ Discussion forums and Q&A
- ✅ Admin dashboard and analytics
- ✅ Mobile-responsive design
- ✅ Coolify deployment ready

## Documentation
- [Requirements](./requirements.md)
- [Design Specifications](./design.md)
- [Development Tasks](./tasks.md)
- [API Documentation](./docs/api/)
- [Deployment Guide](./docs/deployment/)

## License
MIT License