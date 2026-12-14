# Arena & Community — checkpoint pre-staging

Scope: offline Arena, Community Pass integration, account profile, notification center, friendship, missions, mobile/desktop UX. Online games remain explicitly unavailable. This checklist is not a production security certification.

## Automated regression

- Run Gioca offline regression on main: Node unit/static tests, Chromium desktop and mobile, WebKit mobile. Record the exact commit and all four job outcomes.
- Browser fixtures isolate authentication and RPCs. They do not prove live database policies, authorization or real email delivery.
- Release contracts check all seven bonus levels (5, 15, 25, 40, 60, 80, 100), cross-page anchor targets, local guest play and the ten deferred online previews.
- Verify Pages deployment independently for the same commit.

## Before opening online features (deferred by owner)

- Keep PvP, Party, ranked play, tournaments and other online previews marked IN ARRIVO until a separate staging environment is approved.
- Verify account lifecycle and friendship/mission authorization with at least two isolated test users; confirm default-private discovery, blocking, no cross-account leakage, concurrent reward claims and idempotency.
- Verify server-authoritative game scores, rate limits, moderation, abuse handling, and multiplayer session isolation.
- Review database changes separately, never using production data for simulated browser tests.
- At this checkpoint account/config.json has enabled=false, testEnabled=true, backupEnabled=true. Do not change these flags automatically. The live behavior must be verified before a general account launch.
- No performance timings or full accessibility conformance audit are claimed by the automated tests.
