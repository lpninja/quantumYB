# hardware/

KiCad project, datasheet library, and (eventually) Gerbers for the
quantumYB boards. Governed by master Hard Rules 1–4, 11 and
`rules/fab-checklist.mdc` — read the checklist before any layout or BOM
edit here.

| Path | Contents | Tracked |
|------|----------|---------|
| `kicad/` | Schematic + PCB project (not started — open item) | when it exists |
| `datasheets/` | Immutable reference PDFs + `README.md` index (source URL, retrieval date, mirror status) | yes |
| `gerbers/` | Release output per board rev (empty until first fab package) | yes (`.gitkeep`) |

Local facts:

- Datasheets are never annotated in place; notes go in `bom/BOM.md`
  citations (Hard Rule 4). Two bot-blocked HTML files posing as PDFs were
  caught and deleted on 2026-12-24 — always `file`-check downloads
  (Hard Rule 2).
- Findings **F1–F6** (2026-12-24 verification pass) contradict parts of the
  history text: U2 package, J1 plug, U4 status, D1 replaced, missing USB
  27 Ω, swapped USB labels, flash IO2/IO3 wiring (F7, closed: data lines). Tracked in the
  master Open Items table; the
  history stays untouched (Hard Rule 1).
- Board Rev B spec: 44.0×16.0 mm, 2-layer, 1.0 mm FR4, 1 oz, ENIG — but
  finding F2 may force 1.2–1.6 mm for a compatible USB plug.