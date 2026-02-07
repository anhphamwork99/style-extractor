---
phase: 05-typography-discovery
plan: 01
subsystem: content-script
tags: [typography, extraction, content-script, types]
dependencies: [04-01]
key-files:
  - src/shared/types.ts
  - src/content/typography-extractor.ts
  - src/content/content.ts
metrics:
  tasks: 3/3
  ts-errors: 0
  build-modules: 45
  deviations: 0
---

# Plan 05-01 Summary: Typography Extraction Engine

> Built page-wide typography extraction engine with font discovery, deduplication, grouping, and element locating.

---

## What Was Built

### Task 1: Typography Types + LOCATE_TYPOGRAPHY Action
- Added `LOCATE_TYPOGRAPHY` to `MessageAction` type union (after `EXTRACT_TYPOGRAPHY`)
- Created 4 new interfaces under "Typography Discovery Types (Phase 5)" section:
  - `ExtractedTypography` — per-style data with family, size, weight, color, sample, count, key
  - `FontGroup` — styles grouped by font-family with total count
  - `TypographyData` — full extraction result with styles, groups, totalElements
  - `LocateTypographyRequest` — key-based locate request
- Existing `TypographyProperties` (Phase 3) and `EXTRACT_TYPOGRAPHY` action left untouched

### Task 2: TypographyExtractor Class
- Created `src/content/typography-extractor.ts` with `TypographyExtractor` class
- `extract()` — scans all text elements, deduplicates by family+size+weight key, sorts by frequency, groups by font-family
- `locateByKey()` — finds matching elements by key, scrolls to first, highlights all with 2s temporary outline
- Private helpers: `cleanFontFamily()`, `computedColorToHex()`, `groupByFamily()`, `highlightElements()`
- Reuses `parseColor` and `rgbaToHex` from existing `color-utils.ts`
- Text elements selector from teardown: `h1,h2,h3,h4,h5,h6,p,span,a,li,td,th,label,button,input`

### Task 3: Content Script Wiring
- Added `TypographyExtractor` import and field to `CSSBuilderContent` class
- Added `LocateTypographyRequest` to types import
- Replaced `EXTRACT_TYPOGRAPHY` stub (`{ typography: [] }`) with real extraction (`this.typographyExtractor.extract()`)
- Added `LOCATE_TYPOGRAPHY` case handler calling `locateByKey()`

---

## Deviations

None. All 3 tasks executed exactly as planned.

---

## Decisions Made

| Decision | Rationale |
|----------|-----------|
| Reuse `parseColor`/`rgbaToHex` from color-utils | No duplicate color conversion logic — single source of truth |
| Dedup key = `fontFamily\|fontSize\|fontWeight` | Matches CSS Peeper teardown specification |
| Highlight duration = 2000ms | Enough to notice without being disruptive |
| Clean font-family = first family, quotes stripped | Consistency with teardown; user-friendly display |
| Sort by count descending (primary) | Most-used fonts appear first — matches user expectation |

---

*Completed: 2026-02-07*
