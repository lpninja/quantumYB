# docs/REVISIONS.md — design revision history

Canonical source: `history_design.txt.rtf` (read-only, Hard Rule 1). This
file is the working timeline; it records what changed, what was verified
against datasheets, and what is still open. Newest at the bottom of each
section. Datasheet citations point into `hardware/datasheets/`.

## Board revisions

### Rev A — first capacitive design (history, GLM 5.3 Flash session)

- 44.0 × 16.0 mm, 2-layer, 1.0 mm FR4, ENIG; mechanical-button idea
  rejected in favor of capacitive touch (2-GPIO charge transfer,
  pico-fido-compatible topology).
- BOM: RP2040, **W25Q128JVSIQ** (SOIC-8), AP2112K-3.3, 12 MHz crystal +
  2×15 pF, WS2812B on GP25, USB-A THT plug (MPN undecided).
- Added: R_t 5.1 kΩ (sense series), C_ext 100 pF (sample), C_pad 5 pF DNI.
- Netlist per history §2 (transcribed → `docs/PINMAP.md`).
- Floorplan: USB plug x=0–8, LDO+LED x≈11, RP2040+crystal x≈20, routing +
  12×14 mm touch pad at tail.

### Rev A viz iterations r1–r3

- r1: first art. r2: routing pass. r3: single-layer QSPI simplification —
  underpasses removed, all QSPI runs top layer.

### Rev B — PQ + secure element (viz r4 = `quantum_secureFIDO Rev4.html`)

> Note: the HTML is a Cocoa wrapper with escaped source — it does not
> render; unwrap before viewing (Hard Rule 3). "Rev4" is the 4th art
> iteration of Rev B, not board rev 4.

- Crypto target: **ML-DSA-44 + Ed25519 hybrid** (PQ milestone; COSE ID
  placeholder −48 pending IANA/FIDO check).
- U2 upgraded W25Q128JV → **W25Q256JV** (32 MB), claim: "footprint
  unchanged, copper barely moved".
- U4 **ATECC608B** added (I²C @0xC0) + R2/R3 4.7 kΩ pull-ups + C9 10 µF
  bulk at flash VCC (quad-read bursts).
- Claimed delta: minimal copper change.

### Post-Rev B design corrections (history text, paper-only)

- Flash: explicit 4-byte address opcodes (0x13 RDID / 0x12 RDSFDP / 0x21
  READ / 0xDC RD4BAR); no 0xB7/EAR; 8,192 sectors; alias canary
  0x00FFFF00 / 0x0100FF00 / 0x0000FF00.
- Key custody: ξ 32 B seed lives in 608B slot (index 8 vs 9 — open);
  no expanded sk (2,560 B) in flash; LockConfig/LockData irreversible.
- 608B config map corrected: SlotConfig 0x14, KeyConfig 0x60, ChipMode
  byte 17 = 0x11 (history's first claim 0x30/0xC0 was wrong).
- Bring-up formalized as stages 0–7 (→ `rules/firmware-bringup.mdc`).

### 2026-12-24 — datasheet verification pass (this session)

Verified against downloaded PDFs; findings **F1–F7** (details + citations
in `bom/BOM.md` § Verified findings, `docs/PINMAP.md`):

- **F1**: W25Q256JV has no SOIC-8 order code (Rev R §9.9) → Rev B
  "footprint unchanged" claim refuted; package decision required.
- **F2**: Molex 48037-1000 J1 candidate is SMT (not THT), obsoleted
  (PCN#509451), wants 1.20–1.60 mm PCB vs 1.0 mm spec.
- **F3**: ATECC608B flagged NRND by Microchip; full datasheet NDA-gated.
- **F4**: WS2812B current official datasheet is V5/W; history said -E4.
  Closed the same day by replacing D1 (next entry).
- **F5**: USB D+/D− lack the 27 Ω series resistors the RP2040 datasheet
  requires on each line ("direct, no components" in Rev A netlist is a
  violation, not an simplification).
- **F6**: r4 art labels D−/D+ swapped vs datasheet (art says D− p47,
  D+ p46; datasheet: p47 = USB_DP, p46 = USB_DM). Corrected in art r5;
  the schematic still has to be entered with the datasheet pin numbers.
- **F7**: the r3 and r4 art tie flash IO2 (/WP) and IO3 (/HOLD) to 3V3
  "to remove two routing obligations", but the firmware plan relies on
  quad reads, and Winbond's datasheet transfers quad data on IO0–IO3.
  The first art (r1) wired all four to the RP2040. Closed the same day
  by user decision: IO2 and IO3 are data lines (entry below).
- Verified-correct pins added to PINMAP: USB 46/47, XIN/XOUT 20/21,
  QSPI bank 51–56 (Table 637).

### 2026-12-24 — D1 replaced (user direction: source outside China)

- D1 changes from Worldsemi WS2812B (China) to **Würth Elektronik
  WL-SFTW 150505M173300** (Germany HQ), a plain RGB LED in the same
  5.4×5.0 mm 5050 outline. Datasheet on disk; pin order, forward voltages
  and ratings in `bom/BOM.md` and `docs/PINMAP.md`.
- Drive changes from one data line to three GPIO PWM channels (GP25 red,
  GP18 green, GP19 blue; active-low), each cathode through a series
  resistor, anodes on +3V3. Test point LED_DIN becomes LED_R.
- Firmware consequence: the fork needs a PWM LED backend instead of
  pico-fido's WS2812 one-wire driver.
- Rejected alternatives and the origin caveat (HQ country vs country of
  manufacture) are recorded in `bom/BOM.md` § Decisions.
- Reflected in art r5 (next entry).

### 2026-12-24 — art iteration r5 (drawing regenerated)

- New file `docs/visualizations/revB_r5.html`; r4 stays on disk as the
  previous iteration. Static renders for the README:
  `revB_r5_top.png`, `revB_r5_bottom.png`.
- Carries the corrections above into the drawing: D1 as the Würth RGB LED
  with three PWM lines and series resistors; 27 Ω resistors on both USB
  data lines; D− and D+ pin numbers corrected (46 and 47); test points
  named; the U4 ground stub shortened to clear a new trace.
- Stale claims removed: the flash caption and table no longer say the
  ML-DSA secret is stored in flash, and the page title no longer says
  "quantum-secure".
- The flash is drawn with a dashed outline because its package is
  undecided (F1), and its IO2/IO3 pins are drawn as data lines (F7).
- The Rev A electrode size is shown as a dashed box over the pad as
  drawn, so the drift is visible; the size itself is still open.
- Checked in Chrome with `tests/viz_check.mjs`: all five layer toggles
  hide and restore their layer, all 11 component tooltips highlight on
  hover, 56 labels sit inside the drawing with none overlapping another,
  and the console is empty. The same check was shown to fail on copies
  with a removed layer, a removed tooltip and a label pushed off the
  drawing. The rendered image was not inspected by eye.

### 2026-12-24 — F7 closed (user decision): flash IO2 and IO3 are data lines

- IO2 (/WP) connects to RP2040 QSPI_SD2 and IO3 (/HOLD, or /RESET on
  SOIC-16) to QSPI_SD3, as the firmware plan's quad reads require. The
  3V3 ties in the r3 and r4 art are superseded.
- Recorded in `docs/PINMAP.md` and `bom/BOM.md`; removed from the open
  items of the master rules.
- New drawing `docs/visualizations/revB_r6.html`: identical to r5 except
  that F7 is no longer marked as open (tag and table row removed). Static
  renders `revB_r6_top.png`, `revB_r6_bottom.png` replace r5's in the
  README. Browser-checked with `tests/viz_check.mjs`; not inspected by
  eye.

### Rev C — planned (not started)

- RP2350 migration per history; blocked on Rev B fab + findings F1–F7
  resolution.

## Open items (master rules' Open Items table is the tracker)

ξ slot index · corrected 128 B config image · electrode dimension drift ·
ML-DSA COSE ID · BOOTSEL SW1 vs pads · U2 package (F1) · J1 replacement +
board thickness (F2) · U4 NRND decision (F3) · D1 brightness bench check · USB 27 Ω
(F5, drawn in r5, not yet in a schematic) · datasheet pin numbers at
schematic entry (F6) · electrode size ·
KiCad/gerbers/firmware/case not started.