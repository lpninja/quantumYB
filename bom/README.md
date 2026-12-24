# bom/

Bill of materials for the quantumYB boards. `BOM.md` is the single
working BOM (Rev B), transcribed from the history and partially verified
against `hardware/datasheets/` on 2026-12-24.

Local facts:

- Every row carries `[unverified]` until a datasheet PDF + section citation
  clears it (Hard Rules 4, 9; gate: `rules/fab-checklist.mdc` §1).
- **Country column = manufacturer HQ country**, not country of origin.
  Procurement/customs needs need the COO from the distributor label.
- Findings **F1–F6** live in `BOM.md` § Verified findings and in the master
  rules' Open Items table — they refute parts of the history text
  (W25Q256JV package, J1 plug, ATECC608B status, D1 replaced, missing USB
  27 Ω, swapped USB labels, flash IO2/IO3 wiring, since closed as data lines). Resolve before any fab release (Hard Rule 11).
- Quantities are per-board estimates from the Rev A netlist; final counts
  come from the KiCad BOM export once the project exists.