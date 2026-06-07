# OpsLens: Internal Workflow Intelligence Dashboard

OpsLens is a production-grade, modern, and fully responsive dashboard application built to help teams manage work, users, and operational insights in one place.

## Tech Stack
- **Framework**: [Next.js 16 (App Router)](https://nextjs.org/)
- **Language**: TypeScript (Strict Mode)
- **UI & Styling**: Tailwind CSS, `shadcn/ui` (Base UI v4 variants), `lucide-react`
- **Database ORM**: Prisma 6 connecting to PostgreSQL
- **Authentication**: JWT-based session management, bcrypt password hashing, Edge-runtime RBAC (`proxy.ts`)
- **Data Validation**: Zod
- **Analytics**: Recharts
- **Storage**: Supabase Storage (for avatars)
- **External API**: OpenWeatherMap

## Core Features
1. **Secure Authentication & RBAC**: Edge-runtime route protection ensuring only Admins can access user management. Uses `httpOnly` secure cookies.
2. **Projects CRUD**: Full lifecycle management of projects including soft-deletes and data-table views.
3. **Tasks CRUD**: Assign tasks to projects and users. Track priorities and status using visual badges.
4. **Analytics Dashboard**: Aggregated insights using Recharts. View workload distribution, recent activity logs, and real-time weather.
5. **User Management**: Admin-only area to invite, edit, or disable team members securely.
6. **Profile Customization**: Users can update their passwords securely and upload profile pictures directly to a Supabase storage bucket.
7. **Premium Design**: Dark/Light mode support out of the box using Next Themes, built upon custom base UI aesthetics.

## Local Setup

### 1. Prerequisites
- Node.js (v18+)
- PostgreSQL Database
- Supabase Account (for storage)
- OpenWeatherMap API Key

### 2. Installation
```bash
npm install
```

### 3. Environment Variables
Create a `.env.local` file in the root directory:
```env
# Database
DATABASE_URL="postgresql://user:password@localhost:5432/opslens"

# Authentication
JWT_SECRET="your_super_secret_key_minimum_32_chars"

# File Storage (Supabase)
NEXT_PUBLIC_SUPABASE_URL="https://your-project-id.supabase.co"
SUPABASE_SERVICE_ROLE_KEY="your-service-role-key"

# External APIs
OPENWEATHER_API_KEY="your_openweather_api_key"
```

### 4. Database Setup
```bash
# Push Prisma schema to your database
npx prisma db push

# Seed the database with demo users (Admin and regular User)
npm run db:seed
```

### 5. Start Development Server
```bash
npm run dev
```

Visit `http://localhost:3000` to access the application.

### Demo Credentials
- **Admin**: `admin@opslens.dev` / `Admin@123`
- **User**: `rahul@opslens.dev` / `User@1234`

## Project Architecture
- `src/app`: Next.js App Router endpoints, layouts, and pages.
- `src/components`: UI components organized by domain (`auth`, `projects`, `tasks`, `users`, `dashboard`, `shared`).
- `src/lib`: Core utility functions (DB connection, session management, API responses).
- `src/services`: Data access layer abstracting Prisma queries.
- `src/validations`: Zod schemas for shared full-stack data validation.
- `src/proxy.ts`: Edge-runtime middleware for JWT validation and routing protection.

## License
Proprietary / Internal Use Only.
