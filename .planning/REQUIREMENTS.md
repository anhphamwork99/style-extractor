# CSS-Builder Requirements

> v1 Full Clone Requirements

---

## v1 Requirements

### Inspector (INS)

- [x] **INS-01**: Hover highlight với overlay + tooltip (element tag, class, dimensions) ✅
- [x] **INS-02**: Click element để xem full CSS properties ✅
- [x] **INS-03**: Properties panel với sections: Layout, Typography, Background, Border, Effects ✅
- [x] **INS-04**: Box model visualization (padding, margin) ✅
- [x] **INS-05**: Copy individual CSS property values ✅
- [x] **INS-06**: CSS Variables detection và display ✅
- [x] **INS-07**: ESC key để exit inspect mode ✅

### Colors (COL)

- [x] **COL-01**: Page-wide color extraction từ all elements ✅
- [x] **COL-02**: Group colors by usage type (typography, background, border) ✅
- [x] **COL-03**: Display color swatches với hex value ✅
- [x] **COL-04**: Click to copy (hex, rgb, hsl formats) ✅
- [x] **COL-05**: Color count và sort by frequency ✅
- [x] **COL-06**: Semantic color grouping ✅

### Typography (TYP)

- [x] **TYP-01**: Extract all fonts used on page
- [x] **TYP-02**: Group by font-family, size, weight combination
- [x] **TYP-03**: Show usage count per style
- [x] **TYP-04**: Sample text preview
- [x] **TYP-05**: Locate typography instances on page

### Assets (AST)

- [x] **AST-01**: Extract all `<img>` elements
- [x] **AST-02**: Extract inline SVGs
- [x] **AST-03**: Extract background images
- [x] **AST-04**: Display thumbnails in grid
- [x] **AST-05**: Click to download individual asset
- [x] **AST-06**: Show dimensions for each asset

### Accessibility (ACC)

- [ ] ~~**ACC-01**: Contrast ratio calculator~~ (skipped)
- [ ] ~~**ACC-02**: WCAG AA/AAA compliance check~~ (skipped)
- [ ] ~~**ACC-03**: Suggest accessible color alternatives~~ (skipped)

### UI/UX (UI)

- [x] **UI-01**: Popup với tabs: Overview, Colors, Typography, Assets
- [x] ~~**UI-02**: Overview stats (color count, font count, asset count)~~ (dropped)
- [x] **UI-03**: Sidebar mode for persistent inspection
- [x] **UI-04**: Dark/Light theme toggle
- [x] **UI-05**: Settings panel (color format preference, units)

### Technical (TECH)

- [x] **TECH-01**: Chrome Manifest V3 setup ✅
- [x] **TECH-02**: Content script injection ✅
- [x] **TECH-03**: Message passing (popup ↔ background ↔ content) ✅
- [x] **TECH-04**: Chrome storage for preferences ✅

---

## v2 (Deferred)

- Payment/subscription integration
- Cloud sync across devices
- Figma plugin integration
- Firefox/Safari support
- Export to design tools

---

## Out of Scope

- Mobile browser support — Desktop Chrome only
- Real-time collaboration — Solo tool
- Code generation — Inspect only, not build

---

## Traceability

| REQ | Phase | Status |
|-----|-------|--------|
| TECH-01, TECH-02, TECH-03, TECH-04 | Phase 1 | ✅ Done |
| INS-01, INS-02, INS-07 | Phase 2 | ✅ Done |
| INS-03, INS-04, INS-05, INS-06 | Phase 3 | ✅ Done |
| COL-01, COL-02, COL-03, COL-04, COL-05, COL-06 | Phase 4 | ✅ Done |
| TYP-01, TYP-02, TYP-03, TYP-04, TYP-05 | Phase 5 | ✅ Complete |
| AST-01, AST-02, AST-03, AST-04, AST-05, AST-06 | Phase 6 | ✅ Complete |
| ACC-01, ACC-02, ACC-03 | Phase 7 | ⏭ Skipped |
| UI-01, UI-02, UI-03, UI-04, UI-05 | Phase 8 | ✅ Done |

---
*Last updated: 2026-02-07*
