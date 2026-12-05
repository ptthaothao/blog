# Database overview

Source of truth: `supabase/migrations/`. Postgres 17 locally (`supabase/config.toml`).

## Areas
- Identity: `profiles` with `user_role` (reader, author, editor, admin).
- Content: `categories` (two levels), `tags`, `series`, `posts`, `post_authors`, `post_tags`.
- Discovery and interests: `user_interests`, feed and filter functions.
- Community: `reactions`, `post_stats`, `comments`, `reports`.
- Storage: post images bucket.

## Security model
Every table has RLS. Policy helpers live in the `private` schema, which is not exposed through the API.

## Workflow
```bash
npx supabase db start     # needs Docker; applies migrations and seed
npx supabase test db      # pgTAP, supabase/tests/database/
```
CI runs both. Rules for changes: `.claude/rules/database.md`.
