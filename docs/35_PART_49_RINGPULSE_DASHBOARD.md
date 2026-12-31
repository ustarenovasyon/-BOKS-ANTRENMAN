# PART 49 — RingPulse dashboard refresh

## Scope
- Rebuild the home dashboard to follow the supplied RingPulse T reference: dark navy surfaces, electric-blue primary action, active-program progress, three quick actions, secondary program cards, and the existing five-destination mobile navigation.
- Use existing repository-backed program/workout overview data only. Do not hardcode session counts, progress, or pretend program records.
- Keep all visuals local: boxing arena SVG and a separate dumbbell SVG. No CDN, remote image, external font, or runtime network request is introduced.
- Preserve the existing AppShell, routes, IndexedDB repositories, workout lifecycle, program generation, and settings/history behavior.

## Files
- `src/pages/Home.jsx`
- `src/index.css`
- `public/images/ringpulse-strength.svg`

## Verification
This PART is not locked until independence verification, regression, lint, typecheck, production build, and the GitHub Pages deployment workflow pass.
