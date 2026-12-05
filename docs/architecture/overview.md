# Architecture overview

Codelog is a multi-author technical blog. Next.js 16 (App Router), React 19, TypeScript, Tailwind 4, Supabase (Postgres, Auth, Storage), TanStack Query, zod, Vitest. Deployed on Vercel.

## Layers

- `app/` routes only; `features/<name>/` holds domain code; `components/`, `config/`, `lib/` are shared. Folder rules: `AGENTS.md`.
- Features: auth, cms, comments, home, interests, posts, reactions, storage, topics.

## Data flow (BFF)

The browser never calls Supabase. Reads go through Server Components or `/api` route handlers; writes through Server Actions (image upload is the one write route). Only DTOs leave the server.

## Two Supabase clients

| Client | File | Use |
| --- | --- | --- |
| Anonymous, cookie-less | `lib/supabase/public.ts` | Public pages, kept static (ISR) with tagged cache |
| Per-request, user session | `lib/supabase/server.ts` | Anything signed-in; makes the route dynamic |

CMS writes expire public caches through `features/cms/services/revalidate.ts`.

## Auth

httpOnly session cookies, refreshed in `proxy.ts` (matcher: `/cms`, `/me`, `/auth`, `/api`, `/login`). Pages use `requireRole`, actions and handlers use `authorize` (`features/auth/guards.ts`). RLS is the final authority.

## Environment

`SUPABASE_URL`, `SUPABASE_PUBLISHABLE_KEY`, `SITE_URL` (names in `lib/env-keys.ts`). No `NEXT_PUBLIC_` variables. CI builds without Supabase, so public pages must render empty states.
