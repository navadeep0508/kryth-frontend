# KRYTH Website — UI/UX & SEO Fixes

## Phase 1: SEO (Highest Impact)
- [x] Add Open Graph tags (og:title, og:description, og:type, og:url, og:image) to index.html
- [x] Add Twitter Card tags to index.html
- [x] Add canonical URL link to index.html
- [x] Add JSON-LD SoftwareApplication schema to index.html
- [x] Create public/sitemap.xml
- [x] Create public/robots.txt

## Phase 2: Accessibility & UX
- [ ] Dark mode support — REVERTED per user request
- [x] Add back-to-top button (App.tsx)
- [x] Improve sidebar button visual hierarchy (primary vs secondary) in HeroSection.tsx
- [x] Add horizontal padding to `<main>` (max-w-7xl mx-auto px-6 py-8)

## Verification
- [x] `npm run build` — passes
- [x] `npm run lint` — passes
