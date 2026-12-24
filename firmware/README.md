# firmware/

Firmware for the key — planned as a fork of pico-fido (history's choice,
matching the two-GPIO touch topology and 608B provisioning flow).
**Not started.** Governed by `rules/firmware-bringup.mdc` (stages 0–7) and
master Hard Rules 6, 7, 13, 16.

Local facts:

- Seed custody invariant (Hard Rule 13): ξ (32 B) lives in an ATECC608B
  slot — never in flash, never in a repo file, never in chat output.
  Provisioning scripts belong under an ignored path (see `.gitignore`
  `provisioning/`).
- Flash is W25Q256JV-class: explicit 4-byte opcodes only (0x13/0x12/0x21/
  0xDC; quad 0x6C/0x34/0xEC), no 0xB7/EAR, 8,192 sectors. The fork must
  carry the pico-fido 4-byte-address patch from day one (bring-up runbook).
- QSPI bank pins are dedicated (U1 pins 51–56, `docs/PINMAP.md`), not
  GPIO-muxed — the flash driver config differs from a GPIO-SPI build.
- D1 is a plain RGB LED (Würth 150505M173300), not a WS2812: the fork
  needs a PWM LED backend on GP25/GP18/GP19 (active-low) in place of
  pico-fido's one-wire driver (`docs/PINMAP.md`).
- BUILD/flash gates: no "done" claims without a real build (see
  `agentdirectives.md` §4); prove each test gate can fail (Hard Rule 10).