# CSS-Builder Roadmap

> Milestone v1.0 — Full Clone

---

## Milestone: v1.0 (Full Clone)

**Goal**: Clone 100% CSS Peeper features với React + TypeScript

**Requirements Coverage**: 30/30 (100%)

---

## Phase 1: Project Setup & Extension Foundation

**Goal**: Working Chrome extension skeleton với build tooling

**Requirements**: TECH-01, TECH-02, TECH-03, TECH-04

**Status**: ✅ Complete (2026-02-07)

**Success Criteria**:
- [x] Extension loads in Chrome (chrome://extensions)
- [x] Popup opens when clicking extension icon
- [x] Content script injects into pages
- [x] Message passing works between popup ↔ background ↔ content
- [x] Chrome storage read/write works

**Approach**: Vite + CRXJS + React + TypeScript boilerplate

---

## Phase 2: Element Highlighting

**Goal**: Hover over elements to see highlight overlay

**Requirements**: INS-01, INS-02, INS-07

**Status**: ✅ Complete (2026-02-07)

**Success Criteria**:
- [x] Toggle inspect mode from popup
- [x] Hovering shows blue overlay on element
- [x] Tooltip shows: tag name, class, dimensions
- [x] Clicking element sends data to popup
- [x] ESC exits inspect mode
- [x] Cursor changes to crosshair in inspect mode

**Approach**: Content script với fixed overlay div, getBoundingClientRect()

---

## Phase 3: CSS Properties Panel

**Goal**: Full properties panel khi element selected

**Requirements**: INS-03, INS-04, INS-05, INS-06

**Success Criteria**:
- [x] Properties panel shows in popup after element click
- [x] Layout section: width, height, display, position
- [x] Box model: padding, margin (visual diagram)
- [x] Typography section: font, size, weight, color
- [x] Background section: color, image, gradient
- [x] Border section: radius, width, color
- [x] Effects section: shadow, opacity, transform
- [x] Click any value to copy
- [x] CSS Variables detected và shown

**Approach**: getComputedStyle() extraction, organized React components

---

## Phase 4: Color Palette

**Goal**: Extract và display all colors from page

**Requirements**: COL-01, COL-02, COL-03, COL-04, COL-05, COL-06

**Success Criteria**:
- [x] Colors tab shows all unique colors
- [x] Colors grouped: Typography, Background, Border
- [x] Color swatches with hex display
- [x] Click swatch → copy hex
- [x] Long press/right click → choose format (rgb, hsl)
- [x] Sorted by frequency (most used first)
- [x] Semantic grouping (similar colors together)

**Approach**: Scan all elements, extract color properties, deduplicate

---

## Phase 5: Typography Discovery

**Goal**: Extract và display all typography styles

**Requirements**: TYP-01, TYP-02, TYP-03, TYP-04, TYP-05

**Status**: ✅ Complete (2026-02-07)

**Success Criteria**:
- [x] Typography tab lists all font styles
- [x] Grouped by font-family
- [x] Shows: font, size, weight, line-height
- [x] Usage count per style
- [x] Sample text preview
- [x] Click to locate instances on page (scroll + highlight)

**Approach**: Query text elements, extract font properties, group by unique combinations

---

## Phase 6: Asset Extraction

**Goal**: Extract và download page assets

**Requirements**: AST-01, AST-02, AST-03, AST-04, AST-05, AST-06

**Status**: ✅ Complete (2026-02-07)

**Success Criteria**:
- [x] Assets tab shows grid of thumbnails
- [x] Images from `<img>` elements
- [x] Inline SVGs extracted
- [x] Background images detected
- [x] Click thumbnail → download
- [x] Dimensions shown for each
- [x] Filter by type (image, svg, background)

**Approach**: Query selectors, extract src/content, blob download

---

## Phase 7: Accessibility Tools

**Goal**: Contrast checker và WCAG compliance

**Requirements**: ACC-01, ACC-02, ACC-03

**Status**: ⏭ Skipped (dropped from v1.0 scope)

**Success Criteria**:
- [ ] ~Pick two colors → show contrast ratio~ (skipped)
- [ ] ~Display AA/AAA pass/fail badges~ (skipped)
- [ ] ~Suggest accessible alternatives if fails~ (skipped)
- [ ] ~Integrate with element inspector~ (skipped)

**Approach**: WCAG luminance formula, color suggestions via hue shift

---

## Phase 8: UI Polish & Advanced Features

**Goal**: Complete UI và advanced features

**Requirements**: UI-01, UI-02, UI-03, UI-04, UI-05

**Status**: ✅ Complete (2026-02-07)

**Success Criteria**:
- [x] Tab navigation smooth và styled
- [x] ~~Overview shows stats at a glance~~ (dropped)
- [x] Side panel mode (default) + popup option
- [x] Dark/Light theme with toggle (color swap only)
- [x] Settings: color format preference (hex/rgb/hsl), saved to storage

**Approach**: CSS variables for theming, Chrome Side Panel API, chrome.storage settings

---

## Phase 9: Tech Debt Cleanup

**Goal**: Close 6 minor tech debt items from v1.0 milestone audit

**Gap Closure**: From `.planning/v1.0-MILESTONE-AUDIT.md`

**Status**: ✅ Complete (2026-02-07)

**Success Criteria**:
- [x] `getPageData()` cleaned — stats fields removed, keeps title/url
- [x] Unused `computedStyles` field removed from InspectedElement
- [x] `UserPreferences.darkMode` removed (use dedicated getTheme/setTheme)
- [x] `BoxModelDiagram.formatPx` no-op replace fixed
- [x] Overview stats grid removed (UI-02 dropped)
- [x] `typographyUnit` field cleaned up from UserPreferences
- [x] Build passes with 0 errors

**Approach**: Single cleanup plan, all items in one pass

---

## Summary

| Phase | Description | Requirements | Est. Plans |
|-------|-------------|--------------|------------|
| 1 | Project Setup | TECH-01..04 | 5 |
| 2 | Element Highlighting | INS-01, 02, 07 | 3 |
| 3 | CSS Properties Panel | INS-03..06 | 3 |
| 4 | Color Palette | COL-01..06 | 2 |
| 5 | Typography Discovery | TYP-01..05 | 2 |
| 6 | Asset Extraction | AST-01..06 | 2 |
| 7 | Accessibility Tools | ACC-01..03 | ⏭ Skipped |
| 8 | UI Polish & Advanced | UI-01..05 | 3 |
| 9 | Tech Debt Cleanup | Gap closure | 1 |

**Total**: 9 phases (1 skipped), 21 plans executed + 1 pending

---

## Reference

- Teardown: `playground/css-peeper-teardown/TEARDOWN.md`
- Implementation Spec: `playground/css-peeper-teardown/IMPLEMENTATION-SPEC.md`

---
*Last updated: 2026-02-07*
