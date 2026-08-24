# SplitMate — Student Bill Splitter

**Split Smart. Pay Fair.**

SplitMate is a mobile-first web app for splitting shared expenses — rent, trips,
groceries, dinners — with roommates, friends, and classmates. All data is stored
locally on-device (IndexedDB); there is no backend or account system.

## Tech Stack

- **React 18 + TypeScript + Vite** — app shell and build tooling
- **Tailwind CSS** — styling, with a custom design-token theme (light/dark)
- **Zustand** — global state management
- **Dexie (IndexedDB)** — local persistent storage
- **React Router (HashRouter)** — client-side routing
- **React Hook Form + Zod** — form handling and validation
- **Recharts** — analytics charts
- **Vitest** — unit tests for the core algorithms

## Getting Started

```bash
npm install
npm run dev       # start local dev server
npm run build      # type-check + production build
npm run test        # run unit tests
```

Open the printed local URL (typically `http://localhost:5173`) in your browser.
For a phone-sized experience, use your browser's device toolbar / responsive mode
(the UI is designed mobile-first, max-width 448px, and works great as a PWA-style
full-screen app on an actual phone).

On first run, the app seeds itself with demo data (3 groups, 6 members, a dozen+
expenses) so every screen has something to show immediately. Reset this anytime
from **Settings → Reset Demo Data**.

## Features

- **Groups** — create/edit/delete groups with custom icon, color, category, and members
- **Expenses** — add/edit/delete/duplicate expenses with:
  - **4 split types**: Equal, Custom amounts, Percentage, Shares
  - **Multi-payer support** — more than one person can pay for a single bill
  - Category, date, notes, receipt number
- **Balances & Settlement** — per-group balances, plus a debt-simplification
  engine that computes the *minimum number of transactions* needed to settle
  a group (see [Settlement Algorithm](#settlement-algorithm) below)
- **Instant Split** — quick, group-free bill splitting by member selection or
  headcount, with native share/clipboard export
- **Activity Feed** — global or per-group, with search, category/member filters, and sorting
- **Analytics** — monthly/weekly spend trends, category breakdown, top groups,
  top contributing members, largest expense
- **Profile & Settings** — editable profile, currency selection (INR/USD/EUR/GBP/AED),
  dark mode, CSV export of all expenses, local-only data disclosure

## Architecture

```
src/
  types/         Shared TypeScript types
  utils/         Pure functions: split math, settlement algorithm, formatting
  db/            Dexie schema + demo data seeding
  store/         Zustand store (wraps IndexedDB, exposes CRUD actions)
  hooks/         Derived-data hooks (balances, dashboard metrics)
  components/
    ui/          Small style-only primitives (Button, Card, Input, Dialog...)
    layout/      AppShell, BottomNav, TopBar
    common/      Composed feature components (GroupForm, ExpenseForm, GroupCard...)
    charts/      Recharts wrappers
  pages/         One file per screen, wired up in App.tsx
  services/      CSV export
```

State flows one way: pages call store actions → store writes to IndexedDB →
store updates in-memory state → components re-render via Zustand selectors.
No component talks to `db` directly except the store.

## Settlement Algorithm

Given a set of expenses, `calculateBalances()` computes each member's **net
balance** (`amount paid − amount owed`) in `O(expenses × members)` time.

`simplifyDebts()` then applies a **greedy debt-simplification** heuristic — the
same approach used by most bill-splitting apps — to minimize the number of
"who pays whom" transactions:

1. Split members into creditors (net > 0) and debtors (net < 0), each sorted
   by amount descending.
2. Repeatedly match the largest creditor against the largest debtor, settle
   the smaller of the two amounts, and advance whichever side reached zero.
3. Repeat until everyone is at zero.

This runs in `O(n log n)` per pass and is a well-known efficient approximation
of the general minimum-transaction problem (which is NP-hard to solve exactly
for arbitrary group sizes). In practice it produces the true minimum for the
vast majority of real-world group shapes.

## Known Simplifications

This was built as a single, thorough pass rather than a multi-week production
effort, so a few things are intentionally simplified:

- **No backend/sync** — everything lives in this browser's IndexedDB. Clearing
  browser data or switching devices loses your data (there's a CSV export as
  a manual backup).
- **No auth/multi-device** — "You" is a fixed local member; there's no real
  user account system.
- **No image/receipt upload** — expenses have a text "receipt number" field
  rather than photo attachments.
- **No push notifications / reminders.**
- **Currency is a label, not a live exchange rate** — switching currency
  doesn't convert existing amounts, it just changes the symbol going forward.

## Tests

`npm run test` runs Vitest unit tests covering:
- All four split calculation modes (equal/custom/percentage/shares) and their validation
- The balance-calculation and debt-simplification (settlement) engine, including
  a multi-hop chain case that verifies transaction count is actually minimized

These cover the two pieces of business logic where a bug would silently produce
wrong money amounts — the highest-value place to have tests.
