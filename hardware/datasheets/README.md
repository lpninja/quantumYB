# hardware/datasheets/ — local datasheet library

Downloaded 2026-12-24. Every file was type-checked (`file` → PDF) after
download per master Hard Rule 2. Cite these files (name + section) when
removing `[unverified]` markers in `bom/BOM.md` (Hard Rules 4, 9).

| File | Part | Source | Notes |
|------|------|--------|-------|
| `RP2040_Datasheet_RaspberryPi.pdf` | U1 RP2040 | datasheets.raspberrypi.com/rp2040/rp2040-datasheet.pdf | Official, 615 pages |
| `RP2040_HardwareDesignGuide_RaspberryPi.pdf` | U1 application circuit | datasheets.raspberrypi.com/rp2040/hardware-design-with-rp2040.pdf | Official, 35 pages. §2.4.1: 27 Ω USB series resistors "placed close to the chip" (finding F5); states 16 MB as the largest flash RP2040 supports directly (see master Hard Rule 8) |
| `W25Q256JV_Datasheet_RevR_Winbond.pdf` | U2 flash | atta.szlcsc.com mirror of Winbond "W25Q256JV SPI Rev R 05/04/2026" | Rev R; §9.9 valid part numbers = **no SOIC-8** (finding F1) |
| `AP2112_Datasheet_DiodesInc.pdf` | U3 LDO | diodes.com/assets/Datasheets/AP2112.pdf | Official, covers AP2112K-3.3 |
| `ATECC608B_SummaryDatasheet_DS40002239B.pdf` | U4 secure element | ww1.microchip.com DeviceDoc DS40002239B | **Summary only — full datasheet is NDA-gated.** Config-zone detail: use public CryptoAuthLib config definitions until NDA copy obtained. Product page flags **NRND** (finding F3) |
| `ABM8_Datasheet_Abracon.pdf` | Y1 crystal | abracon.com/Resonators/abm8.pdf | Official rev 2020-07-29; standard CL=18 pF; HQ footer Spicewood TX |
| `WL-SFTW_150505M173300_Datasheet_Wurth.pdf` | **D1 RGB LED (selected)** | farnell.com/datasheets/2621665.pdf mirror (we-online.com answers scripted downloads with HTTP 403) | Rev 001.000 (2017-11-01), 8 pp. Current official rev is 2022-10-25 with the same electrical table; pin order on that rev not re-checked. Three separate LEDs: pins 1/2 blue, 3/4 red, 5/6 green |
| `WL-SFTW_150141M173100_Datasheet_Wurth.pdf` | D1 alternative (not selected): 3528, 4-pin common anode | ickey.cn mirror | Rev PLD 002.011 (2021-12-10), 9 pp — same revision as the current official listing |
| `AAAF5050-MC-K12_Datasheet_Kingbright.pdf` | D1 alternative (rejected): one-wire addressable RGB | kingbrightusa.com/images/catalog/SPEC/AAAF5050-MC-K12.pdf | Official rev V.4B (2023-04-07). VDD 3.5–5.5 V, VIH 3.5 V minimum — not driven directly by 3.3 V logic |
| `TLC59731_Datasheet_TI.pdf` | D1 alternative (not selected): one-wire LED driver | ti.com/lit/ds/symlink/tlc59731.pdf | Official. VCC 3.0–5.5 V, VIH 0.7 × VCC, 600 kbps, SOIC-8 |
| `WS2812B-V5W_Datasheet_V6.1_Worldsemi.pdf` | Former D1 (superseded 2026-12-24) | world-semi.com productfile WS2812B_V5WDatasheet_V6.1_EN.pdf | Kept for the record. No extractable text layer. Superseded by the Würth RGB LED (`bom/BOM.md` § Decisions) |
| `Molex_48037-1000_Drawing_SD-48037-002.pdf` | J1 candidate | datasheet.octopart.com mirror (molex.com blocked direct fetch) | Older drawing rev, no text layer. Rev E on molex.com notes **obsoleted per PCN#509451**; SMT R/A; PCB 1.20–1.60 mm (finding F2) |

## Not retrieved (open)

- **Amphenol UE27AC54100 drawing** — cdn.amphenol-icc.com and cdn.amphenol-cs.com
  returned bot-block HTML; web search rate-limited during the session. Get it
  from a distributor document tab (Newark/DigiKey/Mouser) manually or retry
  later. J1 MPN is undecided anyway (finding F2).
- **ATECC608B full datasheet (DS40002092)** — NDA/trade-secret gated at
  Microchip; request via Microchip sales if config-level verification beyond
  CryptoAuthLib is needed.
- Generic passives — no datasheets until MPNs are chosen (vendor TBD).

## Rules for this folder

1. PDFs are immutable reference copies — never annotate in place; notes go
   in `bom/BOM.md` citations or `docs/`.
2. New datasheet ⇒ add a row here with source URL + retrieval date, and
   type-check the file (a bot-block HTML page saved as `.pdf` is not a
   datasheet — two were caught and deleted this way on 2026-12-24).
3. Prefer manufacturer-hosted copies; distributor mirrors are acceptable
   fallbacks and must be labeled as mirrors (revision may be stale).