# docs/

Design documentation: pin map, revision history, and board drawings.
Editing `PINMAP.md` or `REVISIONS.md` triggers `rules/fab-checklist.mdc`
(read it first).

| File | What it is |
|------|-----------|
| `PINMAP.md` | Net/pin reference. QFN pin numbers verified against the RP2040 datasheet (USB 46/47, XIN/XOUT 20/21, QSPI bank 51–56 per Table 637, LED GP25/18/19 = pins 37/29/30). GPIO map = design choices from history plus the 2026-12-24 decisions. |
| `REVISIONS.md` | Working revision timeline: Rev A → drawings r1–r4 → Rev B → post-Rev B corrections → 2026-12-24 verification pass (findings F1–F7) → D1 replaced → drawing r5 → planned Rev C (RP2350). |
| `visualizations/` | Board drawings. `revB_r5.html` is the current one (2026-12-24) with its static renders `revB_r5_top.png` and `revB_r5_bottom.png`; `revB_r4.html` is the previous iteration. |

Local facts:

- r5 is the first drawing to reflect the 2026-12-24 corrections: the
  status LED (now a Würth RGB LED on three PWM lines), the 27 Ω USB
  resistors, the corrected D−/D+ pin numbers, test point names, and
  text that no longer says the ML-DSA secret is stored in flash.
- Still undecided and marked as such in r5: flash package (F1), USB plug
  (F2), secure element status (F3), flash IO2/IO3 wiring (F7), electrode
  size (the Rev A spec size is drawn as a dashed box over the pad as
  drawn).
- r5 was checked in Chrome with `tests/viz_check.mjs` (five layer toggles,
  11 tooltips, label bounds, empty console). It has not been inspected by
  eye by the agent that drew it; review it in a browser before relying on
  it.
- `revB_r4.html` is the unwrapped copy of the root wrapper, created
  2026-12-24. Its title and heading were renamed in place the same day to
  drop the former project name; its geometry is untouched.
- Any net/pin/R ref change: update KiCad → `PINMAP.md` → the current
  drawing, in the same session (Hard Rules 9, 15).
