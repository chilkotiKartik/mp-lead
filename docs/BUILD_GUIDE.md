# MP LEAD — Build Guide (read this before writing code)

Product spec: `docs/PRODUCT_SPEC.md`. Database: `supabase/migrations/*.sql` (read the ones relevant to your module — they are the source of truth for tables, enums, RLS and RPCs). Generated types: `src/lib/supabase/database.types.ts`.

## Stack & versions

- **Next.js 16.3 (App Router)** — this is NOT the Next.js in your training data. Before using an API you're unsure about, read the docs bundled at `node_modules/next/dist/docs/` (e.g. `01-app/03-api-reference/...`). Key differences:
  - `params`, `searchParams`, `cookies()`, `headers()` are **async** (`const sp = await searchParams`).
  - Use global type helpers: `export default async function Page({ params, searchParams }: PageProps<"/admin/fellows/[id]">)`, `LayoutProps<"/admin">`. Run `npx next typegen` after adding routes so these types exist.
  - `middleware.ts` is now `src/proxy.ts` (already written — don't touch).
  - `revalidateTag(tag, "max")` needs 2 args. In server actions prefer `revalidatePath(path)`.
- React 19.2, Tailwind CSS v4 (tokens in `src/app/globals.css` — `@theme inline`), `motion` (import from `motion/react`), `gsap`, `lenis`, `lucide-react`, `zod` v4, `sonner` toasts, `@supabase/ssr`.
- No new dependencies unless truly needed. Never add Google Fonts (`next/font/google` is blocked here); fonts are self-hosted via `@fontsource` in `src/app/layout.tsx`.

## Design system ("Sansad" palette)

Colors (Tailwind classes): `ink`, `ink-soft`, `ink-mute`, `paper`, `paper-dim`, `card`, `line`, `chamber` (deep green-black), `chamber-2`, `chamber-line`, `lok` (Lok Sabha green) + `lok-soft`, `rajya` (Rajya Sabha red) + `rajya-soft`, `gold`, `gold-bright`, `gold-soft`, `sandstone`, semantic `ok/warn/bad/info` (+`-soft`), dashboard `dash-bg`, `dash-card`, `dash-line`, `dash-side`.

Type: `.display` (Fraunces, large editorial), `.serif` (Fraunces any size), body is Manrope (default), `.mono` (JetBrains Mono — reference codes, serials, data), `.hindi` (Tiro Devanagari — use sparingly for Hindi words like संसद, लोक सभा, राज्य सभा), `.eyebrow` (small uppercase label), `.tabular` (tabular numbers). Other utilities: `.chamber-pattern`, `.line-mask`, `.gradient-underline`, `.prose-mp` (rendered markdown).

Tone: official, confident, editorial — a Parliament fellowship, not a startup. No emoji. No lorem ipsum. Copy is specific and in plain English. Never invent facts about real people, real quotes, or real statistics; use data from the database or the CMS settings (`impact` setting holds the programme's published figures).

## Dashboards (fellow `/dashboard/*`, team `/admin/*`)

Layouts already exist and render the sidebar Shell — **pages render only their content**.

- Auth: `src/lib/auth.ts` — `getViewer()`, `requireViewer(roles?)`, `requireFellow()` (fellow + batch + mentor). Team pages: `requireAdminArea("/admin/xyz")` from `src/lib/guard.ts` (uses the role list in `src/lib/nav.ts`). **Every page AND every server action must call a guard** (server actions are public endpoints).
- DB: `import { createClient } from "@/lib/supabase/server"` → `const supabase = await createClient()`. RLS enforces permissions; still guard in code. Admin RPCs: `admin_overview`, `admin_create_user`, `admin_enrol_applicant`, `admin_graduate_fellow`. Public RPCs: `submit_application`, `track_application`, `verify_credential`, `public_stats`.
- Server actions: put them in an `actions.ts` next to the page with `"use server"`. Signature **must be** `(prev: ActionState, formData: FormData) => Promise<ActionState>`. Use helpers from `src/lib/actions.ts`: `ok(msg)`, `fail(msg)`, `parseForm(zodSchema, formData)`, `dbError(error)`, `audit(action, entity, id, meta)`, `zCheckbox`, `zInt`. After mutations call `revalidatePath(...)`.
- UI kit — use it, don't reinvent:
  - `@/components/dash/ui` (server-safe): `PageHeader`, `Card`, `CardHeader`, `CardBody`, `Grid`, `StatTile`, `Badge`, `StatusBadge kind="application|submission|project|attendance|fellow|batch|credential|session|publish"`, `Progress`, `Avatar`, `EmptyState`, `KeyValue`, `Tabs` (link tabs), `Table/THead/TH/TR/TD`, `Notice`, `Button`, `LinkButton`, `buttonClass()`.
  - `@/components/dash/forms` (client): `ActionForm` (wraps a server action; toasts; `resetOnSuccess`, `successRedirect`), `Field` (shows zod field errors by `name`), `Input`, `Textarea`, `Select` (`options` = string[] or {value,label}[]), `Checkbox`, `SubmitButton`, `ActionButton` (one-click action with optional confirm), `FileUpload` (direct browser upload to Supabase Storage; puts the storage path into a hidden input), `Modal` (render-prop: `trigger={(open)=>...}` `{(close)=>...}`).
  - `@/components/dash/filters` (client): `SearchInput` (?q=), `FilterSelect` (?param=), `Toolbar`, `Pagination`.
  - `@/components/dash/charts` (server-safe SVG): `BarList`, `Donut`, `AreaChart`, `StackedBar`, `Funnel`.
  - Formatting & labels: `@/lib/format` — `fmtDate`, `fmtDateTime`, `fmtRelative`, `toLocalInput`/`fromLocalInput` (datetime-local in IST), `STATUS`, `EVENT_KIND`, `RESOURCE_CATEGORY`, `MODULE_KIND`, `INDIAN_STATES`, `humanize`, `slugify`, `pct`.
  - Files: `@/lib/storage` — `signedUrl(bucket, path)`, `signedUrls(bucket, paths)`, `mediaSrc(url)`. Buckets: `documents` (private; path must start with the uploader's user id, or `shared/` for admin uploads), `applications` (private; path must start with `incoming/`), `avatars` (public; `<uid>/...`), `media` (public; PR/admin uploads).
- Client components can't receive functions from server components except server actions. Pass server actions as props to client forms.
- Every list needs an empty state; every mutation gives feedback; everything must work at 390px wide (tables scroll inside their card; no page-level horizontal scroll).
- Keep pages fast: select only needed columns, use `Promise.all` for parallel queries, paginate long lists (25 per page).

## Public website (`src/app/(site)/*`)

`src/app/(site)/layout.tsx` renders `SiteHeader`, `SiteFooter` and smooth scrolling — **pages must not render their own nav/footer**. Data comes from `src/lib/public-data.ts` (resilient fetchers with fallbacks); pages should `export const revalidate = 300`. Hero video: `/media/parliament-loop.mp4` (33s muted loop: Lion Capital, the new Parliament facade, Lok Sabha chamber (green), Rajya Sabha chamber (red)), poster `/media/parliament-poster.jpg`. Photos: `/images/*.jpg` (programme photography `mplead-*.jpg`, architecture `inst-*.jpg`, others). Images from the database can be site-relative (`/images/...`) or absolute storage URLs — `next/image` is configured for both.

Motion: tasteful and purposeful — GSAP ScrollTrigger / Motion for scroll-linked reveals, pinned sections, counters. Always respect reduced motion (`MotionConfig reducedMotion="user"` is global; for GSAP use `gsap.matchMedia()` with `(prefers-reduced-motion: no-preference)`). Content must be readable without JS/animation (no content permanently at opacity 0).

## Local development & testing

- Local Supabase stand-in (Postgres + Auth + PostgREST + storage gateway on :54321): `bash /opt/localsb/start.sh` (idempotent). `.env.local` already points the app at it. After DDL changes run `bash /opt/localsb/reload-schema.sh`.
- Do NOT change the database schema. If you believe a schema change is essential, write the SQL into `supabase/migrations/pending/<module>.sql` and explain it in your final report instead.
- Query the local DB: `su postgres -c "psql -d mplead -c 'select ...'"`.
- Demo logins (local and hosted): `admin@mplead.test` (super_admin), `fellowship@mplead.test` (fellowship_admin), `media@mplead.test` (pr_admin), `mentor@mplead.test` (mentor), `reviewer@mplead.test` (reviewer), `fellow@mplead.test` (fellow). Passwords are in `/opt/localsb/demo-passwords.txt` (never write them into the repo).
- A dev server may already be running on port 3100 (`npx next dev -p 3100`); if not, start one in the background. Do not start more than one. Don't run `next build` (it's slow and shared) — use `npx tsc --noEmit` and `npx eslint <your files>`.
- Screenshot helper (logs in, then captures full pages, prints status + page errors): `python3 /opt/localsb/shot_auth.py EMAIL PASSWORD OUTDIR /path1 /path2` (set `W=390` for mobile). Public pages: `python3 /opt/localsb/shot_public.py OUTDIR /path1 ...`. Look at your screenshots with the Read tool and fix what's broken.
- Stay inside the files you own (listed in your task). If you need a shared helper that doesn't exist, create it inside your own folder.
