# BookNook

**Live Site URL:** `https://your-booknook-live-url.vercel.app` *(replace with your deployed client URL)*

BookNook is a small online community library where readers can share their favorite books, browse available titles, borrow books for a few days, and return them with ease.

## Features

- **Browse & Discover Books:** View the latest 6 new arrivals on the home page or explore the full catalog with category filtering and responsive grid cards.
- **Add Books with Cover Upload:** Logged-in users can share books with title, author, category (`Fiction`, `Science`, `History`, `Kids`, `Others`), total copies, description, and cover image upload via ImgBB.
- **Borrow & Return System:** Borrow available books with a custom return date, prevent duplicate active borrows of the same title, and automatically decrement/increment available copies (`$inc`) on borrow and return.
- **Personal Shelf Management:** Manage your shared books in **My Books** with pre-filled inline editing and a custom delete confirmation modal (no default browser alerts).
- **Authentication & Redirects:** Supports email/password and Google authentication (BetterAuth + MongoDB Adapter + JWT) with automatic redirect back to your intended page after login.
- **Reader Profile & Activity Stats:** View your shared, borrowed, and returned book counts and update your display name and profile photo.
- **Dark & Light Theme:** Toggle seamlessly between light and dark modes from the navigation bar, with toast notifications for all actions.

## Tech Stack

- **Framework:** Next.js 16 (App Router), React 19, TypeScript
- **Styling & UI:** Tailwind CSS v4, `@base-ui/react`, `lucide-react`, `swiper`, `sonner`, `next-themes`
- **Authentication:** BetterAuth (`better-auth` + MongoDB Adapter + JWT plugin)

## Getting Started

1. Install dependencies:
   ```bash
   npm install
   ```
2. Configure environment variables in `.env.local` (see `.env.example`):
   - `NEXT_PUBLIC_API_URL`
   - `BETTER_AUTH_URL`
   - `NEXT_PUBLIC_BETTER_AUTH_URL`
   - `BETTER_AUTH_SECRET`
   - `MONGODB_URI`
   - `GOOGLE_CLIENT_ID` & `GOOGLE_CLIENT_SECRET`
3. Run the development server:
   ```bash
   npm run dev
   ```
4. Build and check types/lint:
   ```bash
   npm run typecheck && npm run lint && npm run build
   ```
