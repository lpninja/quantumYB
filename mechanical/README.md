# mechanical/

Enclosure and mechanical work — planned as OpenSCAD (history's intent:
key-strap-friendly case around the 44.0×16.0 mm board). **Not started.**

Local facts:

- Board outline constraints come from `docs/PINMAP.md` + master rules:
  rounded R=0.5 corners except the plug end; touch electrode at the tail
  (x≈43.5) must stay exposed — the case cannot cover it (touch is the
  button).
- Board thickness is contested: spec 1.0 mm, but J1 candidates may force
  1.2–1.6 mm (finding F2). Case interior must follow the final decision.
- ENIG finish is mandatory on the exposed electrode area (fab-checklist).
- No dimension in this folder is authoritative until the KiCad outline is
  frozen — cite `docs/REVISIONS.md` when a decision lands here.