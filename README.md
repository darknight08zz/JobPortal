# JobPortal — Find Your Dream Job | Hire Top Talent

A production-grade, full-stack job listing platform built with **Next.js 16**, **Prisma**, **MongoDB**, and **NextAuth.js**. Features a complete job seeker and employer experience — from posting jobs and managing applications, to real-time notifications and transactional email alerts.

---

## ✨ Features

### For Job Seekers
- 🔍 **Smart Job Discovery** — Filter by keyword, location, job type, and salary range
- 📄 **One-Click Apply** — Submit applications with cover letters instantly
- 📊 **Personal Dashboard** — Track application statuses in real-time
- 🔔 **Live Notifications** — Bell icon with polling for instant updates
- 📧 **Email Alerts** — Receive emails when your application status changes
- 👤 **Profile Management** — Upload resume, manage bio, track profile completion %

### For Employers
- 📝 **Post Jobs** — Rich job creation form with salary ranges, requirements, and deadlines
- 📋 **Application Pipeline** — Review, shortlist, reject, or accept candidates
- 📬 **Instant Alerts** — Email notification on every new application received
- 🏢 **Company Profile** — Set up your employer brand and company info
- 📈 **Analytics Dashboard** — Stats cards showing open roles and application counts

### Platform-Wide
- 🔐 **Auth** — Email/password and Google OAuth (NextAuth.js)
- 🌐 **SEO** — Full metadata, Open Graph tags, dynamic page titles
- 📱 **Responsive** — Mobile-first, with a floating bottom nav on dashboards
- ⚡ **Performance** — Skeleton loading states, SWR polling, optimized fonts
- 🛡️ **Error Handling** — Branded 404/500 pages, graceful API error shapes

---

## 🛠️ Tech Stack

| Layer | Technology |
|-------|-----------|
| **Framework** | Next.js 16 (App Router, Turbopack) |
| **Language** | TypeScript 5 |
| **Database** | MongoDB (via Prisma ORM) |
| **Auth** | NextAuth.js v4 (credentials + Google OAuth) |
| **UI** | shadcn/ui (Radix UI base), Tailwind CSS v4 |
| **Forms** | React Hook Form + Zod validation |
| **Email** | Nodemailer (SMTP-based transactional email) |
| **File Upload** | Cloudinary (resume/document storage) |
| **Notifications** | SWR polling (30s interval), Sonner toasts |
| **Styling** | Tailwind CSS, tw-animate-css, custom design tokens |

---

## 🚀 Getting Started

### Prerequisites

- **Node.js** v18+ 
- **MongoDB** — A running instance (local or [MongoDB Atlas](https://www.mongodb.com/atlas))
- **npm** or **pnpm**

### 1. Clone the Repository

```bash
git clone https://github.com/your-username/job-listing-portal.git
cd job-listing-portal
```

### 2. Install Dependencies

```bash
npm install
```

### 3. Set Up Environment Variables

Create a `.env.local` file in the project root (see [Environment Variables](#-environment-variables) below for all required keys):

```bash
cp .env.example .env.local
```

Then fill in your values.

### 4. Set Up the Database

```bash
npx prisma generate
npx prisma db push
```

### 5. Run the Development Server

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) in your browser.

---

## 🔑 Environment Variables

Create a `.env.local` file in the root of the project with the following variables:

```env
# ─── Database ───────────────────────────────────────────────────────────────
DATABASE_URL="mongodb+srv://<user>:<password>@cluster.mongodb.net/jobportal"

# ─── NextAuth ────────────────────────────────────────────────────────────────
NEXTAUTH_URL="http://localhost:3000"
NEXTAUTH_SECRET="your-random-secret-at-least-32-chars"

# ─── Google OAuth (optional) ─────────────────────────────────────────────────
GOOGLE_CLIENT_ID="your-google-client-id"
GOOGLE_CLIENT_SECRET="your-google-client-secret"

# ─── Cloudinary (resume uploads) ─────────────────────────────────────────────
NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME="your-cloudinary-cloud-name"
CLOUDINARY_API_KEY="your-cloudinary-api-key"
CLOUDINARY_API_SECRET="your-cloudinary-api-secret"

# ─── Email / SMTP (transactional emails) ─────────────────────────────────────
# Use Mailtrap (dev), Brevo, SendGrid, or any SMTP provider
SMTP_HOST="smtp.mailtrap.io"
SMTP_PORT="587"
SMTP_USER="your-smtp-username"
SMTP_PASS="your-smtp-password"
SMTP_FROM="noreply@jobportal.com"
```

> **Note:** Without SMTP credentials, email sending is safely skipped. All other features remain fully functional.

---

## 📁 Project Structure

```
job-listing-portal/
├── app/
│   ├── (auth)/               # Login & Register pages
│   ├── api/                  # All API routes
│   │   ├── applications/     # Application CRUD + status updates
│   │   ├── jobs/             # Job listing CRUD
│   │   ├── notifications/    # Notifications + read tracking
│   │   ├── profile/          # Employer & seeker profile APIs
│   │   └── upload/           # Resume upload (Cloudinary)
│   ├── employer/             # Employer dashboard & job management
│   ├── job-seeker/           # Job seeker dashboard & profile
│   ├── jobs/                 # Public job listing & detail pages
│   ├── error.tsx             # Global 500 error page
│   ├── not-found.tsx         # Global 404 page
│   ├── layout.tsx            # Root layout + SEO metadata
│   └── page.tsx              # Landing page
├── components/
│   ├── ui/                   # shadcn/ui base components
│   ├── DashboardShell.tsx    # Dashboard layout wrapper
│   ├── DashboardSidebar.tsx  # Sidebar navigation
│   ├── MobileBottomNav.tsx   # Mobile bottom navigation
│   ├── NotificationBell.tsx  # Real-time notification bell
│   ├── ApplyButton.tsx       # Application submission widget
│   └── ...                   # Other feature components
├── lib/
│   ├── auth.ts               # NextAuth configuration
│   ├── db.ts                 # Prisma client singleton
│   ├── mail.ts               # Nodemailer email utility
│   └── validations.ts        # Zod schemas
├── prisma/
│   └── schema.prisma         # Database schema (MongoDB)
└── hooks/                    # Custom React hooks
```

---

## 📜 Available Scripts

| Script | Description |
|--------|-------------|
| `npm run dev` | Start the development server |
| `npm run build` | Create a production build |
| `npm run start` | Start the production server |
| `npm run lint` | Run ESLint |
| `npx prisma studio` | Open Prisma Studio for database inspection |
| `npx prisma db push` | Push schema changes to the database |

---

## 🔒 Authentication Flow

1. **Registration** — Users register as either **Job Seeker** or **Employer**
2. **Google OAuth** — New Google users are prompted to select their role
3. **Session** — NextAuth JWT sessions with role-based middleware routing
4. **Protection** — All dashboard routes are protected via `getServerSession`

---

## 📬 Notification System

Every key event triggers both an **in-app notification** and an **email**:

| Event | Recipient | Trigger |
|-------|-----------|---------|
| New application received | Employer | Job seeker submits application |
| Application under review | Job Seeker | Employer marks as Reviewed |
| Application shortlisted | Job Seeker | Employer marks as Shortlisted |
| Application rejected | Job Seeker | Employer marks as Rejected (with reason) |
| Application accepted | Job Seeker | Employer marks as Accepted |

---

## 🌐 Deployment

### Deploy to Vercel (Recommended)

1. Push to GitHub
2. Import the repository on [vercel.com](https://vercel.com)
3. Set all environment variables in the Vercel dashboard
4. Deploy — Vercel auto-detects Next.js

### Environment Checklist Before Deploy

- [ ] `DATABASE_URL` — MongoDB Atlas connection string
- [ ] `NEXTAUTH_URL` — Set to your production domain
- [ ] `NEXTAUTH_SECRET` — Use a secure random string (`openssl rand -base64 32`)
- [ ] `GOOGLE_CLIENT_ID` / `GOOGLE_CLIENT_SECRET` — Add production redirect URIs in Google Console
- [ ] Cloudinary credentials configured
- [ ] SMTP credentials set for email delivery

---

## 📄 License

MIT License — see [LICENSE](./LICENSE) for details.

---

<div align="center">
  Built with ❤️ using Next.js, Prisma, and MongoDB
</div>
