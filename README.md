<div align="center">

# 🏛️ MP LEAD Fellowship

**Legislative Exposure & Administrative Development Fellowship — public portal, multi-step applicant tracker, fellow dashboard, and admin command centre.**

[![Next.js](https://img.shields.io/badge/Next.js-16-000000?style=flat-square&logo=nextdotjs&logoColor=white)](https://nextjs.org/)
[![React](https://img.shields.io/badge/React-19-61DAFB?style=flat-square&logo=react&logoColor=black)](https://react.dev/)
[![Tailwind CSS](https://img.shields.io/badge/Tailwind_CSS-v4-06B6D4?style=flat-square&logo=tailwindcss&logoColor=white)](https://tailwindcss.com/)
[![Supabase](https://img.shields.io/badge/Supabase-Postgres_%26_SSR-3ECF8E?style=flat-square&logo=supabase&logoColor=white)](https://supabase.com/)
[![License](https://img.shields.io/badge/License-MIT-22C55E?style=flat-square)](LICENSE)

</div>

---

## 📌 Overview

**MP LEAD** is a full-stack fellowship platform combining an editorial public site (with GSAP, Lenis smooth scrolling, and Motion animations), a Server-Action-backed fellowship application and status tracker, a fellow workspace, and an administrative command centre.

## ✨ Key Modules

- **Public & Editorial Experience:** Homepage, fellowship overview, journey timeline, fellows directory, projects, alumni, contact, and media — styled with Fraunces, Manrope, JetBrains Mono, and Tiro Devanagari Hindi fonts.
- **Application Pipeline (`/apply`, `/apply/track`):** Multi-step application workflow backed by Next.js Server Actions, PDF generation (`pdf-lib`), and live status lookup.
- **Fellow Portal & Admin Command Centre:** Operational views for fellows and administrators backed by Supabase (`supabase/migrations`, `supabase/seed.sql`) and file-backed application helpers (`src/lib/applications.ts`).

## 🛠️ Tech Stack

- **Framework:** Next.js 16 (App Router & Server Actions), React 19, TypeScript
- **UI & Motion:** Tailwind CSS v4, `@base-ui/react`, GSAP, Lenis, Motion, Sonner, Lucide Icons
- **Data & Docs:** `@supabase/ssr`, `@supabase/supabase-js`, `pdf-lib`

## 🚀 Getting Started

```bash
npm install
npm run dev         # http://localhost:3000
```

Production build & lint:

```bash
npm run build && npm start
npm run lint
```

## 📂 Project Structure & Docs

```text
.
├── src/
│   ├── app/            # Marketing routes, /apply, /apply/track, fellow & admin portals
│   ├── components/     # MotionProvider & UI components
│   └── lib/            # Site config & application pipeline helpers
├── supabase/           # SQL migrations and seed data
├── design/             # Design prototypes & canvas specs
└── docs/               # BUILD_GUIDE.md & PRODUCT_SPEC.md
```

See [docs/PRODUCT_SPEC.md](docs/PRODUCT_SPEC.md) and [docs/BUILD_GUIDE.md](docs/BUILD_GUIDE.md) for product and build specifications.
