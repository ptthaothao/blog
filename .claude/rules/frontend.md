---
paths:
  - "app/**/*.tsx"
  - "components/**"
  - "features/**/components/**"
---

# Frontend rules

- Compose `components/ui`; do not repeat its class strings.
- Server Components by default; add `"use client"` only where interaction needs it.
- Public pages stay static: no cookie-reading Supabase client on them.
- Check loading, empty, error and signed-out states.
