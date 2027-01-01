# RingPulse Visual Design Lock

Status: **VISUAL BASELINE LOCKED**
Date: 2027-01-01
Baseline commit: `3cea2a7f0d00d2f6958e71615ad76d9e2d1c639d`
Baseline PR: #16 — Restore RingPulse dark UI

## Locked visual scope

The RingPulse dark visual system in the baseline commit is the approved design reference.

The following must not be redesigned, recolored, rearranged, or replaced without explicit user approval:

- Dark navy / near-black visual theme and its color tokens.
- Global typography, surfaces, borders, radii, spacing, and visual hierarchy.
- Application shell and page framing.
- Bottom navigation structure and appearance.
- Home screen composition and RingPulse artwork.
- Workout and program-preview screen styling.
- Programs list, program cards, and collapsed/secondary action presentation.

## Change policy

1. Treat the baseline commit above as the visual source of truth.
2. Future work must preserve the locked appearance and existing responsive behavior.
3. Feature work may add functionality within the established design language; it must not introduce an unsolicited redesign.
4. Any intentional visual change requires explicit user approval before implementation.
5. Do not revert to an older light/alternate layout or replace RingPulse assets without approval.
6. Keep application behavior, offline-first architecture, repository boundaries, and deterministic generation invariants unchanged when making visual-only work.

## Verification note

This is a **visual design lock**, not a claim that the entire application release is QA-locked. On the baseline commit, independence verification, regression suite, lint, typecheck, and build passed; the browser/IndexedDB regression step failed in CI, so the full CI and gated Pages deployment were not green at the time this record was created. Resolve those failures separately without changing the locked visual baseline.

## Reopening the lock

Only an explicit user request to change the design may reopen this visual baseline. Record the approved scope before making visual changes.
