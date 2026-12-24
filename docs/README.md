# docs/

Design documentation: pin map, revision history, and visualization art.
Editing `PINMAP.md` or `REVISIONS.md` triggers `rules/fab-checklist.mdc`
(read it first).

| File | What it is |
|------|-----------|
| `PINMAP.md` | Net/pin reference. QFN pin numbers verified against the RP2040 datasheet (USB 46/47, XIN/XOUT 20/21, QSPI bank 51–56 per Table 637, LED GP25/18/19 = pins 37/29/30). GPIO map = design choices from history. |
| `REVISIONS.md` | Working revision timeline: Rev A → viz r1–r4 → Rev B → post-Rev B corrections → 2026-12-24 verification pass (findings F1–F6) → planned Rev C (RP2350). |
| `visualizations/` | r4 art. **Source of truth for art is the unwrapped HTML**, not `quantum_secureFIDO Rev4.html` at root (Cocoa wrapper, escaped source — Hard Rule 3). |

Local facts:

- The r4 art has known defects to fix on next regen: swapped D+/D− labels
  (F6), electrode size drift vs spec (open item), U2 package footprint
  pending F1, D1 still drawn as a WS2812B (replaced 2026-12-24), missing
  USB 27 Ω (F5).
- Any net/pin/R ref change: update KiCad → `PINMAP.md` → art, same session
  (Hard Rules 9, 15).
- `visualizations/revB_r4.html` is the unwrapped, browser-renderable copy
  (created 2026-12-24 from the root wrapper; re-unwrap after any root-file
  change).