# PART 48A — Offline RingPulse artwork

- Added a repository-owned SVG boxing-arena illustration at `public/images/ringpulse-boxing-arena.svg`.
- Added a reusable `RingPulseHero` presentation component that references the local asset with a same-origin path.
- No remote image, CDN, webfont, API, or runtime network dependency is introduced.
- The illustration is decorative and does not imply physical performance measurement.
- Existing IndexedDB, workout state machine, program generation, curriculum, and user data are unchanged.

## Web preview deployment

- Preview deployment trigger verification update.
- GitHub Pages deployment is handled by `.github/workflows/pages.yml`.
- The workflow builds the Vite app and publishes the generated `dist` directory.
