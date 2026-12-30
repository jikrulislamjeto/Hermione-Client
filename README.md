# Kindora — Client

> **Small Actions, Meaningful Change.**

Kindora is a community-driven social development events platform. This repository is the **Next.js client**: it provides the public marketing and discovery experience, Better Auth authentication (email/password + Google OAuth), and the protected organizer/volunteer dashboards. It talks to a separate Express API (`Hermione-server`) using short-lived JWTs issued by Better Auth.

- **Live URL:** `<!-- Add your deployed client URL here after deployment, e.g. https://kindora-client.vercel.app -->`
- **API server repository:** `E:\PH_14_Projects\Hermione-server` (see its README for the API contract)

---

## Features

- **Complete Better Auth setup** — email/password registration and login, optional Google OAuth, secure HTTP-only session cookies, MongoDB-backed persistence, and session restoration across page refreshes.
- **JWT bridge to the Express API** — the Better Auth JWT plugin exposes `/api/auth/token`; the client fetches the token with the session cookie, caches it until expiry, and sends `Authorization: Bearer <token>` on every protected API request (with one automatic refresh on `401`).
- **Event discovery** — home page with hero, feature highlights, community gallery, newsletter UI, and the **6 nearest upcoming events** fetched from `GET /api/events/recent`; `/upcoming-events` adds debounced search (title/location/description) and event-type filters.
- **Event management** — authenticated users can create events (`/create-event`), view their own events (`/manage-events`), edit them in a modal, and delete them after a confirmation dialog.
- **Joining events** — event details (`/events/[id]`) show the organizer, description, schedule, location, and participant list. Logged-in visitors can join once; duplicate joins are rejected server-side and reflected in the UI (`You've joined this event`). `/joined-events` lists the volunteer's events sorted by event date.
- **Profile management** — `/profile` lets users update their display name and profile photo URL via `PATCH /api/users/me`; changes propagate to event creator/participant displays and the navbar avatar refreshes immediately.
- **Route protection** — optimistic cookie check in Next.js 16 `proxy.ts` plus a real session guard (`ProtectedRoute`) that waits for the session to resolve before redirecting, preventing wrong redirects on refresh.
- **Thoughtful UI/UX** — responsive navbar with hover tooltip on the avatar, profile dropdown, light/dark theme toggle persisted by `next-themes`, toast notifications, loading skeletons, empty/error states with retry, custom 404, error boundary, and an accessible confirmation dialog.
- **Validation everywhere** - shared client validators for registration (password: ≥1 uppercase, ≥1 lowercase, ≥6 characters), login, event forms (future date, image URL or local `/events/` path, length limits), and profile forms, mirrored by server-side validation.

---

## Tech Stack

| Layer | Technology |
| --- | --- |
| Framework | Next.js 16.5 (App Router, Turbopack, `proxy.ts`) |
| Language | TypeScript 5 / React 19 |
| Styling | Tailwind CSS 4, shadcn/ui (base-nova), `tw-animate-css` |
| Icons | Lucide React + inline brand SVGs (X, Facebook, Instagram, LinkedIn) |
| Theme | `next-themes` (class strategy, persisted in `localStorage`) |
| Auth | Better Auth 1.7 (`better-auth`, `@better-auth/mongo-adapter`, JWT plugin) |
| Database (auth) | MongoDB (shared `user` collection with the Express API) |
| HTTP | Native `fetch` wrapper in `lib/api.ts` |

---

## Getting Started

### Prerequisites

- Node.js 20+ (tested with Node 24)
- A MongoDB database (Atlas or local) reachable from your machine
- The Kindora Express API running (see `Hermione-server/README.md`)

### 1. Install dependencies

```bash
npm install
```

### 2. Configure environment variables

Copy `.env.example` to `.env` and fill in real values:

```bash
cp .env.example .env   # Windows PowerShell: Copy-Item .env.example .env
```

| Variable | Required | Description |
| --- | --- | --- |
| `BETTER_AUTH_SECRET` | Yes | Long random secret used by Better Auth to sign tokens/cookies. |
| `BETTER_AUTH_URL` | Yes | Public origin of this client, no trailing slash. Used as JWT `iss`/`aud` and JWKS base URL. Default `http://localhost:3000`. |
| `BETTER_AUTH_DB_URI` | Yes | MongoDB connection string used by Better Auth. |
| `BETTER_AUTH_DB_NAME` | No | Database name for Better Auth collections. Defaults to `hermionedb`. Must match the server's `DB_NAME`. |
| `NEXT_PUBLIC_API_URL` | Yes | Base URL of the Express API. Local default `http://localhost:5000`. |
| `GOOGLE_CLIENT_ID` | No | Google OAuth client ID. Google sign-in is enabled only when both Google values are set. |
| `GOOGLE_CLIENT_SECRET` | No | Google OAuth client secret. |
| `CORS_ORIGIN` | No | Comma-separated extra origins trusted by Better Auth. Defaults to the app's own origin. |

> **Never commit `.env`.** Only `.env.example` is tracked.

### 3. Run the development server

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000). Make sure the Express API is running on the URL in `NEXT_PUBLIC_API_URL` and that your Express `.env` has `BETTER_AUTH_URL=http://localhost:3000`; otherwise JWT verification cannot fetch the JWKS.

### Available scripts

| Script | Purpose |
| --- | --- |
| `npm run dev` | Start the Next.js dev server (Turbopack). |
| `npm run build` | Create a production build. |
| `npm run start` | Serve the production build. |
| `npm run lint` | Run ESLint (Next.js config). |
| `npm run typecheck` | Run `tsc --noEmit`. |
| `npm run format` | Format TS/TSX files with Prettier. |

---

## Authentication & JWT Architecture

1. **Better Auth handles identity** (`lib/auth.ts`, route handler at `app/api/auth/[...all]/route.ts`):
   - Email/password with `minPasswordLength: 6`. A `hooks.before` hook on `/sign-up/email` enforces at least one uppercase letter, one lowercase letter, and a minimum length of 6 characters (max 128) on the server.
   - `photoURL` from the registration form is stored in Better Auth's `image` field, which the Express API maps to `creatorImage` / participant images.
   - Google OAuth is registered conditionally when `GOOGLE_CLIENT_ID` and `GOOGLE_CLIENT_SECRET` are present. Authorised redirect URI: `http://localhost:3000/api/auth/callback/google` (replace with your deployed origin in production).
   - The `jwt()` plugin signs tokens with `EdDSA` (Ed25519), `issuer = audience = BETTER_AUTH_URL`, and a 1-hour expiry. Public keys are published at `/api/auth/jwks`.
2. **The client obtains a JWT** (`lib/api.ts`):
   - `getJwtToken()` calls `GET /api/auth/token` with credentials; Better Auth returns `{ token }` only when a valid session cookie exists.
   - Tokens are cached in memory until shortly before `exp`; a `401` from the API clears the cache, forces a token refresh, and retries once.
3. **The Express API verifies the JWT** using `jose` (`createRemoteJWKSet` + `jwtVerify`) against `${BETTER_AUTH_URL}/api/auth/jwks`, validates issuer/audience/expiry, looks up the user, and derives `req.user` exclusively from the token. Ownership checks on update/delete and duplicate-join prevention happen server-side.
4. **Session UX**:
   - `proxy.ts` redirects unauthenticated navigations to private routes (`/create-event`, `/manage-events`, `/joined-events`, `/profile`) to `/login?redirect=<path>` using an optimistic cookie check.
   - `ProtectedRoute` performs the real client-side check with `useSession`, waits for `isPending` to resolve (so a page refresh never redirects a logged-in user), and redirects otherwise.

### Route map

| Route | Access | Description |
| --- | --- | --- |
| `/` | Public | Hero, recent upcoming events (limit 6), features, gallery, newsletter UI. |
| `/upcoming-events` | Public | All upcoming events with search and type filters. |
| `/events/[id]` | Public | Event details, organizer, participants, Join action (login required). |
| `/login`, `/register` | Public (guests) | Authentication forms with validation, Google button, and toasts. Logged-in users are redirected. |
| `/create-event` | Private | Create a new event (future date, valid type/URL). |
| `/manage-events` | Private | Own events with edit modal and delete confirmation. |
| `/joined-events` | Private | Events the user has joined, sorted by event date. |
| `/profile` | Private | View and update display name and profile photo. |

---

## Project Structure

```
app/
  api/auth/[...all]/route.ts   # Better Auth Next.js handler
  events/[id]/page.tsx         # Dynamic event details route
  login, register              # Auth pages
  create-event, manage-events  # Organizer pages (protected)
  joined-events, profile       # Volunteer/account pages (protected)
  upcoming-events, page.tsx    # Public discovery pages
  loading.tsx, error.tsx, not-found.tsx
components/
  auth/                        # Login/register forms + Google button
  events/                      # Event lists, form, details, dashboards
  profile/                     # Profile client
  ui/                          # shadcn/ui primitives
  navbar.tsx, footer.tsx, event-card.tsx, toast-provider.tsx, ...
lib/
  auth.ts        # Better Auth server config (JWT plugin, hooks, Mongo adapter)
  auth-client.ts # Better Auth React client (with jwtClient)
  api.ts         # API wrapper + JWT fetching/caching
  validation.ts  # Client-side form validation
  types.ts       # Shared API types and EVENT_TYPES
  format.ts      # Date helpers
proxy.ts         # Next.js 16 optimistic route guard
```

---

## Data & API Integration Notes

- Event types are shared between client and server: `Cleanup`, `Plantation`, `Donation`, `Blood Donation`, `Food Distribution`, `Neighborhood Improvement`, `Education`, `Other`.
- Event payload fields: `title`, `description`, `eventType`, `thumbnail`, `location`, `eventDate` (ISO string, must be in the future).
- API error responses use `{ message, errors? }`; forms display both the general message (toast) and field-level `errors`.
- There is no browser `alert()`; feedback uses the custom toast provider and confirmation dialog.

---

## Verification

```bash
npm run typecheck
npm run lint
npm run build
```

All three commands pass on the current codebase. End-to-end API verification (auth, JWT, events, joins, ownership, profile) lives in the server repository (`npm run test:e2e` there) and the UI flows were manually exercised in a browser.

---

## Deployment

1. **Deploy the Express API first** (or together) and note its public HTTPS URL.
2. **Deploy this Next.js client** (e.g. Vercel, or any Node host supporting Next.js 16).
3. Set production environment variables on the client:
   - `BETTER_AUTH_SECRET` (new secret for production)
   - `BETTER_AUTH_URL=https://<your-client-domain>`
   - `BETTER_AUTH_DB_URI`, `BETTER_AUTH_DB_NAME`
   - `NEXT_PUBLIC_API_URL=https://<your-api-domain>`
   - `GOOGLE_CLIENT_ID`, `GOOGLE_CLIENT_SECRET` (if using Google OAuth)
   - `CORS_ORIGIN=https://<your-client-domain>`
4. Set production environment variables on the server:
   - `MONGODB_URI`, `DB_NAME`, `PORT` (as required by the host)
   - `BETTER_AUTH_URL=https://<your-client-domain>`
   - `CORS_ORIGIN=https://<your-client-domain>`
   - `JWT_ALGORITHMS=EdDSA`
5. In Google Cloud Console, add the production authorised redirect URI: `https://<your-client-domain>/api/auth/callback/google` and the JavaScript origin `https://<your-client-domain>`.
6. Redeploy/restart both services so environment changes take effect.

---

## Known Limitations / Manual Configuration

- **Google OAuth** requires real `GOOGLE_CLIENT_ID` / `GOOGLE_CLIENT_SECRET` credentials. Without them, the Google buttons remain visible and show a clear "Google OAuth is not configured" toast instead of redirecting.
- The **newsletter form** is a static UI (validates email and shows a success toast); it is not connected to a mailing provider because the assignment scope is UI only for that section.
- Event thumbnails accept valid `http(s)` image URLs or safe local paths under `/events/` served from `public/events/`; images are rendered with plain `<img>` plus an `ImageOff` fallback. No upload storage is included.
- The live deployment URL placeholder above must be replaced after the user deploys the project.
