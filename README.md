# RentGear — Equipment Rental Platform (Client)

RentGear is a marketplace where equipment owners list their gear and customers
browse, book, and pay for rentals by the day, week, or month. This repository is
the **Next.js client** for the platform, built for **Assignment 9 — Category
003**.

The client provides a public catalogue, BetterAuth authentication, role-specific
dashboards, and a Stripe Checkout flow. All payments are created by the Express
API; the browser never receives a Stripe secret key.

## Live URL

- **Client:** https://rental-client-pearl.vercel.app
- **API:** https://rental-server-tan.vercel.app

## Purpose

The platform connects equipment owners and customers through a transparent,
secure rental marketplace. Customers can search and filter equipment, save
favorites, book for flexible periods, and pay online. Owners manage listings and
track rental income. Admins approve equipment, manage users, monitor rentals, and
review platform-wide analytics.

## Tech Stack

| Area | Choice |
| --- | --- |
| Framework | Next.js 16 (App Router) |
| Language | JavaScript |
| UI | React 19, Tailwind CSS 4, DaisyUI 5 |
| Charts | Recharts |
| Animation | Framer Motion |
| Authentication | BetterAuth with MongoDB adapter and JWT plugin |
| Database | MongoDB (shared with the Express API) |
| Payments | Stripe Checkout (session created on the server) |
| Image uploads | imgbb |
| Notifications | Sonner |
| Deployment | Vercel |

## npm Packages Used

### Runtime dependencies

| Package | Version | Purpose |
| --- | --- | --- |
| `next` | 16.5.0 | React framework and App Router |
| `react` | 19.3.1 | UI library |
| `react-dom` | 19.3.1 | React DOM renderer |
| `framer-motion` | 15.0.1 | Home-page and card animations |
| `better-auth` | 1.7.29 | Authentication, sessions, and JWT issuing |
| `mongodb` | 7.10.0 | MongoDB driver for the BetterAuth adapter |
| `sonner` | 2.0.8 | Toast notifications |
| `recharts` | 3.11.3 | Owner and admin dashboard charts |

### Development dependencies

| Package | Version | Purpose |
| --- | --- | --- |
| `tailwindcss` | 4.3.3 | Utility-first CSS |
| `@tailwindcss/turbopack` | 4.3.3 | Tailwind integration for Turbopack |
| `daisyui` | 5.8.3 | Component classes and the custom theme |
| `eslint` | ^10 | Linting |
| `eslint-config-next` | 16.5.0 | Next.js ESLint rules |

## Key Features

### Public

- Responsive home page with hero, featured equipment, categories, reviews, and
  trust sections.
- All Equipment page with **server-side** search, filtering, and sorting:
  - search by name, location, or category
  - category, rental type, price range, and availability filters
  - price low-to-high, price high-to-low, and recently added sorting
- Equipment details page with images, description, owner, rental terms, live
  availability, booked date ranges, and an **Available from** date when every
  unit is reserved.
- Custom 404 page, loading skeletons, empty states, and a runtime error page.

### Authentication and authorization

- Email/password registration and login with inline password validation.
- Optional Google social login when OAuth credentials are configured.
- BetterAuth JWT plugin issues the token used for protected Express API calls.
- `PrivateRoute` waits for the session before redirecting, so a signed-in user is
  **not** sent to login when a private page is reloaded.
- `RoleGuard` restricts every dashboard route to the correct role.
- Owners and admins only see the navigation and actions available to them.

### Customer dashboard

- **Overview** with rental, payment, and favorite totals.
- **My Rentals** table: equipment, rental period, booking date, total, payment
  status, and booking status.
- **Favorites** table with **View Details** and **Remove** actions.
- **Profile** page for updating name, profile photo, phone number, and address.
  Profile photos can be uploaded through imgbb or added by URL.

### Owner dashboard

- **Overview** with listed equipment, completed rentals, earnings, and active
  bookings.
- **Add Equipment** form with every listing field, imgbb image upload, and a
  pending status until an admin approves it.
- **My Equipment** table with update, delete, and view-details actions.
- **My Equipment Rental** table scoped to the owner's equipment.
- **Analytics** with two Recharts visualizations: monthly earnings and monthly
  payments.

### Admin dashboard

- **All Users** table with registration date and role changes
  (customer / owner / admin).
- **All Equipment** table with status filters and approve, reject, update, and
  delete actions.
- **All Rentals** table with customer, owner, equipment, amount, payment, and
  booking details.
- **Analytics** with two Recharts visualizations: monthly bookings and monthly
  revenue.
- **Profile** page shared with every role.

### Payments and UX

- Booking modal validates dates, quantity, contact details, and address, warns
  when the selected dates overlap existing bookings, shows how many units are
  free, then redirects to Stripe Checkout. A failed checkout always surfaces the
  real server message in a toast and re-enables the confirm button.
- Payment success page confirms the session and displays the booking result.
- Payment cancel page explains that no charge was made.
- Loading skeletons, empty states, retry states, and toast feedback throughout.
- Responsive dashboard with a desktop sidebar and a collapsible mobile menu.
- Equal-height cards on home and dashboard grids.

## Dashboard Routes

| Route | Role | Purpose |
| --- | --- | --- |
| `/dashboard` | Customer, Owner, Admin | Role-aware overview and quick actions |
| `/dashboard/rentals` | Customer, Owner, Admin | My rentals, owner rentals, or all rentals |
| `/dashboard/favorites` | Customer | Saved equipment table |
| `/dashboard/profile` | Customer, Owner, Admin | Profile update form |
| `/dashboard/equipment` | Owner, Admin | My equipment or all equipment |
| `/dashboard/equipment/new` | Owner | Add equipment form with imgbb upload |
| `/dashboard/equipment/[id]` | Owner, Admin | Dashboard equipment details |
| `/dashboard/equipment/[id]/edit` | Owner, Admin | Update equipment form |
| `/dashboard/users` | Admin | All users and role management |
| `/dashboard/analytics` | Owner, Admin | Owner or admin charts and totals |
| `/payment/success` | Signed-in customer | Confirms a Stripe Checkout session |
| `/payment/cancel` | Public | Cancelled checkout result |

## Stripe Payment Flow

1. The customer fills the booking modal on an equipment details page.
2. The client sends the booking to `POST /bookings/checkout` with the BetterAuth
   JWT. The Express server validates availability, calculates the total, creates a
   pending booking, and creates a Stripe Checkout session.
3. The server returns the hosted Checkout `url`; the browser redirects to it. The
   Stripe secret key stays on the server.
4. Stripe redirects to `/payment/success?session_id={CHECKOUT_SESSION_ID}`.
5. The success page calls `GET /bookings/confirm?session_id=...` with the user's
   JWT. The server verifies the paid session, marks the booking
   `paymentStatus: "paid"` and `bookingStatus: "confirmed"`, and stores the
   transaction in the `payments` collection.
6. Cancelling returns to `/payment/cancel?booking_id=...`; the booking remains
   pending and can be paid later.

## Project Structure

```text
.
├── app/
│   ├── layout.js                    # Fonts, metadata, navbar, footer, toasts
│   ├── page.js                      # Home page
│   ├── loading.js                   # Global loading UI
│   ├── error.js                     # Runtime error boundary
│   ├── not-found.js                 # Custom 404 page
│   ├── globals.css                  # Tailwind + custom DaisyUI theme
│   ├── api/auth/[...all]/route.js   # BetterAuth route handler
│   ├── dashboard/
│   │   ├── layout.js                # PrivateRoute + responsive dashboard shell
│   │   ├── page.js                  # Role-aware overview
│   │   ├── loading.js               # Dashboard skeleton
│   │   ├── rentals/page.js          # Customer/owner/admin rentals
│   │   ├── favorites/page.js        # Customer favorites
│   │   ├── profile/page.js          # Profile for every role
│   │   ├── users/page.js            # Admin users + role changes
│   │   ├── analytics/page.js        # Owner/admin charts
│   │   └── equipment/
│   │       ├── page.js              # Owner/admin equipment table
│   │       ├── new/page.js          # Add equipment
│   │       └── [id]/
│   │           ├── page.js          # Dashboard equipment details
│   │           └── edit/page.js     # Update equipment
│   ├── equipment/
│   │   ├── page.js                  # All Equipment catalogue
│   │   ├── loading.js               # Catalogue skeletons
│   │   └── [id]/page.js             # Equipment details
│   ├── payment/
│   │   ├── success/page.js          # Stripe confirmation result
│   │   └── cancel/page.js           # Stripe cancelled result
│   ├── login/page.js
│   └── register/page.js
├── components/
│   ├── auth/                        # Auth shell, forms, PrivateRoute
│   ├── dashboard/                   # Shell, guards, tables, forms, charts
│   ├── equipment/                   # Cards, browser, actions, booking modal
│   ├── home/                        # Home sections
│   ├── layout/                      # Navbar and footer
│   ├── payment/                     # Payment success client component
│   └── ui/                          # Brand logo
├── lib/
│   ├── api.js                       # API base URL and public fetchers
│   ├── authed-api.js                # BetterAuth JWT + Bearer fetch helper
│   ├── auth.js                      # BetterAuth server config
│   ├── auth-client.js               # Client session helpers
│   ├── bookings.js                  # Booking, checkout, confirm helpers
│   ├── equipment-api.js             # Owner/admin equipment helpers
│   ├── favorites.js                 # Favorites helpers
│   ├── imgbb.js                     # Image upload helper
│   ├── mongodb.js                   # Cached MongoDB client
│   ├── users.js                     # Profile and user-role helpers
│   ├── booking.js                   # Rental pricing and validation
│   ├── display.js                   # Dates, roles, initials, status styles
│   ├── equipment.js                 # Categories and formatting
│   └── validation.js                # Password/email/URL rules
├── .env.example
├── next.config.mjs
└── package.json
```

## API Integration

All protected requests send `Authorization: Bearer <BetterAuth JWT>` through
`lib/authed-api.js`.

| Endpoint | Used by |
| --- | --- |
| `GET /equipment`, `GET /equipment/featured`, `GET /equipment/:id` | Public catalogue and details |
| `GET /equipment/:id/availability` | Equipment details and booking modal availability |
| `GET/PATCH /users/me` | Profile page |
| `GET /favorites`, `POST /favorites`, `DELETE /favorites/:equipmentId` | Favorites |
| `POST /bookings/checkout` | Booking modal and Stripe Checkout |
| `GET /bookings/confirm` | Payment success page |
| `GET /bookings/my` | Customer rentals |
| `GET /bookings/owner` | Owner rentals |
| `GET /bookings` | Admin rentals |
| `GET /equipment/my` | Owner equipment table |
| `GET /equipment/all` | Admin equipment table |
| `POST /equipment`, `PATCH /equipment/:id`, `DELETE /equipment/:id` | Equipment management |
| `PATCH /equipment/:id/status` | Admin approve/reject |
| `GET /users`, `PATCH /users/:id/role` | Admin users table |
| `GET /analytics/owner`, `GET /analytics/admin` | Dashboard charts |

## Getting Started

### Prerequisites

- Node.js 20+ (tested with Node 26)
- npm
- The Express API running locally or deployed
- A MongoDB database shared with the API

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
| `NEXT_PUBLIC_API_URL` | Yes | Base URL of the Express API (`http://localhost:5000` locally, `https://rental-server-tan.vercel.app` live) |
| `MONGODB_URI` | Yes | MongoDB connection string; must point to the same database as the API (`rental_db`) |
| `MONGODB_DB` | Yes | Explicit database name; use `rental_db` on both local and Vercel |
| `BETTER_AUTH_URL` | Yes | Public origin of this client (`http://localhost:3000` locally, `https://rental-client-pearl.vercel.app` live) |
| `BETTER_AUTH_SECRET` | Yes | Long random secret used to sign sessions and encrypt JWKS keys; use the same value everywhere that shares a database |
| `BETTER_AUTH_ALLOWED_HOSTS` | No | Extra comma-separated hostnames accepted by BetterAuth; Vercel hosts are detected automatically |
| `BETTER_AUTH_TRUSTED_ORIGINS` | No | Extra comma-separated browser origins trusted for auth requests |
| `GOOGLE_CLIENT_ID` | No | Google OAuth client ID; enables the Google button on login and register |
| `GOOGLE_CLIENT_SECRET` | No | Google OAuth client secret |
| `NEXT_PUBLIC_IMGBB_API_KEY` | For uploads | Public imgbb key used by the Add Equipment and Profile image uploaders |

Generate a BetterAuth secret with:

```bash
node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"
```

Stripe keys are **not** stored in the client. `STRIPE_SECRET_KEY` belongs only
in the Express server environment.

### Google OAuth setup

Google sign-in is enabled when both Google variables are present. Create a
**Web application** OAuth 2.0 Client ID in Google Cloud Console and add:

- Authorized JavaScript origins:
  - `http://localhost:3000`
  - `https://rental-client-pearl.vercel.app`
- Authorized redirect URIs:
  - `http://localhost:3000/api/auth/callback/google`
  - `https://rental-client-pearl.vercel.app/api/auth/callback/google`

Set `GOOGLE_CLIENT_ID` and `GOOGLE_CLIENT_SECRET` in `.env.local` and in the
client Vercel project, then redeploy the client. The callback path follows
BetterAuth's default: `<BETTER_AUTH_URL>/api/auth/callback/google`.

Both values are required. If one is missing, Google sign-in stays disabled and
the server logs the missing variable name. In production, an existing
email/password account can sign in with Google using the same address: the
account is linked automatically because Google verifies the email. OAuth users
receive the same default `customer` role as email sign-ups, and their Google
profile image is stored in `user.image`.

Failed Google callbacks return to the login or register page with a readable
message instead of a blank error page. The server also logs the underlying
error with an `[auth]` prefix in the Vercel runtime logs.

### Run locally

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000). Start the Express API at the
URL you set in `NEXT_PUBLIC_API_URL` (for example `http://localhost:5000`). The API's
`BETTER_AUTH_URL` and `CLIENT_URL` must match this client so JWT verification,
CORS, and Stripe redirects work.

### Production build

```bash
npm run build
npm start
```

### Lint

```bash
npm run lint
```

## Authentication and Route Protection

- New accounts receive the `customer` role by default; role input is disabled on
  the client so users cannot choose their own role.
- `PrivateRoute` shows a loading state while `useSession()` is pending. This is
  what keeps a logged-in user on a private route across a hard refresh.
- `RoleGuard` runs inside the dashboard layout and renders an access-denied panel
  when the current role does not match the route. Customers cannot open owner or
  admin routes, owners cannot open admin routes, and admins cannot open
  customer-only favorites or owner-only Add Equipment.
- The client uses a dynamic BetterAuth `baseURL`. `localhost:3000`, the Vercel
  production host, and the current Vercel deployment host are accepted, so the
  same code works locally and live without hardcoding a domain. `BETTER_AUTH_URL`
  remains the canonical fallback and must exactly match the API's value.
- BetterAuth issues JWTs with `iss` and `aud` equal to the resolved client
  origin. The Express server verifies both against its `BETTER_AUTH_URL` and
  fetches keys from `<BETTER_AUTH_URL>/api/auth/jwks`. If those values differ,
  every protected request fails with `Invalid or expired token`.
- `lib/mongodb.js` caches one `MongoClient` and one connection promise on
  `globalThis`. It also selects `MONGODB_DB` (default `rental_db`) explicitly so
  a URI without a database name cannot silently fall back to the `test`
  database.
- `authedFetch` retries once with a fresh JWT if the API returns `401`, which
  covers a BetterAuth key rotation or a cold server with an old JWKS cache.
- The Express API independently verifies the Bearer token and role, so hiding a
  button is never the only protection.
- The login and register pages include a Google button that calls
  `signIn.social({ provider: "google", callbackURL, errorCallbackURL })`.
  Google sign-in uses the same BetterAuth session and JWT flow as email login,
  and it activates only when both Google environment variables exist. Callback
  failures return to `/login?error=oauth` or `/register?error=oauth` and show a
  readable inline message.
- BetterAuth account linking trusts Google's verified email, so users who
  registered with email/password can later use Google with the same address.
  `role` remains `input: false` with a `customer` default, so OAuth sign-up
  cannot choose a role.

## Deployment Notes

The two Vercel projects and local development must agree on the auth origin and
database. Only the values below differ between environments.

| Variable | Client Vercel project | Server Vercel project | Local |
| --- | --- | --- | --- |
| `NEXT_PUBLIC_API_URL` | `https://rental-server-tan.vercel.app` | — | `http://localhost:5000` |
| `MONGODB_URI` | Same Atlas URI as the server, ending in `/rental_db` | Same Atlas URI, ending in `/rental_db` | Local MongoDB or the same Atlas URI |
| `MONGODB_DB` | `rental_db` | — (the URI selects the database) | `rental_db` |
| `BETTER_AUTH_URL` | `https://rental-client-pearl.vercel.app` | `https://rental-client-pearl.vercel.app` | `http://localhost:3000` |
| `BETTER_AUTH_SECRET` | One stable 64-character secret | — | The same secret |
| `BETTER_AUTH_JWKS_URL` | — | `https://rental-client-pearl.vercel.app/api/auth/jwks` | `http://localhost:3000/api/auth/jwks` |
| `CLIENT_URL` | — | `https://rental-client-pearl.vercel.app` | `http://localhost:3000` |
| `GOOGLE_CLIENT_ID` | Your Google OAuth client ID | — | Your Google OAuth client ID |
| `GOOGLE_CLIENT_SECRET` | Same as local | — | Your Google OAuth client secret |
| `NEXT_PUBLIC_IMGBB_API_KEY` | Your public imgbb key | — | Your public imgbb key |
| `STRIPE_SECRET_KEY` | — | Your Stripe secret key | Your Stripe test secret key |
| `STRIPE_CURRENCY` | — | `usd` (or your currency) | `usd` |

Rules that prevent the two auth failures:

1. **`BETTER_AUTH_URL` must be identical on the client and server for the same
   environment.** It is the JWT `iss`/`aud` value and the base of the JWKS URL.
   A client URL on one side and a server URL on the other causes
   `Invalid or expired token`.
2. **`MONGODB_URI` on the client must be the reachable shared database**, not
   `localhost` or a placeholder. If BetterAuth cannot read/write users, sessions,
   or JWKS keys, sign-in returns `500` and `/api/auth/jwks` returns `500`.
3. **Use the same `BETTER_AUTH_SECRET` wherever the same database is used.**
   BetterAuth encrypts private JWKS keys with this secret. If local and live
   share a database but use different secrets, the live JWKS endpoint cannot
   decrypt the existing keys and JWT verification fails.
4. **Redeploy the client after changing auth env values.** Vercel bakes
   `NEXT_PUBLIC_*` values at build time and BetterAuth reads the rest at runtime.
5. **Restart the local Express server after changing `BETTER_AUTH_URL`.** It
   caches the remote JWKS per process.
6. Set `CLIENT_URL` on the server to the client origin. Both
   `https://rental-client-pearl.vercel.app` and `http://localhost:3000` are
   accepted by CORS on either server deployment.
7. Add the deployed client URL to the Google OAuth authorized origins if Google
   login is enabled.

Verify a deployment with:

```bash
curl -i https://rental-client-pearl.vercel.app/api/auth/jwks
curl -i -X OPTIONS https://rental-server-tan.vercel.app/users/me \
  -H "Origin: https://rental-client-pearl.vercel.app" \
  -H "Access-Control-Request-Method: GET" \
  -H "Access-Control-Request-Headers: authorization,content-type"
```

The first request must return `200` with a `keys` array, and the second must
return `204` with `Access-Control-Allow-Origin: https://rental-client-pearl.vercel.app`.

## Theme

The site uses one custom DaisyUI theme (`rentgear`) built around the brand red
`#DC2626` on a white base:

- Primary: `#DC2626`
- Secondary: `#991B1B`
- Base backgrounds: white, `#FEF2F2`, `#FEE2E2`
- Rounded fields and cards, flat shadows, light color scheme

## Notes

- `.env.local` is intentionally **not** committed. Only `.env.example` is.
- The catalogue, bookings, favorites, users, equipment, and analytics data all
  come from the Express API; the client stores no application data in MongoDB
  except BetterAuth's auth collections.
- `npm run build` must stay clean before deployment.
