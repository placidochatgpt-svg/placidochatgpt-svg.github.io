# Security review — 2026-12-14

Scope: read-only Supabase security advisor and catalog metadata, plus frontend staff session guards. No account records queried, no database changes, no staging launch.

- 22 MIF tables inspected (13 public, 9 private); all have row-level security enabled.
- No direct table-level SELECT grant for anon on the inspected tables.
- Nine private tables have RLS enabled without policies; their direct SELECT/UPDATE grants to authenticated are absent in the metadata check. This can be intentional for private RPC storage; do not add permissive policies simply to silence the advisor.
- Password leak protection is disabled (security advisor WARN). Review plan availability and enable in Auth settings when approved: https://supabase.com/docs/guides/auth/password-security#password-strength-and-leaked-password-protection
- Static client safeguards do not replace RLS, RPC authorization, or rate limits. Public RPCs and column-level grants still require separate review.
- Staff authorization is invalidated on identity change, logout, and recovery. Membership is verified again when opening or manually refreshing the staff panel. Old decision callbacks and pending authorization results must not affect a different session.
- Do not use the historical schema-draft.sql as the production schema.
- Before general account launch: isolated two-account authorization tests, abuse/moderation tests, reward claim concurrency, email recovery and session revocation.
