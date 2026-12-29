@AGENTS.md

# talhaahmad.me

Talha Ahmad's portfolio and its private admin panel, in one Next.js app. Live on Vercel at `talhaahmad.me`. Repo: `github.com/Talhaahmad9/my-portfolio`. This repo is public.

The site is being redesigned. [PRODUCT.md](PRODUCT.md) says who it is for and what is true. [DESIGN.md](DESIGN.md) says how it looks and moves. Read them for any work on public pages. Do not repeat them here.

## Commands

| Command | What it does |
| --- | --- |
| `npm run dev` | Development server |
| `npm run build` | Production build |
| `npm run start` | Serve the build |
| `npm run lint` | ESLint |
| `npx tsc --noEmit` | Type check |
| `npm test` | Unit tests (Vitest, `tests/unit/`) |
| `npm run test:e2e` | Test build and browser tests (Playwright, `tests/e2e/`). Replaces `.next`, so run `npm run build` again before `npm run start` |
| `npm run build:test` then `npm run test:e2e:run` | The same in two steps, as CI does it |
| `npm run seed` | Create the admin user. The script is private and not in the repo (`/scripts` is ignored) |

## Live data warning

**Local work and previews use the live database and storage.** Anything saved, deleted or uploaded in `npm run dev`, `npm run start` or a preview happens on the real site. Only the tests may create or delete data: they use their own throwaway database on this machine and made-up values for every variable.

- The first browser tests need a one-time `npx playwright install chromium`.
- A new environment variable needs a made-up value in `tests/e2e/env.ts`, or the tests stop.
- Do not weaken the database guard in `tests/e2e/safety.ts`.

## Stack today

Next.js 16 (App Router), React 19, TypeScript strict, Tailwind CSS v4, GSAP (hero drawing), NextAuth v5, MongoDB with Mongoose, Cloudflare R2, Zod, Vercel Analytics. Fonts load through `next/font`: Schibsted Grotesk and Patrick Hand on public pages, Space Grotesk and Instrument Sans in the admin panel.

## Folder map

- `app/(public)/`: public pages (`/`, `/projects/[slug]`, `/certificates/[publicId]`, `/cv`) and their layout
- `app/admin/`: the admin panel (`/admin`, `/admin/dashboard/*`) and its layout
- `app/`: the root layout, `globals.css`, `sitemap.ts`, `robots.ts`, `not-found.tsx`, `global-error.tsx`
- `app/api/`: only `auth/[...nextauth]` and `resume/download`
- `actions/`: Server Actions, one file per content type
- `components/`: public parts by section, `navigation/` (the header), `admin/`, `shared/` (button link, section and section heading), `effects/` (the cursor smoke)
- `lib/public/`: reads for public pages, and section rules that need no database (the Courses sentence, the contact choices and email link), and `share-image.ts`
- `lib/admin/`: `require-admin.ts`, `queries/` (admin reads), admin form helpers (`project-form.ts` holds the project form state)
- `lib/cms/`: shared content types and lists, such as the project loop keys in `loop-keys.ts`. `migrations/` is read only by the private scripts: do not remove it
- `lib/db/`: `mongo.ts` and `models/`
- `lib/`: `auth.ts`, `login-limit.ts`, `file-type.ts`, `upload-limits.ts`, `r2.ts`, `reduced-motion.ts`, `validate.ts`, `sanitize.ts`
- `proxy.ts`: the Next.js middleware file
- `types/`

## Layouts

- The root layout holds only the page shell, metadata and analytics. The home page and `/cv` write their own JSON-LD, as do case studies. All three name one person, `PERSON` in `lib/json-ld.ts`.
- The root layout sets no canonical address and no `og:url`: a page that wants one sets its own. Every page under `app/admin` is `noindex`.
- `app/sitemap.ts` dates only case studies (the project's `updatedAt`). An action that refreshes `/` for a project also refreshes `/sitemap.xml`.
- `app/(public)/layout.tsx` loads the public fonts and adds the skip link and header. Anything for public pages only goes here or below, never in the root layout.
- `app/admin/layout.tsx` loads the admin fonts.
- Each layout sets the font family on the element that carries its font variables.
- The 404 page is `components/shared/not-found.tsx`. `app/(public)/not-found.tsx` draws it for `notFound()`; `app/not-found.tsx` draws it for unknown addresses and wraps it in the public layout itself.
- With scripts off, a missing project or certificate is a blank page with a 404 status: Next draws `notFound()` from a page on the client. Unknown addresses are drawn on the server.
- `app/(public)/error.tsx` is the error page. `app/global-error.tsx` covers a failing layout, with inline styles only. Neither shows technical details.
- `public/share-image.png` is the default social image (`lib/public/share-image.ts`). A page's own picture or the admin's SEO image wins. A page that sets `openGraph` replaces the root's, so it must set its images, and `twitter` too.

## Server and client

- Every `page.tsx` is a Server Component. Never add `"use client"` to a page or layout.
- Pages read data on the server and pass plain objects to client components.
- Put `"use client"` on the smallest part that needs state, events or browser APIs.
- Changes go through Server Actions. Do not add API routes for content.
- Modules that touch secrets or the database import `"server-only"`.
- Import with `@/`, not `../../`.

## Admin access

The admin check sits beside the data, not only in front of the page. All four helpers are in `lib/admin/require-admin.ts`:

| Helper | Use it in | When the visitor is not an admin |
| --- | --- | --- |
| `getAdmin` | Inside that file only | Returns `null` |
| `checkAdmin` | Actions that return a result | Returns an error message |
| `requireAdmin` | Actions and admin data reads | Throws |
| `requireAdminPage` | Admin pages and layouts | Redirects to `/admin` |

- Every function in `lib/admin/queries/` and every content action calls one of these first. New ones must too.
- `proxy.ts` also redirects `/admin/dashboard/*`. It is a second layer, never the only one.
- The role comes from the signed session token. Sessions are JWT and end after 24 hours without use.
- There are two admin accounts and no sign-up page.

## Login limit

`lib/login-limit.ts`: 5 attempts for one IP and email, 20 for one IP, within 15 minutes. An attempt is counted before the password check. If the database fails, the login is refused. It trusts the IP headers that Vercel sets.

## Uploads

- Every upload goes through `readUploads` in `lib/file-type.ts` before anything reaches R2.
- One upload is 4 MB at most, counting all its files. `next.config.ts` caps the request body at 4.4 MB.
- The type is read from the file's first bytes, not its name. Project images: JPG, PNG, WebP, AVIF. Certificates: JPG, PNG, WebP, PDF. Resume: PDF.
- R2 code and credentials stay on the server.

## Input checks

**All new and changed code validates input with Zod before it touches the database.**

The schemas are in `lib/validate.ts`.

- The project form has one schema, `projectSchema`, for create and update, JSON fields included. Read it with `parseProjectForm` before any upload. A new project field goes in the schema.
- A missing field is left unchanged. An emptied optional field is cleared. Errors name the field.
- Record IDs go through `objectIdSchema`.

Store plain text through `lib/sanitize.ts`. React escapes it on output. JSON-LD goes through `toJsonLd`.

## Database

- Only add fields. Never rename or delete one, and keep legacy fields readable.
- Content has `draft`, `published` and `archived` states. Public reads return published content only.
- Content lives in MongoDB and is edited in the admin panel, not hardcoded in components.

## Content policy

No outside scripts, stylesheets or fonts. Bundle everything from npm or `next/font`. The Content-Security-Policy in `next.config.ts` enforces this: scripts, fonts and connections come from this site, images also from R2. Do not loosen it without asking.

## Git

- `main` is the live site. `redesign` collects the redesign.
- Work on a small branch from `redesign` and open a pull request into it.
- Only Talha merges. Never push to `main`.

## Secrets

- Secrets live in `.env.local`, which is ignored. Never commit, print or log a value.
- Names: `AUTH_SECRET`, `MONGODB_URI`, `CLOUDFLARE_R2_ACCOUNT_ID`, `CLOUDFLARE_R2_ACCESS_KEY_ID`, `CLOUDFLARE_R2_SECRET_ACCESS_KEY`, `CLOUDFLARE_R2_BUCKET_NAME`, `NEXT_PUBLIC_R2_PUBLIC_URL`, `NEXT_PUBLIC_APP_URL`.
- `NEXT_PUBLIC_` values reach the browser. Never put a secret in one.
- The repo is public. Keep private plans and notes out of it.

## Code

- No `any`. Actions return `{ success, error?, data? }`.
- Tailwind classes only: no CSS Modules, no UI component library. The admin panel has no animation.

## Planned, not built yet

- The new look of each section in DESIGN.md. The colour and type tokens, fonts, header, buttons, section order, hero text and drawing, cursor smoke, case studies, timeline, About with tools and projects, Recognition, Courses and Contact, and the resume, certificate and 404 pages are built.
- Animation with GSAP and plain CSS.
- A bot with set questions and labelled ready-made answers, with no typing box. It is not in the first launch, and nothing on the site mentions or links to it. A real chatbot comes later.
- More browser tests. One will use every section, and open each case study.

## Quality checks for every section

- [ ] Works by keyboard and at 360px wide
- [ ] Reduced motion loses nothing
- [ ] All text is there with scripts off
- [ ] LCP 2.5s or less, INP 200ms or less, CLS 0.1 or less
- [ ] First-load JavaScript 200 KB compressed or less
- [ ] Every image 150 KB or less
- [ ] `npm run lint` and `npx tsc --noEmit` pass

- Locally, run lint, the type check and `npm test`. Run a browser test only when you wrote or changed that test, and only that file. Do not run the full browser suite locally: GitHub runs it on every pull request, and nothing merges until it passes.
- Do not run extra clean-up passes, measurements or repeat checks unless asked.
