<div align="center">

# Библиотека Мыслей · Library of Thoughts

**A free library where a thought never ends with its author.**
Write the first thought — any reader can continue it. Disagree? Open a parallel branch.

[Live on Vercel](#deploy-to-vercel) · [Deploy](#deploy-to-vercel) · [Setup Supabase](#2-connect-supabase-the-real-backend) · [Growth plan](GROWTH.md) · [Русская версия](README.ru.md)

`MIT License` · `React 18` · `Vite 6` · `TypeScript` · `Tailwind v4` · `Supabase`

</div>

---

## What is this

**Library of Thoughts** is a collaborative writing platform built around one idea: *a thought is a book that is never finished.*

- **A thought** — anyone posts an initial text (up to 10,000 characters) into one of five departments: theology, philosophy, sociology, politics, technology.
- **A continuation** — any reader can add the next page (up to 5,000 characters). There is no limit on the number of continuations — the book grows as long as people care about the idea.
- **A branch of disagreement** — disagree with a page? Open a *parallel branch*: a separate book in the shared catalog, permanently linked to the exact page it argues with. Read both versions side by side.

Think *Medium meets git branching* — essays instead of commits, disagreement instead of merge conflicts.

## Highlights

| | |
|---|---|
| **Editorial dark design** | Near-black graphite chrome, ivory paper pages, one ember accent. Typography: Piazzolla (serif, Cyrillic) + Golos Text. |
| **Reading experience** | Paper pages with ruled lines, drop caps, reading-progress bar, time-to-read estimates — borrowed from the best of Medium. |
| **⌘K command palette** | Linear-style palette: search every thought, author and page; jump to any action from the keyboard. |
| **Real URLs** | Every book and every page has a shareable link (`#/book/<id>/<pageId>`) — deep links work, sharing works. |
| **Real backend, zero config** | Connect Supabase (SQL schema + seed included) and get auth, Postgres, RLS and realtime page updates. *No env vars? The app still runs as a local demo.* |
| **Honest demo mode** | Without a backend the app runs on localStorage with seeded books — perfect for previews and CI. |

<!-- Screenshots: drop 2–3 PNGs into docs/screenshots/ and uncomment
| Home | Reader |
|---|---|
| ![Home](docs/screenshots/home.png) | ![Reader](docs/screenshots/reader.png) |
-->

## Quick start

```bash
git clone https://github.com/igor-vii/Library.git
cd Library
npm install
npm run dev          # http://localhost:3000 — demo mode, no backend needed
```

Other scripts: `npm run build` (production build), `npm run typecheck`.

The app boots in **demo mode**: seeded authors and books live in your browser's localStorage.
To go live, connect Supabase (5 minutes, below).

## 2. Connect Supabase — the real backend

### 2.1 Create a project

1. Go to [supabase.com](https://supabase.com) → **New project** (the free tier is enough).
2. Choose a name (e.g. `library-of-thoughts`), a strong DB password and the region closest to your audience.

### 2.2 Create the schema

1. Open **SQL Editor → New query**.
2. Paste the whole contents of [`supabase/schema.sql`](supabase/schema.sql) → **Run**.
   It creates `profiles`, `books`, `pages`, indexes, RLS policies, a trigger that
   auto-creates a profile on signup, and adds both tables to the `supabase_realtime`
   publication. It is idempotent — safe to run again.

### 2.3 Seed the shelves (optional but recommended)

1. **SQL Editor → New query**.
2. Paste [`supabase/seed.sql`](supabase/seed.sql) → **Run**.
   You get 4 founding authors and 7 books with 3 disagreement branches, so the
   catalog looks alive from day one.

### 2.4 Auth settings

**Authentication → Providers → Email**: keep enabled. For the smoothest first-run
experience either disable **Confirm email** (instant login) or leave it on — the app
handles both (it will ask the reader to confirm and then sign in).

### 2.5 Get the keys and bind them

**Project Settings → API**:

| Variable | Value |
|---|---|
| `VITE_SUPABASE_URL` | Project URL (`https://<ref>.supabase.co`) |
| `VITE_SUPABASE_ANON_KEY` | `anon` / `public` key |

```bash
cp .env.example .env.local    # paste your two values
npm run dev                   # the footer chip now reads "Фонд подключён · Supabase"
```

> The `anon` key is public by design — it is safe in frontend code **as long as the RLS
> policies from `schema.sql` are enabled** (read for everyone, write only for the
> authenticated author). Never put the `service_role` key into frontend code.

That's it: email/password auth, Postgres storage, row-level security and realtime
"live reading room" updates are now working.

## Deploy to Vercel

### Option A — dashboard (recommended)

1. Push this branch to GitHub.
2. [vercel.com/new](https://vercel.com/new) → **Import** the `igor-vii/Library` repository.
3. Framework preset: **Vite** (auto-detected). Build command `npm run build`, output `dist`.
4. **Environment Variables** (Production + Preview):
   - `VITE_SUPABASE_URL`
   - `VITE_SUPABASE_ANON_KEY`
5. **Deploy**. [`vercel.json`](vercel.json) already contains SPA rewrites and security headers.

### Option B — CLI

```bash
npm i -g vercel
vercel link
vercel env add VITE_SUPABASE_URL production
vercel env add VITE_SUPABASE_ANON_KEY production
vercel --prod
```

> **Supabase Auth → URL Configuration**: add your Vercel domain to *Site URL* and
> *Redirect URLs* (e.g. `https://your-app.vercel.app/**`), so confirm-email links work.

Deploying without env vars also works — you get a public demo of the UI.

## Design system

The redesign follows one rule: **paper is sacred — it appears only where people read and write.**
Everything else is quiet graphite glass.

- **Palette** — `#0a0a0d` void, panel `#16151c`, hairlines at 8% white, ivory `#f2efe6`,
  single **ember** accent `#e9a23f` for primary actions, **coral** `#ef6f4e` reserved
  for branches of disagreement.
- **Type** — Piazzolla for display and long-form text (variable optical serif with
  full Cyrillic), Golos Text for UI.
- **Motion** — 200 ms micro-interactions, one easing curve, `prefers-reduced-motion` respected.
- **Signature** — horizontal bookshelves with jewel-tone spines and hover formulary
  cards; the shelf is the catalog.
- **Cherries** — ⌘K palette, reading progress bar, drop caps, skeleton loaders,
  live-fund status chip, keyboard hints, `Ctrl+Enter` to submit a page.

## Project structure

```
src/
  lib/supabase.ts      # client + env detection (cloud/demo)
  store.tsx            # state: routing, auth, CRUD, realtime; demo & cloud providers
  components/
    Chrome.tsx         # topbar, ambient, toasts, footer, agreement modal, skeletons
    CommandPalette.tsx # ⌘K palette
    Icons.tsx          # hand-drawn SVG icons
  views/
    Catalog.tsx        # hero, shelves, search, fresh pages, how it works
    Reader.tsx         # paper pages, progress, share, branches
    Composer.tsx       # write / continue / branch
    Auth.tsx           # email auth, demo login
    Profile.tsx        # reader's card, stats
supabase/
  schema.sql           # tables, RLS, triggers, realtime
  seed.sql             # founding content
```

## Growth

The full go-to-market plan — first users, product loops, the "explosion" phase,
metrics and a 90-day calendar — lives in [GROWTH.md](GROWTH.md) (EN) and
[GROWTH.ru.md](GROWTH.ru.md) (RU).

## License

[MIT](LICENSE) © 2026 igor-vii. Thoughts belong to their authors; the library belongs to everyone.
