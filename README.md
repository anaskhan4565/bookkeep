# BookKeep — Daily Expense Tracker

A mobile-first web app for tracking daily income and expenses, one month at a
time. Multi-user with secure, persistent authentication.

## Tech stack

- **Next.js 16** (App Router, React 19, Server Actions)
- **Tailwind CSS v4** — mobile-first, app-like UI
- **Neon** — free serverless PostgreSQL
- **Prisma 6** — schema & type-safe queries
- **Clerk** — authentication & persistent sessions
- **Vercel** — deployment

## Features

- Email/password + social sign-in via Clerk (all routes protected by middleware).
- **Monthly books** — each month is a fresh account. Entries always belong to the current month; when a new month begins, a nudge prompts you to set that month's income.
- **Month history** — browse past months' books (income, spent, ended-with balance, and all entries) via the ← → month switcher. Past books are read-only, enforced server-side too.
- Dashboard with **Remaining Balance**, **Income**, and **Spent** for the selected month (computed server-side), in **PKR**.
- Floating **Add Expense** button → item, amount (Rs), and date/time (defaults to now, limited to the current month).
- Expenses **grouped by day** with daily subtotals ("Today", "Yesterday", …) and one-tap delete with confirm.
- Set / update **monthly income** manually each month.
- **Installable** — PWA manifest lets you "Add to Home Screen" on your phone.
- Every database query is scoped to the Clerk `userId`, so users only ever see their own data.

## Getting started (local)

1. **Install dependencies**

   ```bash
   npm install
   ```

2. **Create a Neon database** at [neon.tech](https://neon.tech) and copy the
   **pooled** connection string.

3. **Create a Clerk application** at [dashboard.clerk.com](https://dashboard.clerk.com)
   and copy the Publishable Key and Secret Key.

4. **Configure environment variables** — copy `.env.example` to `.env` and fill
   in the values:

   ```bash
   cp .env.example .env
   ```

5. **Push the schema to Neon**

   ```bash
   npx prisma db push
   ```

6. **Run the dev server**

   ```bash
   npm run dev
   ```

   Open [http://localhost:3000](http://localhost:3000).

## Deploying to Vercel

1. Push this repo to GitHub and import it at [vercel.com/new](https://vercel.com/new).
2. Add these **Environment Variables** in the Vercel project settings:

   | Variable | Where to find it |
   | --- | --- |
   | `DATABASE_URL` | Neon → Connection Details (use the **pooled** string) |
   | `NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY` | Clerk → API Keys |
   | `CLERK_SECRET_KEY` | Clerk → API Keys |
   | `NEXT_PUBLIC_CLERK_SIGN_IN_URL` | `/sign-in` |
   | `NEXT_PUBLIC_CLERK_SIGN_UP_URL` | `/sign-up` |
   | `NEXT_PUBLIC_CLERK_SIGN_IN_FALLBACK_REDIRECT_URL` | `/` |
   | `NEXT_PUBLIC_CLERK_SIGN_UP_FALLBACK_REDIRECT_URL` | `/` |

3. Deploy. `prisma generate` runs automatically on install (`postinstall`).
   Run `npx prisma db push` once against your production database to create the
   tables (locally with the production `DATABASE_URL`, or via a Neon SQL editor).

## Notes

- Change the display currency in [`src/lib/utils.ts`](src/lib/utils.ts)
  (`CURRENCY` / `LOCALE`) — set to PKR (`Rs`).
- Auth is enforced in [`src/proxy.ts`](src/proxy.ts) (Next 16's renamed
  `middleware`); every route except `/sign-in` and `/sign-up` requires a session.
