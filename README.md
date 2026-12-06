<div align="center">

<img src="./assets/hero.svg" width="100%" alt="Overview"/>

<a href="https://github.com/chilkotikartik/mp-lead"><img src="https://readme-typing-svg.demolab.com?font=Fira+Code&weight=600&size=18&duration=2600&pause=800&color=00FF9C&center=true&vCenter=true&width=780&height=42&lines=Overview%20%E2%80%94%20Next.js%20%C2%B7%20TypeScript%20%C2%B7%20Tailwind%20CSS%3BMP%20LEAD%20is%20a%20full-stack%20fellowship%20platform%20combining%20an%20editorial%20public%20site%20%28with%20GSAP%2C%20L...%3BClean%20Architecture%20%C2%B7%20Automated%20Setup%20%C2%B7%20Production%20Ready" alt="Overview animated summary"/></a>

<img src="https://img.shields.io/badge/Next.js-0A0E14?style=flat-square&labelColor=0A0E14&color=00FF9C" alt="Next.js"/> <img src="https://img.shields.io/badge/TypeScript-0A0E14?style=flat-square&labelColor=0A0E14&color=00FF9C" alt="TypeScript"/> <img src="https://img.shields.io/badge/Tailwind%20CSS-0A0E14?style=flat-square&labelColor=0A0E14&color=00FF9C" alt="Tailwind CSS"/>

</div>

<img src="./assets/divider.svg" width="100%" alt=""/>

## Overview

**MP LEAD** is a full-stack fellowship platform combining an editorial public site (with GSAP, Lenis smooth scrolling, and Motion animations), a Server-Action-backed fellowship application and status tracker, a fellow workspace, and an administrative command centre.

## Key Modules

- **Public & Editorial Experience:** Homepage, fellowship overview, journey timeline, fellows directory, projects, alumni, contact, and media — styled with Fraunces, Manrope, JetBrains Mono, and Tiro Devanagari Hindi fonts.
- **Application Pipeline (`/apply`, `/apply/track`):** Multi-step application workflow backed by Next.js Server Actions, PDF generation (`pdf-lib`), and live status lookup.
- **Fellow Portal & Admin Command Centre:** Operational views for fellows and administrators backed by Supabase (`supabase/migrations`, `supabase/seed.sql`) and file-backed application helpers (`src/lib/applications.ts`).

## Tech Stack

- **Framework:** Next.js 16 (App Router & Server Actions), React 19, TypeScript
- **UI & Motion:** Tailwind CSS v4, `@base-ui/react`, GSAP, Lenis, Motion, Sonner, Lucide Icons
- **Data & Docs:** `@supabase/ssr`, `@supabase/supabase-js`, `pdf-lib`

## Getting Started

```bash
npm install
npm run dev         # http://localhost:3000
```

Production build & lint:

```bash
npm run build && npm start
npm run lint
```

## Project Structure & Docs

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

<div align="center">

<img src="./assets/divider.svg" width="100%" alt=""/>

<img src="https://capsule-render.vercel.app/api?type=waving&color=0:0A0E14,50:00B4FF,100:00FF9C&height=115&section=footer&text=OVERVIEW%20%C2%B7%20KARTIK%20CHILKOTI&fontSize=16&fontColor=E2E8F0&fontAlignY=70&animation=fadeIn" width="100%" alt="Footer"/>

</div>
