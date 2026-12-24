# quantumYB — PQ-secure FIDO2 key on RP2040

PQ-secure FIDO2 security key on RP2040: **ML-DSA-44 + Ed25519 hybrid**,
ATECC608B seed custody, 32 MB QSPI flash, capacitive-touch button,
44.0×16.0 mm 2-layer ENIG board. Current state: **Rev B, paper-design
stage** — no KiCad project, no firmware fork, no Gerbers yet.

Ed25519 is the default algorithm. ML-DSA-44 is offered to relying parties
that ask for it; most websites accept only classical algorithms today.

![Top view of the Rev B board, drawing iteration r6](docs/visualizations/revB_r6_top.png)

![Bottom view of the Rev B board, drawing iteration r6](docs/visualizations/revB_r6_bottom.png)

Board drawing, iteration r6: a schematic view with component bodies not to
scale. The [interactive page](docs/visualizations/revB_r6.html) has layer
toggles and a tooltip for every part, and lists the items that are still
undecided.

## Start here

1. [`docs/REVISIONS.md`](docs/REVISIONS.md) — revision timeline and the
   2026-12-24 datasheet-verification findings (F1–F7).
2. [`bom/BOM.md`](bom/BOM.md) — working BOM with manufacturer-country
   column and `[unverified]` markers.
3. [`docs/PINMAP.md`](docs/PINMAP.md) — pin and net map.

## Original records (do not modify)

- `history_design.txt.rtf` — the full design history. Read-only. Extract
  before reading: `textutil -convert txt -output /tmp/history.txt
  history_design.txt.rtf`, then grep/chunk the text (Hard Rules 1–2).
- `quantum_secureFIDO Rev4.html` — the r4 board art as a Cocoa HTML
  wrapper; it shows escaped source, not the board. Its unwrapped copy is
  [`docs/visualizations/revB_r4.html`](docs/visualizations/revB_r4.html).

The earlier history text and the r4 drawing are records of what was
decided at the time; where they disagree with the findings above, the
findings win.

## Layout

| Path | Contents |
|------|----------|
| `hardware/` | `kicad/` (empty), `datasheets/` (12 PDFs + index README), `gerbers/` (empty) |
| `firmware/` | Planned pico-fido fork — not started |
| `bom/` | `BOM.md` + findings F1–F7 |
| `docs/` | `PINMAP.md`, `REVISIONS.md`, `visualizations/` (board drawings r4 to r6) |
| `mechanical/` | Planned OpenSCAD case — not started |
| `tests/` | Scripts that check the board drawing and render its images |

## Working agreements

- The agent rule system the documents refer to by "Hard Rule" number is
  kept out of the published repository; only the design record is public.
- No design fact without a citation: datasheet PDF (file + section) or
  history line. Uncertain ⇒ `[unverified]`, never a guess (Hard Rule 4).
- Secrets (ξ seed, keys, recovery phrases) never touch the repo
  (Hard Rule 13; `.gitignore` covers provisioning paths).
- Published on GitHub; commits happen only on explicit request, working
  states committed before destructive edits (Hard Rule 12).

## License

Copyright © 2026 lpninja (luke@sunpulse.net) + contributors

This program is free software: you can redistribute it and/or modify it under the terms of the GNU Affero General Public License as published by the Free Software Foundation, either version 3 of the License, or (at your option) any later version.

This program is distributed in the hope that it will be useful, but WITHOUT ANY WARRANTY; without even the implied warranty of MERCHANTABILITY or FITNESS FOR A PARTICULAR PURPOSE. See the GNU Affero General Public License for more details.

You should have received a copy of the GNU Affero General Public License along with this program. If not, see https://www.gnu.org/licenses/.

By contributing to this project, you agree to release your contributions under the same license.

The full license text is in [LICENSE](LICENSE). The datasheet PDFs in `hardware/datasheets/` are not covered by it: they remain the property of their manufacturers and are included for reference only.

## Citation

If you use this project, please cite it as:

```bibtex
@misc{quantumyb,
  author = {lpninja},
  title = {quantumYB: A post-quantum FIDO2 security key on RP2040},
  year = {2026},
  publisher = {GitHub},
  journal = {GitHub repository},
  howpublished = {\url{https://github.com/lpninja/quantumYB}}
}
```
