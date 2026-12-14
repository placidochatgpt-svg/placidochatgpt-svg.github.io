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

## Per-game global leaderboard (deferred)

The public UI shows IN ARRIVO with selectable game, base/Pass variant, difficulty and applicable quiz category. It performs no score uploads or ranking RPCs. Existing personal records remain local. Shared-device multiplayer is not a global competitive mode.

Before enabling: server-issued run identifiers, authoritative question selection and scoring, verified account ownership, replay/idempotency and abuse controls, explicit public ranking visibility with username/avatar only, no email or private profile fields. Partition rankings by game, variant, difficulty, category, question-set version and scoring version; exclude daily/special-event runs from ordinary boards or give them dedicated partitions. Keep one verified personal best per partition, deterministic tie handling, bounded top-ten results and own rank. Validate authorization and concurrent submissions in staging before production. Never import client-supplied historical scores as verified results.


## Arena experience polish — phases 9–10

- Audio cues are synthesized locally through Web Audio; no external audio files or third-party audio services are required.
- The sound preference is persisted locally and synchronized between the Arena lobby and game screen. Sound can be disabled at either location.
- New motion cues run only under `prefers-reduced-motion: no-preference`; the existing reduced-motion stylesheet disables animations and transitions.
- Main touch controls (filters, quick tabs, favorites, quick-open buttons, audio controls and event actions) have a 44px minimum target.
- Browser smoke checks cover desktop, 390px mobile, 320px narrow mobile and mobile landscape, including horizontal-overflow assertions.
- Audio and visual feedback remain local-only; they do not award XP or modify game scoring.


## Singleplayer catalog — unified filters

- Category filters (All, Deduction, Quiz, Challenges, Timeline) and personal views (Favorites, Recent, Most played) share one filter bar.
- Favorites, Recent and Most played reorder/filter the same full-size game cards; the separate compact quick-access strip has been removed.
- Recent games are deduplicated by game, ordered by most recent launch, and retain the last played bonus variant when reopened.
- Most played sorts all games with recorded plays by descending play count; ties preserve catalog order.
- Empty personal views show an inline empty state in the catalog rather than a separate section.
- Game mastery/record cards continue to update for all 12 games even when the catalog is filtered.


## Deferred backlog — after all 12 games are finalized

- Design weekly events dedicated to recently released Marvel productions.
- Give each event its own question set, fixed rules, seven-day window, spoiler warning before entry, separate score and collectible medal.
- Keep this feature out of the current implementation; revisit only after all 12 singleplayer games and their shared/local modes are finalized and tested.


## Quiz a tempo — question bank checkpoint

- Imported 3,546 questions from the Stark Tech Arcade OS source and retained the 118 questions already present in Gioca: 3,664 total, with no duplicate IDs or normalized question texts across the combined bank.
- Mapped the source ranks to the five Gioca difficulties: Civile → Facile, Recluta → Normale, Vendicatore → Difficile, Stregone Supremo → Esperto, Osservatore → Leggendaria.
- Mapped MCU and Multiverse pools to Film/Serie and Comics to Fumetti; preserved original universe and TVA-entry metadata.
- Kept legacy TVA entry IDs in their dedicated metadata field; the old project identifiers are not treated as current-site production IDs.
- Corrected one ambiguous answer option. Flagged 106 generic explanations for a later editorial improvement pass.
- Reviewed all 118 pre-existing questions individually and assigned explicit difficulty: 60 Facile, 55 Normale and 3 Difficile. None were promoted to Esperto or Leggendario because their content does not require that level of knowledge.
- Final difficulty totals across all 3,664 questions: 621 Facili, 676 Normali, 1,185 Difficili, 658 Esperte and 524 Leggendarie.
- Removed the silent fallback that previously assigned missing difficulty to Normale: every question must now declare one of the five valid difficulty keys or the engine fails validation at load.
- The selected difficulty now determines the question pool; category and difficulty partitions are shared by all players.
- Quiz a tempo, Survival, Hardcore Challenge and Prestigio Multiversale use one unified difficulty: it selects both the matching question pool and gameplay pressure (timer, lives and score multiplier); the pre-game briefing explains this before launch and shows the actual score multiplier.
- Both Film and Comics contain all five difficulty tiers, and the mixed pool is kept balanced between the two categories.
