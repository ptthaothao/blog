---
paths:
  - "**/*.test.ts"
  - "supabase/tests/**"
  - "features/**/utils/**"
  - "lib/**"
---

# Testing rules

- Pure helpers get a colocated `*.test.ts` (Vitest). Write the failing test first.
- RLS and database functions are tested with pgTAP: `npx supabase db start && npx supabase test db`.
- Hook scripts are tested with `npm run test:hooks`.
- There is no component or end-to-end test setup. Verify UI changes in the running app and say so.
