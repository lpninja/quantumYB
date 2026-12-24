# BOM — quantumYB Rev B (transcribed + partially verified 2026-12-24)

Source: `history_design.txt.rtf` (canonical, master Hard Rule 1), Rev A BOM §2
and Rev B deltas. Datasheet verification per Hard Rule 4: rows cite the local
PDF in `hardware/datasheets/`. `[unverified]` = not yet checked against a
datasheet section; removing a marker requires the file + section citation.

**Country column = manufacturer HQ country.** Country of origin (fab/assembly
location) can differ per lot — for procurement/customs, read the COO on the
distributor label, not this table. Abracon HQ verified from the downloaded
datasheet footer (Spicewood, TX); the others are the manufacturers' registered
headquarters (well-established public facts, not datasheet-sourced).

## Active components + connector

| Ref | Qty | Part / MPN | Package | Manufacturer | HQ country | Datasheet (local) | Status / notes |
|-----|-----|-----------|---------|--------------|------------|-------------------|----------------|
| U1 | 1 | RP2040 | QFN-56 7×7 mm | Raspberry Pi Ltd | United Kingdom | `RP2040_Datasheet_RaspberryPi.pdf` (615 pp, official) | Verified part exists; footprint/thermal-pad pattern still to check vs datasheet + RP2040 hardware design guide `[unverified footprint]` |
| U2 | 1 | W25Q256JV (order code **TBD — see F1**) | SOIC-16 300mil / WSON-8 8×6 / WFLGA / TFBGA — **no SOIC-8 exists** | Winbond Electronics Corp | Taiwan | `W25Q256JV_Datasheet_RevR_Winbond.pdf` (Rev R, May 2026, §9.8–9.9) | **F1 fab-blocker: history's "SOIC-8, footprint unchanged from W25Q128" is refuted** by Rev R valid-part-number table (§9.9): F=SOIC-16, M=WFLGA-8, E=WSON-8, B/C=TFBGA only. Package decision changes the Rev B layout. QE-fixed `-IQ` suffix recommended; JEDEC EF 40 19; 8,192 sectors (§1) |
| U3 | 1 | AP2112K-3.3TRG1 | SOT-25 | Diodes Incorporated | United States | `AP2112_Datasheet_DiodesInc.pdf` (official) | 600 mA LDO; pinout row `[unverified]` against PDF pin table |
| U4 | 1 | ATECC608B (ordering suffix **I²C variant TBD**) | SOIC-8 | Microchip Technology | United States | `ATECC608B_SummaryDatasheet_DS40002239B.pdf` (official **summary** — full datasheet is NDA-gated) | **F3: Microchip lists ATECC608B "Not Recommended for new designs"** (product page, 2026-12-24) — review successor before ordering. Summary confirms: I²C and SWI interface options, SOIC-8 available, NIST SP800-90 RNG. Config-zone/register detail is in the NDA doc; public CryptoAuthLib config definitions are the working reference `[pin numbering unverified]` |
| Y1 | 1 | ABM8-12.000MHZ (tolerance/stability option per PN builder; ±10 ppm target) | 3225 4-pad, 3.2×2.5×0.8 mm | Abracon LLC | United States (HQ verified from datasheet footer: Spicewood, TX) | `ABM8_Datasheet_Abracon.pdf` (official, rev 07-29-20) | Standard CL = 18 pF, ESR ≤120 Ω @12 MHz (Table 1). **Load caps must be recomputed** for chosen CL + stray — history's 2×15 pF is a starting point, not verified `[load caps unverified]` |
| D1 | 1 | **Würth WL-SFTW 150505M173300** — RGB top LED, waterclear. Replaces the WS2812B (decision 2026-12-24, see § Decisions) | 5050, 6 leads (5.4×5.0×1.5 mm); three separate LEDs: pins 1/2 blue, 3/4 red, 5/6 green; odd pins = cathodes | Würth Elektronik eiSos GmbH & Co. KG | Germany (HQ verified from datasheet footer: Waldenburg) | `WL-SFTW_150505M173300_Datasheet_Wurth.pdf` (Farnell mirror, rev 001.000, 2017) | Plain RGB LED with no built-in controller. Anodes 2/4/6 to +3V3; each cathode through R_LED to a PWM GPIO, active-low (GP25 red, GP18 green, GP19 blue). VF at 20 mA: red 2.0 typ / 2.4 max, green and blue 3.2 / 3.4 V; IF 30 mA max; MSL 3. **Green and blue have almost no headroom on a 3.3 V rail** — brightness will vary unit to unit; bench check `[brightness unverified]`. Pin order checked on the 2017 mirror; confirm against the current official revision (2022-10-25, same electrical table) `[pin order vs current rev unverified]` |
| J1 | 1 | **MPN undecided — history candidates both problematic (F2)** | — | Molex / Amphenol (candidates) | United States / United States | `Molex_48037-1000_Drawing_SD-48037-002.pdf` (Octopart mirror, older rev, no text layer); Amphenol UE27AC54100 drawing **not retrieved** (bot-blocked) | **F2 fab-blocker:** Molex 48037-1000 is **SMT right-angle, not THT**; **obsoleted per PCN#509451** (drawing Rev E note, molex.com); recommended PCB **1.20–1.60 mm** vs our 1.0 mm spec. Need a plug actually suited to a 1.0 mm board (or change board thickness) |

## Passives (no MPN chosen — generic, vendor TBD)

| Ref | Qty | Value | Package | Manufacturer | HQ country | Datasheet | Status |
|-----|-----|-------|---------|--------------|------------|-----------|--------|
| C1–C6 | 6 | 100 nF decoupling | 0402/0603 | TBD (e.g. Murata JP / Samsung KR / Yageo TW) | TBD with vendor | n/a until MPN chosen | Final count per RP2040 hardware design guide at schematic time `[unverified count]` |
| C_IN, C_OUT | 2 | 10 µF (LDO in/out, ≤2 mm from U3) | 0603 | TBD | TBD | n/a | `[unverified]` |
| C8 | 1 | 100 nF at U2 pin VCC | 0603 | TBD | TBD | n/a | Rev A carryover |
| C9 | 1 | 10 µF bulk at U2 VCC (parallel with C8) | 0603/0805 | TBD | TBD | n/a | **Rev B addition** — quad-read bursts during ML-DSA streaming |
| C_ext | 1 | 100 pF C0G, GP27 sample node → GND | 0603 | TBD | TBD | n/a | Touch charge-transfer sample cap |
| C_pad | 1 | 5 pF **DNI** (optional tuning footprint) | 0603 | TBD | TBD | n/a | Not stuffed unless sensitivity tuning needs it |
| C_Y1a/b | 2 | 15 pF C0G crystal loads — **recompute** (see Y1) | 0402/0603 | TBD | TBD | n/a | `[unverified]` vs ABM8 CL=18 pF |
| R1 (R_t) | 1 | 5.1 kΩ, GP26 → electrode series | 0603 | TBD | TBD | n/a | Sense chain |
| R2, R3 | 2 | 4.7 kΩ I²C pull-ups to local 3V3 spur | 0603 | TBD | TBD | n/a | **Rev B addition** |
| R_CS | 1 | 4.7 kΩ QSPI /CS pull-up to 3V3 | 0603 | TBD | TBD | n/a | Rev A netlist |
| R_USB, R_USB2 | 2 | **27 Ω USB series — MISSING from design (F5)** | 0603 | TBD | TBD | `RP2040_Datasheet_RaspberryPi.pdf` §USB_DM/USB_DP | Required on each line per datasheet ("external 27 Ω series resistors are required for USB operation"); Rev A netlist says "direct, no components" — add between J1 and U1 p47/p46 |
| R_LEDR | 1 | 330 Ω series, D1 red cathode (pin 3) → GP25 | 0603 | TBD | TBD | n/a | **Added with the D1 change.** Starting value for about 4 mA `[value unverified]` |
| R_LEDG, R_LEDB | 2 | 100 Ω series, D1 green (pin 5) and blue (pin 1) cathodes → GP18 / GP19 | 0603 | TBD | TBD | n/a | **Added with the D1 change.** Small on purpose: at 3.3 V the LED's own curve sets the current. Starting value `[value unverified]` |
| SW1 | 0–1 | BOOTSEL tactile (C&K PTS645) **or test pads** — undecided | THT | C&K (candidate) | United States | not fetched (decision pending) | Open item; if pads, delete row |
| PCB | 1 | 44.0×16.0 mm, 2L, **1.0 mm** (J1 may force 1.2–1.6), 1 oz, ENIG | — | JLCPCB / Elecrow (fab, not manufacturer) | China (both candidates) | n/a | Thickness decision couples to J1 (F2) |

## Verified findings that change the design (2026-12-24)

- **F1 — U2 package:** no SOIC-8 W25Q256JV order code exists (Winbond Rev R
  §9.9). Pick SOIC-16 300mil (easy hand-solder, bigger), WSON-8 8×6 (compact,
  harder), or reconsider W25Q128JV SOIC-8 for a first spin. Either way the
  "Rev B copper barely moved" claim needs rework in KiCad + art + REVISIONS.
- **F2 — J1:** both history candidates are SMT; Molex one is obsolete and
  wants ≥1.2 mm PCB. Choose a real THT USB-A plug (or move to SMT + thickness
  change) before the outline's leftmost 8 mm is locked.
- **F3 — U4 NRND:** ATECC608B flagged "not recommended for new designs" by
  Microchip. Still available; decide consciously (keep for Rev B learning
  build vs successor part). Summary-only public documentation limits config
  verification — full DS under NDA; CryptoAuthLib source is the public
  config-map reference.
- **F4 — D1 variant (closed):** history said WS2812B-E4; Worldsemi's current
  datasheet is V5/W. Closed on 2026-12-24 by replacing D1 outright (see
  § Decisions).
- **F5 — USB termination missing:** RP2040 datasheet requires a 27 Ω series
  resistor on **each** of D+/D− (two separate statements in the PDF); the
  Rev A netlist wires both "direct, no components". Add R_USB/R_USB2 before
  fab; USB may enumerate but out of spec (reflections/EMI).
- **F6 — USB pin labels swapped in the r4 art:** art showed "D− p47" /
  "D+ p46"; datasheet pin table: p47 = USB_DP, p46 = USB_DM. Art is not
  the netlist — corrected in art r5; the datasheet pin numbers still have
  to be used at schematic entry.
- **F7 — flash IO2/IO3 are data lines (closed 2026-12-24):** the r3 and
  r4 art tied /WP (IO2) and /HOLD (IO3) to 3V3 "to remove two routing
  obligations". That conflicts with the firmware plan, whose quad
  instructions transfer data on IO0–IO3 (Winbond datasheet: Quad Page
  Program, Quad Read). Decision: IO2 goes to QSPI_SD2 and IO3 to
  QSPI_SD3, as `docs/PINMAP.md` and art r6 show; the 3V3 ties are
  superseded.

## Decisions (2026-12-24)

**D1 replacement — user direction: source it outside China.** Chosen: Würth
WL-SFTW 150505M173300, a plain RGB LED driven by three GPIO PWM channels.
It keeps the old 5050 outline, needs no one-wire protocol, and has no
built-in controller IC. The costs are two more GPIOs (GP18, GP19) and a PWM
LED backend in the firmware in place of the WS2812 PIO driver.

Alternatives considered (datasheets on disk, none selected):

- **Kingbright AAAF5050-MC-K12** (Taiwan HQ — general knowledge, not taken
  from the datasheet): the only one-wire addressable RGB LED from a
  non-China-HQ maker found. One-wire, 800 kbps, 24-bit GRB — the
  WS2812-style protocol. Not chosen: its datasheet requires VDD 3.5–5.5 V
  and a logic high of at least 3.5 V, which a 3.3 V GPIO does not meet, so
  it would need the 5 V rail and a level shifter. Whether a WS2812 PIO
  program fits its timing windows is not verified, and the datasheet does
  not identify the internal controller IC.
- **TI TLC59731** (USA): one-wire constant-current driver (VCC 3.0–5.5 V,
  logic high 0.7 × VCC, 600 kbps, SOIC-8) that could drive the same Würth
  LED from 5 V using a single GPIO. Not chosen because it adds an IC and a
  new PIO protocol to a hand-soldered board.

**Origin caveat.** The country column is the manufacturer's headquarters.
Neither datasheet states where the part or its LED dies are made. If "not
from China" has to mean country of manufacture, confirm it with Würth
before ordering — that is not verified here.

These supersede the corresponding history text for planning purposes; the
history file itself is never edited (Hard Rule 1). Tracked in the master
rules' Open Items table and `docs/REVISIONS.md`.