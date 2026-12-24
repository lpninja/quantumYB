# docs/PINMAP.md — quantumYB Rev B pin map

Transcribed 2026-12-24 from `history_design.txt.rtf` Rev A netlist (§2) +
Rev B deltas + r4 art plus the 2026-12-24 decisions, then cross-checked
against
`hardware/datasheets/RP2040_Datasheet_RaspberryPi.pdf` (pin-function table
and Table 637 "QSPI pins"). QFN pin numbers below are **verified against
that datasheet**; GPIO assignments are the design's own choices. KiCad
schematic entry is the authority once it exists; this file must be updated
in the same session as any net rename (Hard Rule 9).

## USB (J1 → U1)

| Signal | J1 leg | U1 function | QFN-56 pin | Path |
|--------|--------|-------------|-----------|------|
| USB_DP | D+ | USB_DP | **47** | direct per Rev A netlist — **violates datasheet: 27 Ω series R required on each line (finding F5)** |
| USB_DM | D− | USB_DM | **46** | same as above |
| VBUS | VBUS | — | — | → U3 IN (pin 1), 10 µF within 2 mm |

- **F6 — r4 art labels are swapped**: the viz shows "D− p47" and "D+ p46";
  the datasheet pin table says p47 = USB_DP (D+) and p46 = USB_DM (D−).
  Art is a picture, not a netlist — resolve at schematic entry; fix the art
  on next regen (Hard Rule 15).
- Datasheet cites: pin-function table ("USB Data +ve → USB_DP 47",
  "USB Data −ve → USB_DM 46"); §"USB_DM and USB_DP" ("A 27 Ω series
  termination resistor is required on each pin"); analog-pin section
  ("external 27 Ω series resistors are required for USB operation").
  Also `RP2040_HardwareDesignGuide_RaspberryPi.pdf` §2.4.1: "these I/Os do
  require 27 Ω series termination resistors (R3 and R4 in Figure 9), placed
  close to the chip".

## Crystal (Y1 → U1)

| Signal | QFN-56 pin | Notes |
|--------|-----------|-------|
| XIN | **20** | Y1 12 MHz; load caps 2×15 pF → GND — **recompute for chosen CL** (ABM8 standard CL = 18 pF, `ABM8_Datasheet_Abracon.pdf` Table 1) |
| XOUT | **21** | 12 MHz crystal also required by the USB bootloader (datasheet §XIN/XOUT) |

## QSPI flash (U1 ↔ U2) — dedicated bank, not GPIOs

QFN pin numbers and reset states are from Table 637 (QSPI pins):

| Function | QFN-56 pin | Reset state | Connects to |
|----------|-----------|-------------|-------------|
| QSPI_CSn | **56** | Pull-up | → U2 /CS + 4.7 kΩ pull-up to +3V3 (R_CS) |
| QSPI_SCLK | **52** | Pull-down | → U2 CLK |
| QSPI_SD0 | **53** | not listed | → U2 IO0 (DI in single-bit mode) |
| QSPI_SD1 | **55** | not listed | → U2 IO1 (DO in single-bit mode) |
| QSPI_SD2 | **54** | not listed | → U2 IO2 (/WP) |
| QSPI_SD3 | **51** | not listed | → U2 IO3 (/HOLD; on the SOIC-16 package this pin is "/HOLD or /RESET") |

The pad-to-flash-pin pairing follows the SSI bit order (SD0 is data bit 0)
and Winbond's IO0–IO3 names. Neither datasheet on disk draws the pairing, so
it is `[pairing unverified]` until checked against a reference schematic.

U2 order code/package is open (finding F1 — no SOIC-8 exists); the IO names
above are package-independent.

## D1 — RGB LED (Würth 150505M173300; replaces the WS2812B)

Pin order from the datasheet page 1 schematic, rev 001.000 (on-disk Farnell
mirror). The current official revision is dated 2022-10-25 — re-check the
pin order against it before the footprint is locked.

| D1 pin | Colour | Polarity | Connects to |
|--------|--------|----------|-------------|
| 1 | Blue | Cathode | → R_LEDB 100 Ω → GP19 |
| 2 | Blue | Anode | +3V3 |
| 3 | Red | Cathode | → R_LEDR 330 Ω → GP25 |
| 4 | Red | Anode | +3V3 |
| 5 | Green | Cathode | → R_LEDG 100 Ω → GP18 |
| 6 | Green | Anode | +3V3 |

- Drive: PWM, active-low (LED on when the GPIO is low). A GPIO high equals
  the anode rail, so an off channel sees 0 V across it — no residual glow.
- Green and blue forward voltage is 3.2 V typical at 20 mA against a 3.3 V
  rail: current is set by the LED, not the resistor, and brightness will
  vary between units. Bench check at bring-up. Red (the tamper colour) has
  normal headroom.
- PWM channels per RP2040 datasheet Table 536: GP25 = 4B, GP18 = 1A,
  GP19 = 1B. Green and blue share slice 1; red uses slice 4.

## GPIO assignments (design choices)

| GPIO | Net | Function | Rev |
|------|-----|----------|-----|
| GP16 | I2C0_SCL | → U4 pin 6 (SCL) + R3 4.7 kΩ pull-up | Rev B |
| GP17 | I2C0_SDA | → U4 pin 5 (SDA) + R2 4.7 kΩ pull-up | Rev B |
| GP25 | LED_R | D1 red cathode (pin 3) via R_LEDR; PWM 4B, QFN-56 pin 37, active-low | Rev A LED pin, rewired 2026-12-24 |
| GP18 | LED_G | D1 green cathode (pin 5) via R_LEDG; PWM 1A, QFN-56 pin 29, active-low | 2026-12-24 |
| GP19 | LED_B | D1 blue cathode (pin 1) via R_LEDB; PWM 1B, QFN-56 pin 30, active-low | 2026-12-24 |
| GP26 | SENSE | drive → R_t 5.1 kΩ → TOUCH_PAD electrode | Rev A |
| GP27 | SAMPLE | sample node, C_ext 100 pF → GND at pad junction | Rev A |

U4 pin numbers (1=GND, 5=SDA, 6=SCL, 8=VCC) come from the r4 art and are
**[unverified]** — the ATECC608B full pinout is NDA-gated; confirm the
ordering suffix's pin numbering before layout (fab-checklist §1).

## Undecided / not in netlist yet

| Item | Status |
|------|--------|
| D1 green/blue brightness on the 3.3 V rail | 3.2 V typical forward voltage leaves about 0.1 V headroom — confirm at bring-up. Fallback: anodes to VBUS with low-side MOSFETs (a 3.3 V GPIO high cannot switch off a 5 V-referenced LED) |
| Flash IO2 and IO3 wiring (**F7**) | The r3 and r4 drawings tie /WP (IO2) and /HOLD (IO3) to 3V3, but the firmware plan's quad reads need them as data lines. This map and art r5 connect them to QSPI_SD2/SD3; the decision is still open. |
| 27 Ω USB series resistors ×2 | **missing from Rev A/B design (F5)** — add R_USB, R_USB2 27 Ω 0603 between J1 and U1 p46/p47 |
| BOOTSEL (SW1 tactile vs test pads) | undecided — pads preferred for Rev B tail space; QFN pin/pad plan TBD at schematic |
| SWD (SWCLK/SWDIO) test points | not in Rev A netlist — add TP pair before fab (firmware-bringup §0 needs recovery access) |
| RUN pin | not in Rev A netlist — RC/pull-up scheme TBD at schematic |

## Update protocol

1. Any net/pin change: edit KiCad first, then this file, then the r4 art on
   next regen — same session (Hard Rules 9, 15).
2. New QFN pin claims require a datasheet citation (file + table/section);
   GPIO choices require a history or decision citation.
3. `[unverified]` markers stay until cleared per fab-checklist §1.