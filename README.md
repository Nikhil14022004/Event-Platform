# EventHub — Event Management & Registration Platform

A full-stack event management and registration platform where organizations sign up, create events, build custom no-code landing pages, design dynamic registration forms, manage free ticket categories & capacity limits, publish public event links, and manage participants from a dashboard.

---

## Tech Stack & Rationale

| Layer | Choice | Why |
|---|---|---|
| **Framework** | Next.js 15 (App Router, TypeScript) | Unified full-stack framework with Server Components, API Route Handlers, strong end-to-end type safety, and seamless Vercel/Node deployment. |
| **Database** | PostgreSQL (Supabase) + Prisma ORM | Relational tables (`Organization`, `Event`, `TicketCategory`, `Registration`, `Admin`) enforce foreign-key integrity and atomic seat-count transactions, while `Json` columns (`landingPageConfig`, `formSchema`, `formData`) store flexible landing page layouts and dynamic form schemas without rigid migrations. |
| **Authentication** | `bcryptjs` + `jose` (HS256 JWT in `HttpOnly` cookies) | Industry-standard password hashing (12 salt rounds) and stateless signed cookies with strict server-side ownership checks. |
| **Validation** | `zod` | Shared schema validation across API routes and client forms. |
| **Email** | `nodemailer` | Supports SMTP (Mailtrap, Gmail, Resend SMTP) with automatic Ethereal test fallback when SMTP credentials are not configured. |
| **Styling & QR** | Tailwind CSS v4, `lucide-react`, `qrcode` | Responsive mobile/tablet/desktop UI and scannable QR ticket passes. |

---

## Database Schema (ER Diagram)

```mermaid
erDiagram
    Organization ||--o{ Event : owns
    Event ||--o{ TicketCategory : has
    Event ||--o{ Registration : collects
    TicketCategory ||--o{ Registration : categorizes

    Organization {
        string id PK
        string name
        string email UK
        string phone
        string passwordHash
        string logoUrl
        string description
        boolean isActive
        datetime createdAt
    }

    Event {
        string id PK
        string organizationId FK
        string slug UK
        string name
        string description
        string category
        datetime date
        string startTime
        string endTime
        enum mode
        string venue
        json landingPageConfig
        json formSchema
        int maxRegistrations
        datetime registrationStart
        datetime registrationEnd
        enum status
        boolean isTakenDown
    }

    TicketCategory {
        string id PK
        string eventId FK
        string name
        int quantity
        int registeredCount
        int sortOrder
    }

    Registration {
        string id PK
        string registrationCode UK
        string eventId FK
        string ticketCategoryId FK
        string participantName
        string participantEmail
        string participantPhone
        json formData
        enum status
        datetime createdAt
    }

    Admin {
        string id PK
        string name
        string email UK
        string passwordHash
    }
```

---

## Local Setup Steps

1. **Clone & install dependencies**:
   ```bash
   git clone https://github.com/Nikhil14022004/Event-Platform.git
   cd Event-Platform
   npm install
   ```

2. **Configure environment variables**:
   Copy `.env.example` to `.env` and fill in your PostgreSQL (`DATABASE_URL` & `DIRECT_URL`), `JWT_SECRET`, `NEXT_PUBLIC_APP_URL`, and optional SMTP settings:
   ```bash
   cp .env.example .env
   ```

3. **Push Prisma schema & seed demo accounts**:
   ```bash
   npx prisma db push
   npm run db:seed
   ```

4. **Run the development server**:
   ```bash
   npm run dev
   ```
   Open [http://localhost:3000](http://localhost:3000).

---

## Test Credentials

- **Organization Account**:
  - Login URL: `/login`
  - Email: `demo@techfest.org`
  - Password: `DemoOrg123!`
- **Platform Admin Account (Bonus Module 10)**:
  - Login URL: `/admin/login`
  - Email: `admin@eventhub.local`
  - Password: `AdminPass123!`

---

## Features Completed

### Core Modules (1–9)
- **Module 1 — Organization Registration & Auth**: Sign-up with logo upload, login, logout, `bcryptjs` password hashing, `HttpOnly` JWT cookie, server-side `requireOrganization()` guard.
- **Module 2 — Organization Dashboard**: Live KPIs (total events, active events, total registrations), upcoming vs past events, recent registrations, quick create action.
- **Module 3 — Event Creation**: Basic details, online/offline/hybrid mode, organizer/contact info, banner/logo uploads, unique readable slug generation, edit & delete.
- **Module 4 — Landing Page Builder**: 3 templates (`Modern`, `Classic`, `Minimal`), custom colors & fonts, hero heading/subheading/highlights, banner upload, 7 section types with up/down reordering and live/full-width preview.
- **Module 5 — Dynamic Registration Form Builder**: Quick-add presets + custom fields across 10 field types (`short_text`, `long_text`, `email`, `phone`, `number`, `dropdown`, `radio`, `checkbox`, `date`, `file`), required/optional toggles, custom options, min/max validation rules, live preview.
- **Module 6 — Ticket Categories & Capacity**: Multiple free ticket categories, per-category seat quantities, overall `maxRegistrations`, registration start/end dates, automatic closure.
- **Module 7 — Publishing & Public Link**: Public `/event/[slug]` accessible without login, publish/unpublish/close/cancel controls, copyable link.
- **Module 8 — Participant Registration**: Atomic Prisma transaction preventing overselling, unique `REG-YYYY-XXXXXX` ID, confirmation email (`nodemailer`), confirmation page with **downloadable QR code ticket** (Bonus).
- **Module 9 — Event Management Dashboard**: Per-event stats, registrations-over-time chart (Bonus), search by name/email/phone, filter by ticket category & date, full participant response modal, CSV export.

### Bonus Features
- **Module 10 — Platform Admin Panel** (`/admin` & `/admin/login`): Separate admin auth, view all organizations/events/registrations, activate/deactivate organizations, take down/restore events.
- **Downloadable QR Ticket**: Scannable QR pass generated with `qrcode` on confirmation page.
- **Multiple Landing Templates (3)** & **Registrations-Over-Time Chart**.

---

## Assumptions
- All registrations are free (no payment gateway required).
- Uploaded images are stored locally in `public/uploads/` (can be swapped to S3/Cloudinary in `src/app/api/upload/route.ts` for serverless multi-instance production).
- When `SMTP_USER` is not set in `.env`, `nodemailer` falls back to an Ethereal sandbox account so registrations never fail due to missing email credentials.

---

## Security & Penetration Testing
See [SECURITY_TESTING.md](./SECURITY_TESTING.md) for detailed step-by-step penetration testing procedures covering authentication, IDOR/cross-organization isolation, privilege escalation, capacity race conditions, CSV injection, and file upload hardening.
