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
- Programs list structure and collapsed/secondary action presentation. Card artwork and card-surface styling may change only within the explicitly approved Programs-page scope.

## Change policy

1. Treat the baseline commit above as the visual source of truth.
2. Future work must preserve the locked appearance and existing responsive behavior.
3. Feature work may add functionality within the established design language; it must not introduce an unsolicited redesign.
4. Any intentional visual change requires explicit user approval before implementation.
5. Do not revert to an older light/alternate layout or replace RingPulse assets without approval.
6. Keep application behavior, offline-first architecture, repository boundaries, and deterministic generation invariants unchanged when making visual-only work.

## Verification note

This is a **visual design lock**, not a claim that the entire application release is QA-locked. On the baseline commit, independence verification, regression suite, lint, typecheck, and build passed; the browser/IndexedDB regression step failed in CI, so the full CI and gated Pages deployment were not green at the time this record was created. Resolve those failures separately without changing the locked visual baseline.

## Approved scoped exception — Programs cards\n\nThe user explicitly approved a professional visual refinement limited to program cards on the Programs page. This permits card-local boxing/strength artwork, card composition, and card-local typography/surface styling. It does not permit changes to the Programs page shell, global theme/tokens, other pages, navigation, program data, generation, status semantics, or repository behavior. Existing local SVG artwork must be used so the page remains offline-first. A follow-up layout repair may adjust only Programs card/list layout and card-local artwork selectors to prevent overlap and overflow; all other locked visual and behavioral scope remains unchanged.\n\n## Reopening the lock

Only an explicit user request to change the design may reopen this visual baseline. Record the approved scope before making visual changes.


## Approved compact Programs card refinement — 2027-01-01

The user clarified the Programs-card exception: cards must be compact rather than oversized; boxing/strength artwork should sit inset on the right as a subdued, shadowed/glowing background element; text, metadata and actions must remain in a clean non-overlapping content column. Keep the change strictly scoped to Programs card CSS. Do not alter page shell, other screens, navigation, data, program actions or application behavior.


## Approved light-theme parity refinement — 2027-01-01

The user reported that the approved compact Programs-card layout was applied only in dark mode. PART 49 applies the same compact horizontal composition, inset artwork, metadata hierarchy, and responsive sizing in the light theme, with light-specific surface and contrast colors. Scope remains limited to Programs card CSS; no application behavior, data, navigation, or other screens change.
