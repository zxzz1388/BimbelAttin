# Workspace

## Overview

pnpm workspace monorepo using TypeScript. Each package manages its own dependencies.

## Stack

- **Monorepo tool**: pnpm workspaces
- **Node.js version**: 24
- **Package manager**: pnpm
- **TypeScript version**: 5.9
- **API framework**: Express 5
- **Database**: PostgreSQL + Drizzle ORM
- **Validation**: Zod (`zod/v4`), `drizzle-zod`
- **API codegen**: Orval (from OpenAPI spec)
- **Build**: esbuild (CJS bundle)

## Key Commands

- `pnpm run typecheck` — full typecheck across all packages
- `pnpm run build` — typecheck + build all packages
- `pnpm --filter @workspace/api-spec run codegen` — regenerate API hooks and Zod schemas from OpenAPI spec
- `pnpm --filter @workspace/db run push` — push DB schema changes (dev only)
- `pnpm --filter @workspace/api-server run dev` — run API server locally

See the `pnpm-workspace` skill for workspace structure, TypeScript setup, and package details.

## Bimbel Attin Indonesia (artifacts/bimbel-attin)

Indonesian tutoring portal with public site + admin CMS.

**Public pages**: Beranda, Program, Cabang (11 branches across Sumbar/Bengkulu),
Video, Galeri, Lulusan PTN, Aplikasi (Try Out hub), Daftar (registration with
discount codes + WhatsApp redirect), Tryout list & runner.

**Admin** (login at `/admin/login`):
- Super admin: `admin / admin123` — full access to all modules.
- Branch admin: `<slug> / <slug>` (e.g. `padang1/padang1`) — only sees their
  branch registrations.
- Modules: Pendaftaran (approve/reject), Cabang, Video, Galeri, Lulusan,
  Diskon, Try Out (with question editor).

**Stack**: React + Vite + Wouter + TanStack Query + shadcn/ui + framer-motion.
Brand colors red `#c8102e` + gold `#d4a017` (HSL tokens in `index.css`).
Default theme dark, toggle persisted in `localStorage`.
Auth state in `localStorage["bimbel-attin-auth"]`.

**Backend** (artifacts/api-server): all endpoints under `/api/*`, contract in
`lib/api-spec/openapi.yaml`. Generated React Query hooks in
`@workspace/api-client-react`, Zod schemas in `@workspace/api-zod`.

**Seed**: `pnpm --filter @workspace/scripts run seed-bimbel`
(seeds 11 branches, 3 discount codes, 6 videos, 7 photos, 3 graduate batches,
3 try out packages with 5 questions each).

**File Uploads**: Object Storage (App Storage) is provisioned. Admin can
upload videos & photos directly from device gallery via the `FileUpload`
component (`artifacts/bimbel-attin/src/components/file-upload.tsx`) which
uses a presigned-URL flow against `/api/storage/uploads/request-url`.

**Apps CRUD**: Super admin can manage external apps (name, URL, icon,
category, description) at `/admin/apps`. Apps are listed alongside the
Try Out card on the public `/aplikasi` page.

**Typography**: Display font is Poppins ExtraBold (with Montserrat / Sora
as fallbacks) — applied to all headings via the base layer. Body uses Inter.
