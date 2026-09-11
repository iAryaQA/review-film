# CineTrack — Personal Movie Review App

A personal, single-user movie tracking and review web application. Track your watchlist, rate films, write reviews, and manage your personal movie library with a cinematic dark UI inspired by movie review sites.

> **This is a single-owner personal app.** There is no registration, no multi-user support, and no social features.

## Tech Stack

- **Next.js 16** (App Router) + **React 19**
- **TypeScript**
- **Tailwind CSS** (dark cinematic theme)
- **PostgreSQL** + **Prisma ORM**
- **Auth**: bcrypt password hashing + signed JWT session cookie (httpOnly)

## Features

- Single-owner login (username **or** email + password), no registration
- Full movie CRUD managed manually (no external movie APIs)
- Status workflow: `WATCHLIST → WATCHING → DONE`
- Star rating (1–5) + category rating (`Jelek`, `B aja`, `Bagus`, `Peak`)
- Ratings & review are only allowed **after** status is `DONE`
- Favorites independent of watch status
- Global search (title / genre / director), combinable filters & sort
- Dashboard with live counters, recently added, favorites, and watchlist previews
- Dedicated pages: Dashboard, Movies, Watchlist, Watching, Completed, Favorites
- Toast notifications, confirm dialogs, loading/empty/error states
- All management pages + API routes protected server-side

## Requirements

- Node.js 20+
- PostgreSQL 14+

## Setup

### 1. Install dependencies

```bash
npm install
```

### 2. Configure environment

Copy `.env.example` to `.env` and edit:

```bash
cp .env.example .env
```

```env
DATABASE_URL="postgresql://USER:PASSWORD@localhost:5432/review_film?schema=public"
JWT_SECRET="a-long-random-secret-string"
OWNER_USERNAME="admin"
OWNER_EMAIL="admin@cinetrack.local"
OWNER_PASSWORD="your-secure-password"
```

> Credentials are hashed only the first time you run the seed. To rotate the password later, change the values and re-run the seed after clearing the `Owner` table.

### 3. Run migrations

```bash
npx prisma migrate dev
```

This applies the migrations in `prisma/migrations/`.

### 4. (Optional) Seed sample data

The seed creates the owner account and a few example movies so the dashboard isn't empty.

```bash
npm run prisma:seed
# or
npx prisma db seed
```

### 5. Start the app

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) and log in with your `OWNER_USERNAME` / `OWNER_PASSWORD`.

## Project Structure

```
prisma/
  schema.prisma          # Prisma schema (Movie + Owner models, enums)
  migrations/            # SQL migrations
  seed.ts                # Seed: owner account + sample movies

src/
  app/
    (dashboard)/         # Protected routes (sidebar layout)
      dashboard/         # Summary stats + previews
      movies/            # Library, add, edit, detail
      watchlist/         # status = WATCHLIST
      watching/          # status = WATCHING
      completed/         # status = DONE (+ ratings/review)
      favorites/         # isFavorite = true
    api/
      auth/login/        # POST login (bcrypt verify)
      auth/logout/       # POST logout (clears session)
      movies/            # GET list + POST create
      movies/[id]/       # GET/PUT/DELETE single movie
      stats/             # GET dashboard counters
    login/               # Login page
  components/            # MovieCard, StatusBadge, StarRating, CategoryBadge,
                         # FilterBar, SearchBar, Modal, Toast, Sidebar
  lib/                   # prisma client, auth (JWT), types, utils
  proxy.ts               # Route protection (Next.js proxy/middleware)
```

## Database Model

```
Owner   — single owner account (username, email, passwordHash)
Movie   — id, title, year, posterUrl, description, genre, director, duration,
          status (WATCHLIST | WATCHING | DONE),
          isFavorite, starRating (1-5), categoryRating (JELEK | B_AJA | BAGUS | PEAK),
          review, createdAt, updatedAt
```

**Behavior rules:**
- `starRating`, `categoryRating`, `review` are cleared server-side whenever the status is not `DONE`.
- `isFavorite` is fully independent of `status`.
- All CRUD is validated and enforced server-side.

## Scripts

| Command                    | Purpose                              |
| -------------------------- | ------------------------------------- |
| `npm run dev`              | Start development server              |
| `npm run build`            | Production build                      |
| `npm run lint`             | ESLint                                |
| `npm run prisma:generate`  | Regenerate Prisma client              |
| `npm run prisma:migrate`   | Apply dev migrations                  |
| `npm run prisma:seed`      | Seed owner account + sample movies    |

## Security Notes

- Session stored in an httpOnly, secure, sameSite cookie signed with `JWT_SECRET`.
- Passwords hashed with bcrypt (cost 12); never stored or exposed in plain text.
- Every API route independently verifies the session — not just the proxy.
- Server-side validation on all inputs (title required, year/duration numeric, rating restricted to `DONE`).