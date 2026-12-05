---
paths:
  - "supabase/**"
  - "types/database.ts"
---

# Database rules

- New file per change: `supabase/migrations/<UTC timestamp>_<name>.sql`. Applied migrations are immutable.
- Every table in `public` enables RLS; every policy has a pgTAP test in `supabase/tests/database/`.
- SECURITY DEFINER helpers for policies belong in the `private` schema with `set search_path = ''`.
- Regenerate `types/database.ts` after a schema change: `npx supabase gen types typescript --local > types/database.ts`.
- `supabase db push` and remote SQL need the user's explicit go-ahead.
