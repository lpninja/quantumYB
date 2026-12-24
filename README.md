# quantumYB — PQ-secure FIDO2 key on RP2040

PQ-secure FIDO2 security key on RP2040: **ML-DSA-44 + Ed25519 hybrid**,
ATECC608B seed custody, 32 MB QSPI flash, capacitive-touch button,
44.0×16.0 mm 2-layer ENIG board. Current state: **Rev B, paper-design
stage** — no KiCad project, no firmware fork, no Gerbers yet.

## Start here

1. [`docs/REVISIONS.md`](docs/REVISIONS.md) — revision timeline and the
   2026-12-24 datasheet-verification findings (F1–F6).
2. [`bom/BOM.md`](bom/BOM.md) — working BOM with manufacturer-country
   column and `[unverified]` markers.
3. [`docs/PINMAP.md`](docs/PINMAP.md) — pin and net map.

## Canonical inputs (do not modify)

- `history_design.txt.rtf` — the full design history. Read-only. Extract
  before reading: `textutil -convert txt -output /tmp/history.txt
  history_design.txt.rtf`, then grep/chunk the text (Hard Rules 1–2).
- `quantum_secureFIDO Rev4.html` — r4 board art as a Cocoa HTML wrapper;
  it shows escaped source, not the board. The renderable copy is
  [`docs/visualizations/revB_r4.html`](docs/visualizations/revB_r4.html).

## Layout

| Path | Contents |
|------|----------|
| `hardware/` | `kicad/` (empty), `datasheets/` (12 PDFs + index README), `gerbers/` (empty) |
| `firmware/` | Planned pico-fido fork — not started |
| `bom/` | `BOM.md` + findings F1–F6 |
| `docs/` | `PINMAP.md`, `REVISIONS.md`, `visualizations/` |
| `mechanical/` | Planned OpenSCAD case — not started |
| `tests/` | Planned bring-up harness — not started |

## Working agreements

- The agent rule system the documents refer to by "Hard Rule" number is
  kept out of the published repository; only the design record is public.
- No design fact without a citation: datasheet PDF (file + section) or
  history line. Uncertain ⇒ `[unverified]`, never a guess (Hard Rule 4).
- Secrets (ξ seed, keys, recovery phrases) never touch the repo
  (Hard Rule 13; `.gitignore` covers provisioning paths).
- Published on GitHub; commits happen only on explicit request, working
  states committed before destructive edits (Hard Rule 12).