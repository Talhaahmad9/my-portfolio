<div align="center">
  <img src="public/logo.png" alt="Talha Ahmad Portfolio" height="68" />
  <br /><br />
  <p><strong>Full-Stack Developer Portfolio + Admin CMS</strong></p>
  <p>Dynamic content, secure admin workflows, and production-ready canonical architecture.</p>
  <br />

  ![Live](https://img.shields.io/badge/Live-talhaahmad.me-fca311?style=for-the-badge&logo=vercel&logoColor=000000)
  ![Next.js](https://img.shields.io/badge/Next.js-16-fca311?style=for-the-badge&logo=nextdotjs&logoColor=000000)
  ![TypeScript](https://img.shields.io/badge/TypeScript-Strict-fca311?style=for-the-badge&logo=typescript&logoColor=000000)
  ![MongoDB](https://img.shields.io/badge/MongoDB-Atlas-fca311?style=for-the-badge&logo=mongodb&logoColor=000000)
</div>

---

## What Is This Project?

This repository powers Talha Ahmad's personal website, but it is more than a static portfolio.

It combines:

1. A public-facing portfolio built with modern frontend patterns and strong SEO.
2. A private admin dashboard where all key content can be edited without changing code.
3. A strictly typed canonical MongoDB data layer managing relationships between skills, roles, events, and awards.

In short: this is a full-stack portfolio platform designed to be maintainable, scalable, and production-ready.

---

## Live Links

- Domain: https://talhaahmad.me
- Repository: https://github.com/Talhaahmad9/my-portfolio
- Deployment: Vercel

---

## Architecture and Rendering Model

This project is built heavily around the **Canonical Data Model** approach:

1. Every `app/**/page.tsx` remains a Server Component fetching strictly from a canonical domain.
2. Interactivity and animation live in small client parts. On public pages these are the cursor smoke (`SplashCursor`), the hero (`HeroName`, `HeroTypewriter`, `DrawingPlayer`, `KarachiClock`), Work (`WorkList`, `CaseStudyDialog`), `Timeline`, `ToolsAndProjects`, `ScoreDots`, Contact (`MailSentence`, `CopyAddress`) and the error pages.
3. Server Actions handle all data mutations and trigger precise `revalidatePath` updates.
4. Relational data (e.g., Projects linking to Skills, Awards linking to Events) is deeply modeled in MongoDB using ObjectIds.

### High-level structure

```text
portfolio/
├── actions/             # Server actions for mutations
├── app/                 # Next.js App Router
│   ├── (public)/        # Home, /cv, case studies, certificates and their layout
│   ├── admin/           # Secured CMS Dashboard
│   ├── api/             # Sign-in and resume download
│   ├── global-error.tsx # Error page when the root layout fails
│   └── layout.tsx       # Root layout and default metadata
├── components/          # Reusable UI elements
│   ├── admin/           # Admin-specific forms and data tables
│   ├── ...              # Public components by feature area
├── lib/                 # Core logic
│   ├── admin/           # Admin queries and authorization
│   ├── cms/             # Shared content types and lists
│   ├── db/              # Mongoose models (Canonical Architecture)
│   ├── public/          # Public-facing data adapters (read-only)
│   ├── typography.ts    # Design system typography tokens
│   └── r2.ts            # Cloudflare R2 bucket interactions
├── public/              # Static assets
├── tests/               # Unit tests (unit/) and browser tests (e2e/)
└── types/               # Type declarations
```

---

## Database Model (Canonical CMS)

The platform relies on the following MongoDB collections:

1. `users`: Auth credentials for admin access.
2. `sitesettings`: A strict singleton configuration for identity, hero, SEO, and layout.
3. `projects`: V2 Canonical model for case studies, featuring arrays for skills and roles.
4. `roles`: Professional, leadership, and community roles.
5. `educations`: Academic history and degree programs.
6. `skills`: Technical skill taxonomy (frameworks, tools).
7. `events`: Hackathons, competitions, and conferences.
8. `awards`: Honors and competition placements (linking to events/projects).
9. `certifications`: Verified credentials and certificates.
10. `resumes`: PDF resume management and active version control.

### Design Principles

- **No Data Duplication:** Instead of inline skills string arrays, models use relational `skillIds` pointing to the canonical `Skill` model.
- **Strict Publication Status:** Content entities have a `publicationStatus` (`draft`, `published`, `archived`) allowing safe staging of content.
- **Data Validation:** Zod validates the input of most Server Actions. Some older archive and delete actions still check the ID by hand.

---

## Media Pipeline (Cloudflare R2)

For project images, certificate files and CV PDFs:

1. Admin selects a file in the UI.
2. Client submits `FormData` to a Server Action.
3. Server Action verifies the admin role, checks the size and the file type, and uploads it to Cloudflare R2 with the AWS SDK.
4. Public R2 URL is returned and persisted directly onto the relevant MongoDB document (`thumbnailUrl`, `mediaUrl`, etc).
5. Next.js cache is revalidated.

One upload is 4 MB at most, counting all its files. The type is read from the file's first bytes, not its name:

| Upload | Allowed types |
|---|---|
| Project images | JPG, PNG, WebP, AVIF |
| Certificate files | JPG, PNG, WebP, PDF |
| Resume | PDF |

*Note: Legacy `MediaAsset` model tracking was deprecated in favor of storing URLs directly on canonical records to simplify the data lifecycle.*

---

## Environment Variables

Create `.env.local` in root:

```bash
# NextAuth
AUTH_SECRET=

# MongoDB
MONGODB_URI=

# Cloudflare R2
CLOUDFLARE_R2_ACCOUNT_ID=
CLOUDFLARE_R2_ACCESS_KEY_ID=
CLOUDFLARE_R2_SECRET_ACCESS_KEY=
CLOUDFLARE_R2_BUCKET_NAME=
NEXT_PUBLIC_R2_PUBLIC_URL=

# App
NEXT_PUBLIC_APP_URL=https://talhaahmad.me

# Optional seed overrides
ADMIN_EMAIL=
ADMIN_PASSWORD=
```

---

## Local Development

```bash
# Install dependencies
npm install

# Start development server
npm run dev
```

Open http://localhost:3000

The first browser tests need a one-time `npx playwright install chromium`.

### Seed Admin User

```bash
npm run seed
```

The seed script is kept private and is not in the repository.

---

## Available Scripts

| Script | Purpose |
|---|---|
| `npm run dev` | Start development server |
| `npm run build` | Build production app |
| `npm run start` | Start production server |
| `npm run lint` | Run ESLint |
| `npx tsc --noEmit` | Type check |
| `npm test` | Unit tests (Vitest) |
| `npm run test:e2e` | Test build and browser tests (Playwright). Replaces `.next`, so run `npm run build` again before `npm run start` |
| `npm run build:test` then `npm run test:e2e:run` | The same in two steps, as CI does it |
| `npm run seed` | Seed default admin user (the script is private and not in the repository) |

---

## Security Notes

1. Dashboard routes are protected by `proxy.ts`, and admin reads and actions check the admin role again beside the data.
2. The role is read from the signed session. Sessions end after 24 hours without use.
3. Login attempts are limited to 5 for one IP and email, and 20 for one IP, in 15 minutes.
4. Zod validates input, and `lib/sanitize.ts` normalizes text before it is stored.
5. Security headers, including a Content-Security-Policy, are set in `next.config.ts`.
6. Storage credentials and database URIs remain strictly server-only.

---

<div align="center">
  Built and maintained by <strong>Talha Ahmad</strong>.
</div>
