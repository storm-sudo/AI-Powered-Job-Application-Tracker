# Portfolio Project Showcase: JobTrackr (AI-Powered Job Application Tracker)

## 📌 Project Overview
**JobTrackr** is an enterprise-grade, full-stack web application designed as an AI-augmented job search pipeline manager. It features automated resume-to-JD analysis, personalized cover letter generation, predictive interview preparation advice, and transactional email reminders. The platform is designed to build a robust, beautiful, and secure platform that helps developers and job seekers track their applications and use LLM APIs to optimize their success rates.

### 🌟 Key Tech Stack & Features
- **Frontend**: Next.js 14 / 15 (App Router, React 19/18, TypeScript), Tailwind CSS (Modern utility styles with custom dark-mode theme), Anime.js v4 (Advanced physics-based micro-animations and page entrance transitions), Recharts (Interactive charts and telemetry displays), Lucide React.
- **Backend**: Next.js Route Handlers (RESTful API architecture), Prisma ORM 7 (Integrated with `@prisma/config` and connection management), PostgreSQL (Relational database hosting), Prisma Pg Driver Adapter (`@prisma/adapter-pg` + `pg` Pools) for serverless-ready connections.
- **Services & APIs**: Anthropic SDK (Claude 3.5 Sonnet) & OpenAI SDK (GPT-4o), Resend API (Transactional email system), AWS S3 SDK (Presigned post links for secure client-side resume uploads), Upstash Redis (Sliding-window API rate limiting).
- **Testing & Quality Assurance**: Vitest (Unit test runner), React Testing Library & `@testing-library/jest-dom`.

---

## 🏗️ Architecture & Core Components

```mermaid
graph TD
  User((User)) -->|Browser| Frontend[Next.js App Router]
  Frontend -->|API requests| Handlers[API Route Handlers]
  Handlers -->|Database queries| Prisma[Prisma ORM]
  Prisma -->|Read/Write| Postgres[(PostgreSQL Database)]
  Handlers -->|AI parsing| LLM[Anthropic Claude / OpenAI]
  Handlers -->|File uploads| S3[(Amazon S3 Bucket)]
  Handlers -->|Transactional mail| Resend[Resend Mail Service]
  Handlers -->|Rate Limiting| Upstash[Upstash Redis]
```

---

## ⚡ Key Features

- **📊 Advanced Analytics Dashboard**: Real-time visualization of job search pipeline stats, average application match scores, interactive calendar timelines, and status funnel ratios.
- **📋 Kanban Board & Detailed Tables**: Drag-and-drop board stage management (powered by `@dnd-kit/core`), complete with filtering, multi-field search, column sorting, pagination, bulk operations, and CSV reports generation.
- **🧠 Resume-to-JD Fit Analysis**: Leverages LLMs (Anthropic Claude 3.5 Sonnet / OpenAI GPT-4o) to evaluate resume compatibility, outputting a parsed match score percentage, strengths/gaps, missing keywords, and recommended section improvements.
- **📝 Automated Cover Letter & Q&A Prep**: Instant generation of contextual, human-toned cover letters tailored to the specific JD, plus customized lists of potential technical, behavioral, and system design questions.
- **📄 Resume Manager & S3 Uploads**: File uploader supporting PDFs, default selector, and database synchronization. Includes simulated local storage mocks when AWS S3 is unconfigured.
- **⏰ Smart Reminders & Calendar Logs**: Integration with Resend email api to dispatch scheduled email reminders for upcoming application deadlines, interview prep alerts, and follow-ups.
- **🛡️ Secure Auth & RBAC**: NextAuth v5 configuration supporting secure email/password credentials hashing (via `bcryptjs`), Google OAuth, session role-guarding, and Edge middleware route protection.
- **⚙️ Admin Console**: Access management control, live cost evaluation (token usage tracking), and system metric logging.

---

## 🛠️ Tech Stack & Tooling

- **Frontend & Routing**: Next.js 14 (App Router), React 18, TypeScript, Tailwind CSS.
- **Database & State**: PostgreSQL, Prisma ORM 7, Prisma Pg Driver Adapter (Rust-free serverless connection).
- **Authentication**: NextAuth.js v5 (auth.js).
- **Animations**: anime.js v4 (high-performance modular animations).
- **Third-Party APIs**: Anthropic Claude SDK, OpenAI SDK, Resend Mail, AWS S3 Client.
- **Validation**: Zod (strict API request schema checks).
- **Testing**: Vitest, `@testing-library/react`.

---

## 🚀 Getting Started

### 1. Prerequisites
- Node.js 18+ installed.
- PostgreSQL database running locally or hosted on the cloud.

### 2. Environment Setup
Create a `.env` file in the root directory and configure the variables (refer to `.env.local.example`):
```env
# Database Connections
DATABASE_URL="postgresql://postgres:PASSWORD@localhost:5432/JOB"

# NextAuth Configuration
NEXTAUTH_URL="http://localhost:3000"
NEXTAUTH_SECRET="your-32-character-secret"

# OAuth (Optional)
GOOGLE_CLIENT_ID=""
GOOGLE_CLIENT_SECRET=""

# AI Engine Keys (Optional — Fallback mock data used if keys are absent)
ANTHROPIC_API_KEY=""
OPENAI_API_KEY=""

# Email Reminders (Optional — Falls back to stdout console logging if absent)
RESEND_API_KEY=""

# S3 File Storage (Optional — Falls back to local directory uploads if absent)
AWS_ACCESS_KEY_ID=""
AWS_SECRET_ACCESS_KEY=""
AWS_S3_BUCKET_NAME=""
```

### 3. Database Sync & Seeding
Deploy database schemas and seed the PostgreSQL database with the default demo candidate profile (`demo@jobtracker.dev` / `Demo1234!`):
```bash
# Push schema changes
npx prisma db push

# Generate client
npx prisma generate

# Seed mock listings
npm run db:seed
```

### 4. Running the Development Server
```bash
npm run dev
```
Open [http://localhost:3000](http://localhost:3000) to view the application.

---

## 🧪 Testing & Validation

Run unit tests covering utility algorithms, date parsing logic, and schema helpers:
```bash
npm run test
```

All TypeScript definitions compile successfully:
```bash
npm run type-check
```

---

## 💎 Production Optimizations & Edge Cases Handles

1. **Lightweight Edge Middleware**: Splitted NextAuth configuration into `auth.config.ts` (Edge-compatible core options) and `auth.ts` (server-side adapters, Prisma imports, credentials verify). This resolves Node module conflicts (e.g. `node:util/types` or `pg` socket pools) inside Next.js edge middleware.
2. **Zero-Config Developer Fallbacks**: If AWS S3 credentials, AI keys, or Resend keys are missing, the app switches to developer fallback mode (mock PDF parsers, console email logger, and structured AI response generators), ensuring immediate functionality.
3. **Zod Query Boundaries**: All API routes validate search params using Zod with `try/catch` checks, returning clean `400 Bad Request` JSON payloads rather than crashing Next.js rendering threads.
4. **Optimized CSR Prerendering**: Wrapped query-dependent page features in `<Suspense>` blocks to prevent Next.js static bailing-out build errors.
