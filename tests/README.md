# tests/

Test assets for firmware and hardware bring-up. **Not started** — the fork
lands in `firmware/` first; this folder holds host-side harnesses,
probe scripts, and gate definitions.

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