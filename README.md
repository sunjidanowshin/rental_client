# RentGear — Equipment Rental Platform (Client)

RentGear is a modern equipment rental marketplace where equipment owners list
their gear and customers browse, book, and rent it for a specific period. This
repository is the **Next.js client** for the platform, built for
**Assignment 9 — Category 003**.

> **Status:** Day 2 — project setup, theme, layout shell, and email/password
> authentication with a protected dashboard. Equipment flows, role dashboards,
> and Stripe payments are planned in the next milestones.

## Live URL

_To be added after deployment._

## Purpose

The platform connects equipment owners and customers through a transparent,
secure rental marketplace. Customers can find equipment based on their
requirements, book it for flexible periods, and pay online, while owners and
admins manage listings, rentals, and users from role-based dashboards.

## Tech Stack

| Area | Choice |
| --- | --- |
| Framework | Next.js 16 (App Router) |
| Language | JavaScript |
| UI | React 19, Tailwind CSS 4, DaisyUI 5 |
| Animation | Framer Motion |
| Authentication | BetterAuth with the MongoDB adapter |
| Database | MongoDB (driver) |
| Payments | Stripe — next milestone |

## npm Packages Used

### Runtime dependencies

| Package | Version | Purpose |
| --- | --- | --- |
| `next` | 16.5.0 | React framework and App Router |
| `react` | 19.3.1 | UI library |
| `react-dom` | 19.3.1 | React DOM renderer |
| `framer-motion` | 15.0.1 | Page and section animations |
| `better-auth` | 1.7.29 | Authentication and session management |
| `mongodb` | 7.10.0 | MongoDB driver for the BetterAuth adapter and data access |
| `sonner` | 2.0.8 | Toast notifications for auth and dashboard actions |

### Development dependencies

| Package | Version | Purpose |
| --- | --- | --- |
| `tailwindcss` | 4.3.3 | Utility-first CSS |
| `@tailwindcss/turbopack` | 4.3.3 | Tailwind integration for Turbopack |
| `daisyui` | 5.8.3 | Component classes and custom theme system |
| `eslint` | ^10 | Linting |
| `eslint-config-next` | 16.5.0 | Next.js ESLint rules |

## What Is Included (Day 1)

- Next.js App Router project in JavaScript, using the `app/` directory and the
  `@/*` import alias.
- Custom **red (`#DC2626`) and white** DaisyUI theme named `rentgear`, defined
  with DaisyUI 5 theme tokens in `app/globals.css`.
- Responsive **Navbar** with logo, desktop links, animated mobile menu, and
  Login/Register actions.
- Responsive **Footer** with brand blurb, explore links, categories, contact
  details, and social icons (including the new X logo).
- **Home placeholder** with an animated hero (Framer Motion), trust badges, a
  featured gear preview card, a "Why RentGear" feature section, and a CTA band.
- Route placeholders for `/equipment`, `/about`, `/contact`, `/login`, and
  `/register` so navigation works while the real pages are built.
- Global `app/loading.js` spinner and a branded `app/not-found.js` 404 page.
- Environment variables in `.env.local`, with a committed `.env.example`
  template. Env files are ignored by git.
- Self-hosted Inter font via `next/font`.

## What Is Included (Day 2)

- **BetterAuth** configured with the **MongoDB adapter**, email/password login,
  secure cookie sessions, and a `role` field on every user that defaults to
  `customer`.
- **Register page** (`/register`) with full name, email, profile photo URL, and
  password. The password rules (one uppercase, one lowercase, at least 6
  characters) are validated inline and shown as a live checklist.
- **Login page** (`/login`) with email/password, a show/hide password toggle,
  "keep me signed in", and a safe `?redirect=` target.
- **Sonner toasts** for validation errors, failed logins, and successful
  registration/login/logout.
- **Session-aware navbar** that shows `Dashboard` and `Logout` when a user is
  signed in, and `Login`/`Register` otherwise.
- **Protected `/dashboard` route** using a `PrivateRoute` wrapper. It waits for
  the session to load before redirecting, so a signed-in user is **not** sent to
  the login page on refresh. Unauthenticated visitors are redirected to
  `/login?redirect=/dashboard`.
- **Dashboard placeholder** that greets the user, shows their photo, email,
  role, and member-since date, and previews upcoming customer modules.
- **Shared auth shell** with a red brand panel on desktop and a white form card.

## Planned Features

- Google authentication (the provider is already wired and activates when
  `GOOGLE_CLIENT_ID` and `GOOGLE_CLIENT_SECRET` are set).
- Role-protected dashboards: customer rentals/favorites/profile, owner
  equipment/rentals/profile, and admin users/equipment/rentals/profile.
- All Equipment page with server-side search, filters, sorting, and pagination.
- Equipment details with favorites, booking modal, availability checks, and
  Stripe checkout with payment records.
- Dashboard analytics, automated booking status updates, and email
  notifications.

## Getting Started

### Prerequisites

- Node.js 20+ (tested with Node 26)
- npm
- A MongoDB database (local or MongoDB Atlas). Authentication creates its
  collections on first use.

### Installation

```bash
npm install
```

### Environment variables

Copy the template and fill in your values:

```bash
cp .env.example .env.local
```

| Variable | Required | Description |
| --- | --- | --- |
| `NEXT_PUBLIC_APP_URL` | Yes | Public URL of the app (`http://localhost:3000` locally) |
| `NEXT_PUBLIC_API_URL` | Yes | Base URL of the Express API server |
| `MONGODB_URI` | Yes | MongoDB connection string including the database name |
| `BETTER_AUTH_URL` | Yes | Base URL BetterAuth uses (`http://localhost:3000` locally) |
| `BETTER_AUTH_SECRET` | Yes | Long random secret used to sign sessions |
| `GOOGLE_CLIENT_ID` | No | Google OAuth client ID |
| `GOOGLE_CLIENT_SECRET` | No | Google OAuth client secret |
| `NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY` | No | Stripe publishable key |
| `STRIPE_SECRET_KEY` | No | Stripe secret key (server-side only) |
| `NEXT_PUBLIC_IMGBB_API_KEY` | No | imgbb API key for image uploads |

Generate a BetterAuth secret with:

```bash
node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"
```

### Run locally

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

### Production build

```bash
npm run build
npm start
```

### Lint

```bash
npm run lint
```

## Project Structure

```text
.
├── app/
│   ├── layout.js            # Root layout: font, metadata, navbar, footer, toasts
│   ├── page.js              # Home page
│   ├── loading.js           # Global loading UI
│   ├── not-found.js         # Custom 404 page
│   ├── globals.css          # Tailwind + custom DaisyUI theme
│   ├── api/auth/[...all]/route.js  # BetterAuth route handlers
│   ├── dashboard/
│   │   ├── layout.js        # PrivateRoute wrapper
│   │   └── page.js          # Protected dashboard placeholder
│   ├── equipment/page.js    # Placeholder route
│   ├── about/page.js        # Placeholder route
│   ├── contact/page.js      # Placeholder route
│   ├── login/page.js        # Login page
│   └── register/page.js     # Registration page
├── components/
│   ├── auth/
│   │   ├── AuthShell.jsx
│   │   ├── LoginForm.jsx
│   │   ├── RegisterForm.jsx
│   │   └── PrivateRoute.jsx
│   ├── layout/
│   │   ├── Navbar.jsx
│   │   └── Footer.jsx
│   ├── home/
│   │   ├── Hero.jsx
│   │   └── Features.jsx
│   ├── ui/
│   │   └── Logo.jsx
│   └── ComingSoon.jsx
├── lib/
│   ├── auth.js              # BetterAuth server config + MongoDB adapter
│   ├── auth-client.js       # Client helpers and useSession hook
│   ├── mongodb.js           # Cached MongoDB client
│   └── validation.js        # Email/password/URL rules + safe redirect
├── .env.example
├── jsconfig.json
├── next.config.mjs
└── package.json
```

## Authentication Notes

- The `user` collection stores `role`, which defaults to `customer` for every
  new signup. Passwords are hashed by BetterAuth; only the hash is stored in the
  `account` collection.
- Role input is disabled on the client so users cannot choose their own role.
  Owner/admin promotion will happen through an admin action in a later
  milestone.
- The password minimum is set to **6** characters to match the assignment,
  alongside the required uppercase and lowercase letters.
- `PrivateRoute` shows a loading state while `useSession()` is pending. This is
  what keeps a logged-in user on `/dashboard` across a hard refresh instead of
  bouncing them to `/login`.
- Google sign-in is only registered when both Google environment variables are
  present, so local development works without OAuth credentials.

## Theme

The site uses a single custom DaisyUI theme (`rentgear`) built around the brand
red `#DC2626` on a white base. Theme tokens live in `app/globals.css`:

- Primary: `#DC2626`
- Secondary: `#991B1B`
- Base backgrounds: white, `#FEF2F2`, `#FEE2E2`
- Rounded fields and cards, flat shadows, light color scheme

## Notes

- `.env.local` is intentionally **not** committed. Only `.env.example` is.
- Placeholder routes are stand-ins so the navbar and footer have no dead links;
  they will be replaced as each feature is implemented.
- `/dashboard` is currently a client-guarded placeholder. When the API and
  role dashboards land, the same route will fan out to customer, owner, and
  admin views.
