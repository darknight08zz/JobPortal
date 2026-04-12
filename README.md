# JobPortal — Find Your Dream Job | Hire Top Talent

A production-grade, full-stack job listing platform built with **Next.js 16**, **Prisma**, **MongoDB**, and **NextAuth.js**. Features a complete job seeker and employer experience — from posting jobs and managing applications, to real-time notifications and transactional email alerts.

[![Deploy with Vercel](https://vercel.com/button)](https://vercel.com/new/clone?repository-url=https://github.com/darknight08zz/job-listing-portal)

---

## ✨ Features

### For Job Seekers
- 🔍 **Smart Job Discovery** — Filter by keyword, location, job type, and salary range.
- 📄 **One-Click Apply** — Submit applications with cover letters instantly.
- 📊 **Personal Dashboard** — Track application statuses in real-time.
- 🔔 **Live Notifications** — Bell icon with polling for instant updates.
- 📧 **Email Alerts** — Receive emails when your application status changes.
- 👤 **Profile Management** — Upload resume, manage bio, track profile completion %.

### For Employers
- 📝 **Post Jobs** — Rich job creation form with salary ranges, requirements, and deadlines.
- 📋 **Application Pipeline** — Review, shortlist, reject, or accept candidates.
- 📬 **Instant Alerts** — Email notification on every new application received.
- 🏢 **Company Profile** — Set up your employer brand and company info.
- 📈 **Analytics Dashboard** — Stats cards showing open roles and application counts.

---

## 🏗️ Architecture

```mermaid
graph TD
    A[Frontend: Next.js + Tailwind CSS] --> B(API Routes: Next.js)
    B --> C[ORM: Prisma]
    C --> D[(Database: MongoDB Atlas)]
    B --> E[Storage: Cloudinary]
    B --> F[Email: SMTP / Nodemailer]
    B --> G[Monitoring: Sentry]
```

---

## 🛠️ Tech Stack

| Layer | Technology |
|-------|-----------|
| **Framework** | Next.js 16 (App Router, Turbopack) |
| **Language** | TypeScript 5 |
| **Database** | MongoDB (via Prisma ORM) |
| **Auth** | NextAuth.js v4 (credentials + Google OAuth) |
| **UI** | shadcn/ui (Radix/Base UI), Tailwind CSS v4 |
| **Forms** | React Hook Form + Zod validation |
| **Email** | Nodemailer (SMTP-based transactional email) |
| **File Upload** | Cloudinary (resume/document storage) |
| **Monitoring** | Sentry (Error & performance tracking) |

---

## 🚀 Getting Started

### Prerequisites

- **Node.js** v18+ 
- **MongoDB Atlas** account (free tier works)
- **Cloudinary** account (for resume storage)
- **Google Cloud Console** account (for Google OAuth)

### 1. Clone & Install

```bash
git clone https://github.com/darknight08zz/job-listing-portal.git
cd job-listing-portal
npm install
```

### 2. Configure Environment

Create a `.env.local` file in the project root:

```bash
cp .env.example .env.local
```

### 3. Initialize Database

```bash
npx prisma generate
npx prisma db push
npx prisma db seed
```

### 4. Launch

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) in your browser.

---

## 🔑 Environment Variables

| Variable | Description | Required? | Source |
|----------|-------------|-----------|--------|
| `DATABASE_URL` | MongoDB connection string | Yes | MongoDB Atlas |
| `NEXTAUTH_SECRET` | Secret for session encryption | Yes | `openssl rand -base64 32` |
| `NEXTAUTH_URL` | Canonical URL of your app | Yes | Localhost or Domain |
| `GOOGLE_CLIENT_ID` | Google OAuth Client ID | Yes | Google Cloud Console |
| `GOOGLE_CLIENT_SECRET` | Google OAuth Client Secret | Yes | Google Cloud Console |
| `CLOUDINARY_CLOUD_NAME`| Cloudinary Cloud Name | Yes | Cloudinary Console |
| `CLOUDINARY_API_KEY` | Cloudinary API Key | Yes | Cloudinary Console |
| `CLOUDINARY_API_SECRET` | Cloudinary API Secret | Yes | Cloudinary Console |
| `SMTP_HOST` | SMTP Host for emails | No | Mailtrap / Gmail / etc. |
| `SMTP_USER` | SMTP Username | No | SMTP Provider |
| `SMTP_PASS` | SMTP Password | No | SMTP Provider |
| `SENTRY_DSN` | Sentry DSN for monitoring | No | Sentry.io |

---

## 📁 Database Management

- **Migrations**: Since we use MongoDB, we use `npx prisma db push` to sync the schema to the database.
- **Seeding**: Run `npx prisma db seed` to populate the database with a test employer (`employer@example.com`), a job seeker (`seeker@example.com`), and sample jobs. (Password: `password123`).
- **Inspection**: Run `npx prisma studio` to view and edit data in a visual dashboard.

---

## 🌐 Deployment (Vercel)

1. **Connect**: Push your repo to GitHub and import it on Vercel.
2. **Configure**: Add the environment variables from your `.env.local` to the Vercel project settings.
3. **Database**: Ensure your MongoDB Atlas IP Whitelist includes `0.0.0.0/0` to allow Vercel function access.
4. **Deploy**: Vercel will auto-detect Next.js and build the application.

---

## 🤝 Contributing

We welcome contributions! Please see [CONTRIBUTING.md](./CONTRIBUTING.md) for our branch naming conventions and PR process.

---

## 📄 License

MIT License — see [LICENSE](./LICENSE) for details.

---

<div align="center">
  Built with ❤️ using Next.js, Prisma, and MongoDB
</div>
