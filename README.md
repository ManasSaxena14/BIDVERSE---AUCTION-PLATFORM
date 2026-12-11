<div align="center">
  <h1>BidVerse — Premium Auction Platform</h1>
  <p><em>An institutional-grade digital auction ecosystem engineered for high-fidelity marketplace operations.</em></p>

  [![License: MIT](https://img.shields.io/badge/License-MIT-blue.svg)](https://opensource.org/licenses/MIT)
  [![React](https://img.shields.io/badge/React-18-61DAFB?logo=react&logoColor=black)](https://reactjs.org/)
  [![Node.js](https://img.shields.io/badge/Node.js-18+-339933?logo=node.js&logoColor=white)](https://nodejs.org/)
  [![MongoDB](https://img.shields.io/badge/MongoDB-Atlas-47A248?logo=mongodb&logoColor=white)](https://www.mongodb.com/)
  [![Tailwind CSS](https://img.shields.io/badge/Tailwind-3.0-38B2AC?logo=tailwind-css&logoColor=white)](https://tailwindcss.com/)
</div>

---

BidVerse orchestrates the complete auction lifecycle — from asset listing and real-time competitive bidding through to automated commission settlement — within a modular, security-hardened MERN stack architecture. The platform integrates AI-powered assistance via Groq SDK, an XP-driven gamification engine, and a multi-dimensional superadmin governance dashboard.

### Deployment

| Resource | URL |
|:---|:---|
| **Live Frontend** | [bidverse-auction-platform.vercel.app](https://bidverse-auction-platform.vercel.app/) |
| **Backend API** | [bidverse-auction-platform.onrender.com](https://bidverse-auction-platform.onrender.com) |
| **Repository** | [github.com/ManasSaxena14/BIDVERSE---AUCTION-PLATFORM](https://github.com/ManasSaxena14/BIDVERSE---AUCTION-PLATFORM.git) |

---

## Table of Contents

1. [System Architecture](#system-architecture)
2. [Technical Stack](#technical-stack)
3. [Core Features](#core-features)
4. [Data Modeling](#data-modeling)
5. [API Reference](#api-reference)
6. [Security Architecture](#security-architecture)
7. [Frontend Architecture](#frontend-architecture)
8. [Deployment](#deployment-1)
9. [Quick Start Guide](#quick-start-guide)
10. [Environment Variables](#environment-variables)
11. [Project Metrics](#project-metrics)
12. [Troubleshooting](#troubleshooting)
13. [Contributing](#contributing)
14. [Future Roadmap](#future-roadmap)
15. [License](#license)

---

## System Architecture

### High-Level Overview

```text
+------------------------------+         +-------------------------------+
|        FRONTEND (SPA)        |  HTTPS  |        BACKEND (REST API)     |
|  React.js + Vite + Tailwind  | ------> |  Node.js + Express.js (MVC)   |
|       Deployed: Vercel       |         |       Deployed: Render        |
+------------------------------+         +-------------------------------+
                                                       |
                                           +-----------+-----------+
                                           v                       v
                                 +-----------------+     +-----------------+
                                 | MongoDB Atlas   |     | Groq Cloud API  |
                                 | (Mongoose ODM)  |     | (llama-3.3-70b) |
                                 +-----------------+     +-----------------+
```

### Repository Layout

```
.
├── .github/workflows/keep-alive.yml   Pings the API every 10 min (free-tier keep-alive)
├── render.yaml                        Render blueprint for the API
├── backend/                           Express API (deployed to Render)
│   ├── server.js                      App setup, health check, settlement + keep-alive timers
│   ├── config/  controllers/  middleware/  models/  routes/  utils/
│   ├── scripts/                       Seeders (npm run seed, seed:premium, seed:doom)
│   └── .env.example                   Every backend setting, documented
├── frontend/                          React + Vite app (deployed to Vercel)
│   ├── vercel.json                    SPA rewrites, caching and security headers
│   ├── public/                        Favicon, app icons, web manifest
│   ├── src/
│   │   ├── pages/                     One component per route
│   │   ├── components/  (ui/, fx/)    Shared UI, primitives and motion
│   │   ├── context/  hooks/  lib/     State, hooks and helpers
│   │   └── services/                  Axios client and API calls
│   └── .env.example                   Frontend settings
└── design/logo/                       Source SVGs for the logo mark and app icon
```

### Backend — Modular MVC Architecture

| Layer | Directory | Responsibility |
|:---|:---|:---|
| **Configuration** | `config/` | Database connection management |
| **Models** | `models/` | Mongoose schema definitions, validation, hooks, and compound indexes |
| **Controllers** | `controllers/` | Isolated business logic per domain (8 controllers) |
| **Routes** | `routes/` | RESTful endpoint definitions with middleware chaining (7 route modules) |
| **Middleware** | `middleware/` | JWT authentication, RBAC authorization, input validation, error handling |
| **Utilities** | `utils/` | Error response class, user serializer, regex helper, keep-alive pinger |
| **Scripts** | `scripts/` | Database seeders: demo data, premium lots, the Dr Doom collection |

### Frontend — Component-Driven SPA

| Layer | Directory | Contents |
|:---|:---|:---|
| **Pages** | `src/pages/` | 16 page-level route components |
| **Components** | `src/components/` | 20+ reusable UI components including animation primitives |
| **Context** | `src/context/` | 5 context providers for global state management |
| **Services** | `src/services/` | Centralized Axios API client with request/response interceptors |
| **Hooks** | `src/hooks/` | Custom React hooks |
| **Lib** | `src/lib/` | Shared utilities (categories, datetime, scroll, env, intro) |

<details>
<summary><b>Full Project Structure</b></summary>

```text
BIDVERSE---AUCTION-PLATFORM/
|
+-- backend/
|   +-- config/
|   |   +-- db.js                     # MongoDB connection
|   +-- controllers/
|   |   +-- authController.js         # Authentication and profile management
|   |   +-- bidController.js          # Bid lifecycle with atomic validation
|   |   +-- chatController.js         # AI concierge (Groq SDK)
|   |   +-- commissionController.js   # Financial settlement engine
|   |   +-- itemController.js         # Auction item CRUD
|   |   +-- notificationController.js # Live activity feed
|   |   +-- reviewController.js       # Post-auction review management
|   |   +-- superadminController.js   # Governance dashboard + aggregations
|   +-- middleware/
|   |   +-- auth.js                   # JWT verification + status check
|   |   +-- authorization.js          # RBAC middleware
|   |   +-- errorMiddleware.js        # Global error handler
|   |   +-- validator.js              # express-validator rule sets
|   +-- models/
|   |   +-- AuctionItem.js            # Auction schema (5 indexes, statics, virtuals)
|   |   +-- Bid.js                    # Bid schema
|   |   +-- Commission.js             # Commission schema (auto-calc pre-save hook)
|   |   +-- Review.js                 # Review schema
|   |   +-- User.js                   # User schema (bcrypt pre-save)
|   +-- routes/
|   |   +-- authRoutes.js
|   |   +-- bidRoutes.js
|   |   +-- chatRoutes.js
|   |   +-- commissionRoutes.js
|   |   +-- itemRoutes.js
|   |   +-- reviewRoutes.js
|   |   +-- superadminRoutes.js
|   +-- utils/
|   |   +-- addPremiumAuctions.js     # Premium lot seeder (idempotent)
|   |   +-- errorResponse.js          # Custom ErrorResponse class
|   |   +-- escapeRegex.js            # Safe user input for $regex searches
|   |   +-- seed.js                   # Demo data seeder (local only)
|   |   +-- serializeUser.js          # Canonical public user shape
|   +-- server.js                     # Entry point, security config, routing
|   +-- package.json
|
+-- frontend/
|   +-- public/                       # Static assets and PWA manifest
|   +-- src/
|   |   +-- components/               # Reusable UI components
|   |   |   +-- fx/                   # Animation primitives
|   |   +-- context/                  # 5 React context providers
|   |   +-- hooks/                    # Custom hooks
|   |   +-- lib/                      # Shared utility functions
|   |   +-- pages/                    # 16 page components
|   |   +-- services/                 # API client layer
|   |   +-- App.jsx                   # Root component + routing
|   |   +-- main.jsx                  # Application entry point
|   |   +-- index.css                 # Global styles + Tailwind directives
|   +-- index.html
|   +-- vite.config.js
|   +-- tailwind.config.js
|   +-- package.json
|
+-- render.yaml                       # Render deployment blueprint
+-- README.md
```
</details>

---

## Technical Stack

| Category | Technologies |
|:---|:---|
| **Frontend Framework** | React 18 (Vite 5 build toolchain) |
| **Styling** | Tailwind CSS 3 with custom design tokens |
| **Animation** | Framer Motion, GSAP, Lenis (smooth scroll) |
| **3D Rendering** | Three.js (lazy-loaded hero scene) |
| **Data Visualization** | Recharts (AreaChart, PieChart, BarChart) |
| **Icon System** | Lucide React |
| **Utility Libraries** | date-fns, clsx |
| **Backend Runtime** | Node.js v18+ |
| **Backend Framework** | Express.js 4 (modular MVC) |
| **Database** | MongoDB Atlas (Mongoose 8 ODM) |
| **AI Integration** | Groq SDK — llama-3.3-70b-versatile |
| **Authentication** | JSON Web Tokens (jsonwebtoken) |
| **Password Hashing** | bcryptjs (10 salt rounds) |
| **Security** | Helmet.js, express-rate-limit, CORS |
| **Validation** | express-validator |
| **HTTP Client** | Axios |
| **Routing** | React Router DOM v7 |
| **Frontend Hosting** | Vercel |
| **Backend Hosting** | Render |

---

## Core Features

### Real-Time Bidding Engine

The bidding subsystem enforces strict server-side validation at every stage:

- **Chronological integrity** — Bids are rejected once the auction end date has passed or the item status is closed.
- **Financial integrity** — Every bid must strictly exceed the current highest bid and meet the starting price.
- **Idempotent bid upsert** — Subsequent bids from the same user update the existing record rather than creating duplicates.
- **Automatic valuation recalculation** — Upon bid creation, update, or deletion, `currentBid` is recalculated from the highest remaining bid, or reverted to the starting price if no bids remain.
- **Countdown timer** — Client-side `AuctionTimer` component renders a live countdown to the auction end date.
- **Automated status expiration** — A static method on the AuctionItem model batch-transitions all expired auctions to closed before any query is served.

### AI Virtual Concierge

A persistent floating chatbot widget accessible on every page:

- **Model:** Groq SDK with `llama-3.3-70b-versatile` at sub-100ms inference latency.
- **Persona:** Luxury auction house concierge with platform-specific contextual knowledge.
- **Guardrails:** Strict system prompt preventing identity disclosure and off-topic responses.
- **Conversation memory:** Full conversation history is transmitted per request for multi-turn dialogue.
- **Parameters:** Temperature 0.5, max tokens 1024.

### Superadmin Governance Dashboard

Multi-dimensional control center with three tabbed views:

- **Overview** — Aggregate statistics across users (by role), auctions (active/closed), bids, and total volume. Financial intelligence via MongoDB aggregation pipelines. 6-month revenue trend chart and category density breakdown. Top 5 bidders and auctioneers.
- **Users** — Paginated user registry with search, role filtering, role reassignment, and account suspension toggle. Cascade user deletion.
- **Activity** — Real-time feed of latest bids, registrations, and item listings.

### Automated Commission Engine

- Settlement creation restricted to closed auctions only.
- Locates the winning bid and records settlement with configurable commission rate (default 10%).
- Pre-save hook auto-calculates `commissionAmount` and `sellerPayout`.
- Settlement lifecycle: `pending` -> `paid` (with timestamp) -> `cancelled`.
- Duplicate settlement protection per auction item.
- Non-superadmin users are restricted to their own commission records.

### Gamification and Progression System

**XP-Based Leveling (6 tiers):**

| Level | Tier | Threshold |
|:---:|:---|:---|
| 1 | Novice | 0 bids |
| 2 | Bronze | 3+ bids |
| 3 | Silver | 10+ bids |
| 4 | Gold | 25+ bids |
| 5 | Platinum | 50+ bids |
| 6 | Diamond | 100+ bids |

**Achievement Badges (8 badges, 4 rarity tiers):**

| Badge | Condition | Rarity |
|:---|:---|:---|
| First Bid | 1+ bid placed | Bronze |
| High Roller | Bid of $1,000+ | Gold |
| On Fire | 3+ auction wins | Silver |
| Creator | Created first listing | Bronze |
| Top Bidder | Rank 1 on leaderboard | Diamond |
| Collector | 10+ items won | Gold |
| Veteran | 30+ days on platform | Silver |
| Elite | Top 5 by volume | Diamond |

### Prestige Leaderboard

- **Grand Podium** — Top 3 bidders on an animated podium with rank-specific styling (gold/silver/bronze accents).
- **Roster Table** — Full ranked table with avatar, badges, level progress bar, item count, and portfolio volume.
- Framer Motion animations: staggered entry, hover shimmer effects.

### Additional Features

- **Review System** — Post-auction reviews for participating bidders.
- **User Profiles** — Account details, statistics, and activity history with full editing support.
- **Category Discovery** — Visual category cards with filtered item listings.
- **Notification Feed** — Live activity feed covering outbid events, auction wins, and new bids on listings.
- **Responsive Design** — Dark-mode-first with glassmorphism, ambient particles, and gradient overlays.

---

## Data Modeling

Five Mongoose schemas with validation, hooks, and indexing:

| Schema | Key Fields | Notable Behavior |
|:---|:---|:---|
| **User** | `name`, `email` (unique), `password`, `role`, `status`, `createdAt` | bcrypt pre-save hash; `comparePassword` method |
| **AuctionItem** | `title`, `description`, `startingPrice`, `currentBid`, `category`, `image`, `createdBy`, `endDate`, `status` | 5 compound indexes; `isExpired` virtual; `updateExpiredItems`, `updateCurrentBid` statics |
| **Bid** | `user`, `item`, `amount`, `createdAt` | Compound unique index on `{user, item}` for upsert semantics |
| **Commission** | `auctionItem`, `seller`, `winner`, `finalBidAmount`, `commissionRate`, `commissionAmount`, `sellerPayout`, `status`, `paidAt` | Pre-save auto-calculates commission and payout |
| **Review** | `reviewer`, `auctionItem`, `rating`, `comment`, `createdAt` | One review per user per auction |

---

## API Reference

> **Base URL:** `/api`  
> **Health check:** `GET /api/health` — returns liveness status and database readiness.

### Authentication (`/api/auth`)

| Method | Endpoint | Description | Access |
|:---|:---|:---|:---|
| `POST` | `/signup` | Register a new user | Public |
| `POST` | `/login` | Authenticate and receive a JWT | Public |
| `GET` | `/me` | Retrieve authenticated user profile | Private |
| `PUT` | `/me` | Update name or email | Private |
| `PUT` | `/password` | Change password (requires current password) | Private |
| `GET` | `/notifications` | Live activity feed: outbid, leading, ending soon, won, new bids | Private |

### Auction Items (`/api/items`)

| Method | Endpoint | Description | Access |
|:---|:---|:---|:---|
| `GET` | `/` | List items with filter, pagination, search, and sort | Public |
| `GET` | `/:id` | Retrieve a single item's details | Public |
| `POST` | `/` | Create an auction listing | Auctioneer / Superadmin |
| `PUT` | `/:id` | Update a listing | Owner / Superadmin |
| `DELETE` | `/:id` | Delete a listing | Owner / Superadmin |

### Bids (`/api/bids`)

| Method | Endpoint | Description | Access |
|:---|:---|:---|:---|
| `GET` | `/leaderboard` | Public ranking by committed volume (no emails exposed) | Public |
| `GET` | `/` | List bids with filter, sort, and pagination | Private |
| `POST` | `/` | Place a bid. Atomic: simultaneous equal bids resolve to one winner and one `409`. Sellers cannot bid on their own auctions. | Bidder / Superadmin |
| `DELETE` | `/:id` | Rescind a bid | Owner / Superadmin |

### Commissions (`/api/commissions`)

Settlements are created automatically when an auction with at least one bid closes — either by scheduled expiry (runs on every listing read) or manual closure by the seller. The rate is sourced from `COMMISSION_RATE` (default 10%).

| Method | Endpoint | Description | Access |
|:---|:---|:---|:---|
| `GET` | `/` | List settlements | Seller / Superadmin |
| `PUT` | `/:id/status` | Update settlement status | Superadmin |

### Reviews (`/api/reviews`)

| Method | Endpoint | Description | Access |
|:---|:---|:---|:---|
| `POST` | `/` | Submit a review | Participating Bidder |
| `DELETE` | `/:id` | Remove a review | Reviewer / Superadmin |
| `GET` | `/auction/:auctionId` | List reviews for an auction | Public |

### Superadmin Governance (`/api/superadmin`)

| Method | Endpoint | Description | Access |
|:---|:---|:---|:---|
| `GET` | `/stats` | Platform statistics (6 aggregation pipelines) | Superadmin |
| `GET` | `/activities` | Recent activity feed | Superadmin |
| `GET` | `/users` | Paginated user registry | Superadmin |
| `PUT` | `/users/:id/role` | Reassign a user's role | Superadmin |
| `PUT` | `/users/:id/status` | Toggle user active/inactive status | Superadmin |
| `DELETE` | `/users/:id` | Cascade delete a user and all associated data | Superadmin |
| `DELETE` | `/items/:id` | Force delete an auction item | Superadmin |
| `DELETE` | `/bids/:id` | Force delete a bid (with `currentBid` recalculation) | Superadmin |

### AI Chat (`/api/chat`)

| Method | Endpoint | Description | Access |
|:---|:---|:---|:---|
| `POST` | `/` | Send a message to the AI concierge | Public |

---

## Security Architecture

### Authentication and Access Control

- **Stateless JWT tokens** with 30-day expiration. Identity is verified against the database on every protected request. Suspended users are immediately locked out regardless of token validity.
- **3-tier RBAC:**
  - **Bidder** — View items, place/update/delete own bids, submit reviews.
  - **Auctioneer** — All bidder permissions plus create/update/delete own listings.
  - **Superadmin** — Full system control. Cannot suspend their own account and cannot be created via the public signup endpoint.

### Data Protection and Rate Limiting

- **Password hashing** — bcryptjs with 10 salt rounds. Passwords are excluded from all API responses via `serializeUser`.
- **Security headers** — Helmet.js middleware applied globally.
- **Input validation** — express-validator rule sets on all mutation endpoints.
- **Rate limiting** — Per-IP limits over a 15-minute window with a configurable global ceiling (`RATE_LIMIT_MAX`) and tighter sub-limits on auth, bid writes, and chat endpoints. `trust proxy` is enabled for accurate client identification behind Render.
- **CORS** — Configurable allowed origins via `ALLOWED_ORIGINS`. Credentials are enabled.

---

## Frontend Architecture

### Pages

| Category | Routes |
|:---|:---|
| **Public** | `/` (home). Unknown links redirect here for guests. |
| **Auth** | `/signup`, `/login` (both return the user to the page they first opened) |
| **Signed in** | `/about`, `/how-it-works`, `/categories`, `/category/:name`, `/leaderboard`, `/items/:id`, `/auction/:id`, `/profile`, `/edit-profile` |
| **Actions** | `/create-item`, `/update-item/:id`, `/my-auctions` |
| **Admin** | `/admin-dashboard` |

### Components and State

**Core Components:** Navbar, Footer, Logo, HeroShowcase, Spotlight, GalleryStrip, LotGrid, ItemCard, AuctionTimer, BidList, BidModal, Chatbot, GamificationBadge, ReviewForm, NotificationDropdown, LiveTicker, PriceHistory, ItemForm, Toast, ProtectedRoute, ErrorBoundary, PageHeader, AuthShell, SafeImage, Pagination.

**UI Primitives (`ui/`):** Avatar, EmptyState, StatusChip, Tabs.

**Motion (`fx/`):** Reveal / Stagger, CountIn, AnimatedNumber, ScrollProgress, PageTransition.

**State Contexts:** AuthContext, ItemContext, BidContext, ReviewContext, ToastContext.

---

## Deployment

The repository ships with ready-made hosting configuration: `frontend/vercel.json` (SPA rewrites, immutable caching for hashed assets, and security headers) and `render.yaml` (Render blueprint with a `/api/health` health check). Both packages pin Node `>=18.18`.

### Backend — Render

Root directory: `backend` | Build: `npm ci --omit=dev` | Start: `npm start`

| Variable | Description |
|:---|:---|
| `NODE_ENV` | Set to `production` |
| `MONGO_URI` | Atlas connection string. Render's free tier has no fixed outbound IPs, so Atlas Network Access must allow `0.0.0.0/0`; the database password and TLS still protect it. |
| `JWT_SECRET` | Long random string. Keep stable — rotating it signs all users out immediately. |
| `ALLOWED_ORIGINS` | Comma-separated frontend origins, e.g. `https://bidverse-auction-platform.vercel.app` |
| `GROQ_API_KEY` | Optional — enables the AI concierge. |
| `KEEP_ALIVE` / `KEEP_ALIVE_INTERVAL_MIN` | `true` / `10`. The server pings its own `RENDER_EXTERNAL_URL` so the free instance never idles out. |

### Frontend — Vercel

Root directory: `frontend` | Framework: Vite | Output directory: `dist`

| Variable | Description |
|:---|:---|
| `VITE_API_BASE_URL` | `https://<your-render-service>.onrender.com/api` |

After deploying, verify the backend is healthy at `https://<api>/api/health` (expect `"database": "connected"`), then load the site, sign in, and place a bid. Optionally run `npm run seed:premium` and `npm run seed:doom` once to populate the curated premium lots.

### Keeping the free tier awake

A free Render web service sleeps after 15 minutes without traffic, and the next visitor waits 20–60 seconds while it wakes. Three layers keep it awake around the clock:

| Layer | Where | What it does |
|:---|:---|:---|
| Self-ping | `backend/utils/keepAlive.js` | Every 10 minutes the server calls its own public `/api/health`. Render counts this as traffic, so the idle timer never reaches 15 minutes. It cannot wake an instance that is already asleep. |
| GitHub Actions | `.github/workflows/keep-alive.yml` | Every 10 minutes, from GitHub's servers, with retries long enough to wake a sleeping instance (after a redeploy or a crash). Free for public repositories. GitHub can delay scheduled runs, and pauses them after 60 days without a commit; re-enable them on the Actions tab. |
| UptimeRobot (recommended, set up once by hand) | [uptimerobot.com](https://uptimerobot.com) | Free plan: 50 monitors at 5-minute intervals, plus an email if the API goes down. Create an HTTP(s) monitor for `https://bidverse-auction-platform.onrender.com/api/health` with a 5-minute interval. |

Every ping hits `/api/health`, which also runs a database ping, so the free Atlas cluster always sees activity.

**Staying inside the free limits**

| Service | Free limit | How BidVerse fits |
|:---|:---|:---|
| Render web service | 750 instance hours per workspace per month | One always-on service uses at most 744 hours (a 31-day month). Keep only this one free service awake: a second always-on free service in the same workspace would run out of hours before the month ends. |
| MongoDB Atlas M0 | 512 MB storage, shared cluster | Stays active through the health-check pings; the connection pool is capped at 10. |
| Vercel Hobby | Static hosting | The frontend is static files, so it never sleeps; hashed assets are cached for a year. |
| GitHub Actions | Unlimited minutes on public repositories | About 4,300 short runs a month. If the repository is made private, the 2,000 free minutes would not cover a 10-minute schedule; switch it to every 20 minutes or rely on UptimeRobot. |
| Groq | Free API tier with rate limits | The chat endpoint has its own rate limit (40 requests per 15 minutes per IP in production). |

The frontend also retries page data twice when the API is unreachable or answering 502–504, so a visitor who arrives during a cold start sees the lots instead of an error.

---

## Quick Start Guide

### Prerequisites

- Node.js v18+ and npm
- MongoDB — a free [Atlas](https://www.mongodb.com/atlas) cluster or a local `mongod` instance
- Groq API Key ([console.groq.com](https://console.groq.com)) — optional; required only to enable the AI concierge

### 1. Clone the Repository

```bash
git clone https://github.com/ManasSaxena14/BIDVERSE---AUCTION-PLATFORM.git
cd BIDVERSE---AUCTION-PLATFORM
```

### 2. Configure and Start the Backend

```bash
cd backend
npm install
cp .env.example .env        # Fill in MONGO_URI and JWT_SECRET
npm run seed                # Optional: seed demo users, auctions, bids, and settlements
npm run seed:premium        # Optional: add 18 curated premium lots (additive, idempotent)
npm run seed:doom           # Optional: add the Dr Doom seller and 24 lots closing 31 Dec 2030
npm run dev
```

The backend starts on `http://localhost:6001`. Verify with `curl localhost:6001/api/health`.

> `npm run seed` refuses to execute against a remote database unless `--force` is passed. Use `npm run seed:reset` to wipe collections before re-seeding. Demo account credentials are listed in the header of `backend/scripts/seed.js`.

> **Note:** Superadmin accounts cannot be created via the signup API. They must be inserted directly into MongoDB Atlas.

### 3. Configure and Start the Frontend

```bash
cd frontend
npm install
npm run dev
```

The frontend starts on `http://localhost:3000` and proxies all `/api` requests to the backend on port 6001.

### 4. Sample API Requests

<details>
<summary><b>View cURL examples</b></summary>

**Register a user:**
```bash
curl -X POST http://localhost:6001/api/auth/signup \
  -H "Content-Type: application/json" \
  -d '{
    "name": "Jane Doe",
    "email": "jane@example.com",
    "password": "password123",
    "role": "bidder"
  }'
```

**Authenticate:**
```bash
curl -X POST http://localhost:6001/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{
    "email": "jane@example.com",
    "password": "password123"
  }'
```

**Create an auction item (requires Auctioneer JWT):**
```bash
curl -X POST http://localhost:6001/api/items \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer YOUR_JWT_TOKEN" \
  -d '{
    "title": "Vintage Chronograph Watch",
    "description": "Swiss-made chronograph from the 1960s, fully serviced.",
    "startingPrice": 2500,
    "category": "Jewelry",
    "endDate": "2026-12-31T23:59:59.000Z"
  }'
```
</details>

---

## Environment Variables

### Backend (`backend/.env`)

| Variable | Description | Required | Default |
|:---|:---|:---:|:---:|
| `MONGO_URI` | MongoDB Atlas connection string | Yes | — |
| `JWT_SECRET` | Secret key for JWT signing | Yes | — |
| `PORT` | Server port | No | `6001` |
| `NODE_ENV` | Environment mode | No | `development` |
| `GROQ_API_KEY` | Groq API key (chat returns a 503 if unset) | No | — |
| `GROQ_MODEL` | Pin a Groq model (otherwise the best available is picked automatically) | No | auto |
| `COMMISSION_RATE` | Platform commission percentage | No | `10` |
| `RATE_LIMIT_MAX` | Max requests per 15 min per IP | No | `600` |
| `ALLOWED_ORIGINS` | Comma-separated CORS whitelist | No | `http://localhost:3000` |
| `KEEP_ALIVE` | Set `false` to turn off the self-ping | No | `true` |
| `KEEP_ALIVE_INTERVAL_MIN` | Minutes between self-pings (1–14) | No | `10` |
| `KEEP_ALIVE_URL` | Public API URL to ping when not on Render (Render sets `RENDER_EXTERNAL_URL` itself) | No | — |

All of these are documented in `backend/.env.example`; copy it to `.env` to start.

### Frontend (`frontend/.env.development`, `.env.production`, or Vercel settings)

| Variable | Description | Required |
|:---|:---|:---:|
| `VITE_API_BASE_URL` | Backend API base URL. `/api` in development uses the Vite proxy; in production use the Render URL (a missing `/api` suffix is added automatically). | Yes |

See `frontend/.env.example`.

---

## Project Metrics

| Category | Metric | Count |
|:---|:---|:---:|
| **Backend** | Controllers | 8 |
| | Route Modules | 7 |
| | Database Models | 5 |
| | Compound Indexes | 5 |
| | API Endpoints | 30 |
| **Frontend** | Pages | 16 |
| | Components (core + fx) | 35+ |
| | Context Providers | 5 |
| **Platform** | User Roles | 3 |
| | Gamification Badges | 8 |
| | Gamification Tiers | 6 |
| | Security Layers | 5 |

---

## Troubleshooting

| Symptom | Resolution |
|:---|:---|
| First request takes 20–60 s | The free Render instance was asleep. Check the keep-alive workflow on the Actions tab and add the UptimeRobot monitor (see Keeping the free tier awake). |
| MongoDB connection error | Verify `MONGO_URI` in `.env`, ensure your IP is whitelisted in Atlas Network Access, and confirm credentials. |
| JWT token expired | Re-authenticate via `POST /api/auth/login`. Tokens expire after 30 days. |
| 403 Permission Denied | Verify the user's role matches the endpoint requirements and that the user owns the target resource. |
| AI concierge not responding | Confirm `GROQ_API_KEY` is set in the backend `.env` and that the Groq API quota has not been exhausted. |
| Port 6001 or 3000 already in use | Terminate any existing processes with `lsof -ti :6001 | xargs kill -9` and restart the server. |

---

## Contributing

1. Fork the repository.
2. Create a feature branch: `git checkout -b feature/your-feature-name`
3. Commit your changes: `git commit -m "feat: add your feature"`
4. Push to the branch: `git push origin feature/your-feature-name`
5. Open a Pull Request against `main`.

Please ensure your code passes linting and does not break existing functionality before submitting.

---

## Future Roadmap

| Feature | Description |
|:---|:---|
| **WebSocket Integration** | Full-duplex communication for instantaneous bid propagation and live notifications |
| **Payment Gateway** | Stripe or Razorpay integration for automated escrow and transaction clearance |
| **Cloud Image Upload** | Cloudinary or AWS S3 integration replacing external image URLs |
| **Push Notifications** | Server-sent alerts for outbid events, auction endings, and settlement updates |
| **Advanced Search** | Elasticsearch integration for faceted search with attribute filtering |
| **Mobile Application** | React Native client sharing business logic with the existing API layer |

---

## License

Distributed under the [MIT License](https://opensource.org/licenses/MIT).
