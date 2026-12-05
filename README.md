# RentGear — Equipment Rental Platform (Client)

RentGear is a modern equipment rental marketplace where equipment owners list
their gear and customers browse, book, and rent it for a specific period. This
repository is the **Next.js client** for the platform, built for
**Assignment 9 — Category 003**.

> **Status:** Day 1 — project setup, theme, layout shell, and placeholder pages.
> Authentication, dashboards, equipment flows, and Stripe payments are planned
> in the next milestones.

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
| Authentication | BetterAuth (MongoDB adapter) — next milestone |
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

## Planned Features

- Email/password and Google authentication with BetterAuth and JWT, including
  the Customer, Owner, and Admin roles.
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
- A MongoDB database (local or MongoDB Atlas) when the auth/data layer is added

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
| `MONGODB_URI` | Yes* | MongoDB connection string including the database name |
| `BETTER_AUTH_URL` | Yes | Base URL BetterAuth uses (`http://localhost:3000` locally) |
| `BETTER_AUTH_SECRET` | Yes | Long random secret used to sign sessions |
| `GOOGLE_CLIENT_ID` | No | Google OAuth client ID |
| `GOOGLE_CLIENT_SECRET` | No | Google OAuth client secret |
| `NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY` | No | Stripe publishable key |
| `STRIPE_SECRET_KEY` | No | Stripe secret key (server-side only) |
| `NEXT_PUBLIC_IMGBB_API_KEY` | No | imgbb API key for image uploads |

\* Required once the authentication and database layers are wired up.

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
│   ├── layout.js            # Root layout: font, metadata, navbar, footer
│   ├── page.js              # Home page
│   ├── loading.js           # Global loading UI
│   ├── not-found.js         # Custom 404 page
│   ├── globals.css          # Tailwind + custom DaisyUI theme
│   ├── equipment/page.js    # Placeholder route
│   ├── about/page.js        # Placeholder route
│   ├── contact/page.js      # Placeholder route
│   ├── login/page.js        # Placeholder route
│   └── register/page.js     # Placeholder route
├── components/
│   ├── layout/
│   │   ├── Navbar.jsx
│   │   └── Footer.jsx
│   ├── home/
│   │   ├── Hero.jsx
│   │   └── Features.jsx
│   ├── ui/
│   │   └── Logo.jsx
│   └── ComingSoon.jsx
├── .env.example
├── jsconfig.json
├── next.config.mjs
└── package.json
```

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
