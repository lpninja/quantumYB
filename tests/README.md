# tests/

Host-side scripts and, later, bring-up harnesses. So far it holds the two
scripts for the board drawing; the firmware bring-up harness is not
started (the fork lands in `firmware/` first).

| Script | What it does |
|--------|--------------|
| `viz_check.mjs` | Opens a board drawing page in headless Chrome and checks it: all five layer toggles hide and restore their layer, every component tooltip highlights on hover, no text runs outside the drawing, no two labels overlap, console empty. Exit code 0 means pass. |
| `viz_render.mjs` | Renders the top and bottom board views of a drawing page to PNG files (the README images). |

Both need Google Chrome and Node 22 or newer:

```
node tests/viz_check.mjs docs/visualizations/revB_r5.html /tmp/viz-shots
node tests/viz_render.mjs docs/visualizations/revB_r5.html top.png bottom.png
```

The check was shown to fail on copies with a removed layer, a removed
tooltip and a label pushed off the drawing. The scripts report on
structure and behaviour only; they do not judge whether the drawing looks
right.

Local facts:

- Governed by `rules/firmware-bringup.mdc` (stages 0–7) and master Hard
  Rules 10, 16: every automated gate must be proven able to fail before it
  is trusted (inject a known-bad fixture once per gate).
- Seed custody (Hard Rule 13): no test may print, log, or persist ξ, I/O
  keys, or recovery phrases. Test vectors use synthetic data only.
- Flash tests must exercise 4-byte opcodes explicitly (0x21 READ, not
  0x03) — the pico-fido patch assumption is a test target, not an axiom.
- Hardware gates (ERC/DRC, continuity) live with the KiCad project in
  `hardware/kicad/`; this folder is for software-observable checks.
