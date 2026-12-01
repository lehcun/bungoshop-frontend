# BungoShop 2.0 — Frontend Rules (`frontend/`)

## 1. Architecture & Rendering
- **Next.js 16 App Router** with locale root: `src/app/[locale]/...`.
  - `(storefront)/` — Public shopping experience (Home, Shop, Product detail, Lookbook, Cart, Checkout, Static pages).
  - `(account)/` — Authenticated buyer area (`/user/profile`, `/user/order`, `/user/address`, `/favourite`).
  - `(auth)/` — Clean auth pages (`/login`, `/signup`, `/forgot-password`, `/admin/login`).
  - `(admin)/dashboard/` — Admin Suite 2.0 (protected by `ADMIN` role).
- **Server Components by default:** Use RSC for SEO-critical pages (`Home`, `Shop`, `Product/[slug]`) with dynamic `generateMetadata`. Add `'use client'` only at interactive leaf components.
- **Middleware (`src/middleware.ts`):** Compose `next-intl` locale routing with JWT (`jose`) route protection. Never block guests from `/cart` — only protect `/checkout`, `/user/*`, `/favourite`, and `/dashboard/*`.

## 2. Design System & Styling (Tailwind CSS v4)
- **Strict Token Usage:** Follow `docs/DESIGN_SYSTEM.md`. NEVER hardcode raw brand/surface hex colors in JSX. Always use semantic theme tokens defined in `src/app/globals.css` (`bg-canvas`, `bg-surface`, `text-ink`, `text-muted`, `border-hairline`, `bg-accent`, `text-accent`, etc.).
- **Swappable Accent:** All primary accent styling MUST reference `--color-accent` (and `--color-accent-hover`, `--color-accent-foreground`) so changing 1 token in `globals.css` re-themes the entire brand accent.
- **Typography:** Load fonts via `next/font/google` (`Syne` or `Space Grotesk` for display + `Be Vietnam Pro` for Vietnamese-safe UI body) and bind via CSS variables (`--font-display`, `--font-sans`). Remove any `body { font-family: Arial }` override.
- **Motion:** Use `motion/react` with subtle editorial easing (`[0.22, 1, 0.36, 1]`). Always respect `prefers-reduced-motion`.

## 3. Bilingual i18n (`next-intl`)
- Zero hardcoded UI strings in components! Every label, button, placeholder, toast, and validation error must come from `messages/vi.json` and `messages/en.json`.
- Always update **both** `vi.json` and `en.json` in the same change.
- Use `next-intl` navigation helpers (`Link`, `useRouter`, `usePathname`) instead of raw `next/link` for internal routes.

## 4. State Management & Data Fetching
- **Server State -> TanStack Query v5:** Products, categories, brands, reviews, orders, addresses, authenticated cart, admin tables. Use centralized query keys in `src/lib/query-keys.ts`.
- **Client UI State -> Zustand v5:**
  - `useCartDrawerStore` (open/close slide-over drawer)
  - `useGuestCartStore` (persisted localStorage cart for guests, auto-synced to `/cart/merge` on login)
  - `useRecentlyViewedStore` (persisted list of recently viewed product slugs/IDs)
  - `useSearchModalStore` (live search overlay)
- **URL as State:** Shop filters (`category`, `brand`, `size`, `color`, `minPrice`, `maxPrice`, `sort`, `page`, `q`) must live in URL searchParams so filtered views are shareable and back-button safe.

## 5. UX Completeness Checklist
Every interactive view MUST implement:
- **Loading state:** Editorial shimmer skeleton matching card/row geometry.
- **Empty state:** Clear visual + CTA button (e.g., "Explore Drops").
- **Error state:** Graceful fallback with Retry button.
- **Mobile-first:** Responsive grid (`2 cols` mobile -> `3-4 cols` desktop), sticky Add-to-Cart bar on mobile PDP, slide-over Filter & Cart drawers.
