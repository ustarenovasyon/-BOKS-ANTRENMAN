# PART 48 — RingPulse T UI redesign

## Scope

T.zip içindeki `ringpulse_boks_design_system.md` ve ekran HTML örnekleri referans alınarak ortak görsel sistem uygulandı. Bu PART yalnızca sunum katmanını değiştirir.

## Visual system

- Background: `#080D18`; layered navy surfaces from `#0D1424` to `#18233B`.
- Primary action: electric blue `#0066D6` / `#0A84FF`.
- Secondary highlight: ice blue `#7AACFF`.
- Semantic statuses: success green, warning amber, archive purple, destructive red.
- Compact athletic headings, readable body text, tabular numeric timers.
- Shared RingPulse brand header and five-item bottom navigation.
- Dark theme is the default for new installs; existing explicit user theme choices remain respected.

## Offline-first and architecture constraints

The HTML mockups reference externally hosted image URLs and Tailwind CDN. These are not imported into production because the app must render offline and must not depend on remote assets or runtime CDN scripts. The redesign uses local CSS, existing React/Lucide dependencies, system font fallbacks, and a repository-owned SVG boxing illustration at `public/images/ringpulse-boxing-arena.svg`. `RingPulseHero` uses a same-origin local asset path on the home, programs, workout, and preview screens. No backend, login, external image request, or new runtime dependency is introduced.

No changes are made to program generation, generation policy, boxing curriculum, IndexedDB repositories, workout state machine, history semantics, backup/import, or Android bridge.

## Changed files

- `src/index.css`
- `src/components/layout/AppShell.jsx`
- `src/components/layout/BottomNavigation.jsx`
- `src/features/settings/appPreferences.js`

## Validation

GitHub Actions CI was triggered by the branch commits. This document must only be marked PASS/LOCK after the complete workflow result is confirmed, including independence, regression, lint and production build.
