# Trackr — Meta Ads Performance Platform

A tracking redirect platform for analyzing Meta Ads campaign performance, ad creative effectiveness, and payment intent conversion rates.

**Primary KPI: Payment Intent Clicks / Route Clicks (CVR)**

---

## Quick Start

### 1. Install dependencies
```bash
npm install
```

### 2. Set up environment variables
```bash
cp .env.example .env.local
# Edit .env.local with your database URL
```

### 3. Set up database (with PostgreSQL running)
```bash
npx prisma db push
npx prisma db seed
```

### 4. Run development server
```bash
npm run dev
```

Visit `http://localhost:3000` — redirects to `/dashboard`

**Demo login:** any email / any password

---

## Architecture

### Tracking URLs
- **Route:** `yourdomain.com/r/{code}` — tracks route clicks (ad destination)
- **Payment:** `yourdomain.com/p/{code}` — tracks payment intent clicks

### How tracking works
1. Create a link in the **Link Builder** with campaign + ad + route
2. Use `/r/{code}` as the **Meta Ad destination URL**
3. Use `/p/{code}` as the **payment CTA button** on the landing page
4. Every click is logged → CVR calculated automatically

---

## Screens

### Analytics Dashboard (`/dashboard`)
- KPI cards: Total Clicks, Payment Intents, Avg CVR
- Route Ranking table (Landing vs Place vs Chatbot)
- Trend charts (Clicks, Intents, CVR over time)
- Ad Performance table (Campaign × Ad × Route breakdown)
- Event log (real-time click stream)
- Filters: Date range, Campaign, Route type

### Link Builder (`/dashboard/builder`)
- Form: Campaign Name, Ad Name, Route Type, Destination URL, Payment URL
- One-click copy for generated tracking URLs
- Session history of generated links

---

## Database Schema

```
Campaign → many Links → many Events
Link: campaignId, adName, routeType, destinationUrl, paymentUrl, routeCode, paymentCode
Event: linkId, eventType (route_click | payment_intent), timestamp
```

---

## Tech Stack

- **Next.js 15** — App Router, Server/Client components
- **TypeScript** — Full type safety
- **TailwindCSS** — Dark mode UI
- **Prisma + PostgreSQL** — Data persistence
- **NextAuth v5** — Authentication
- **Recharts** — Analytics charts
- **Radix UI** — Accessible primitives

---

## Environment Variables

```env
DATABASE_URL="postgresql://user:password@localhost:5432/trackr"
NEXTAUTH_SECRET="your-32-char-secret"
NEXTAUTH_URL="http://localhost:3000"
```

---

## Switching from Mock Data to Real Database

The app runs with mock data by default (no DB required for demo).

To use real data:
1. Set `DATABASE_URL` in `.env.local`
2. Run `npx prisma db push`
3. Update `/src/app/api/analytics/route.ts` to use Prisma queries instead of mock data
4. Update `/src/app/r/[code]/route.ts` and `/src/app/p/[code]/route.ts` to query DB

The Prisma schema and seed data are ready to go.
