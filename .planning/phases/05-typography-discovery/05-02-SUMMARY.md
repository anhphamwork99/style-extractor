---
phase: 05-typography-discovery
plan: 02
subsystem: popup-ui
tags: [typography, ui, font-card, panel, react]
dependencies: [05-01]
key-files:
  - src/popup/components/FontCard.tsx
  - src/popup/components/TypographyPanel.tsx
  - src/popup/Popup.tsx
  - src/popup/popup.css
metrics:
  tasks: 2/2
  ts-errors: 0
  build-modules: 47
  css-lines-added: 205
---

Typography UI components — FontCard for individual style display and TypographyPanel container wired into Popup.tsx typography tab.

## What Was Built

### FontCard Component (`src/popup/components/FontCard.tsx`)
- Displays a single `ExtractedTypography` style
- Sample text preview rendered in the **actual font** via inline styles (fontFamily, fontSize, fontWeight, lineHeight, letterSpacing, color)
- Properties row with click-to-copy buttons for font-size, font-weight, line-height, and color (with color dot)
- "Copied" feedback with 1.5s auto-reset
- Footer with element count and "Locate" button
- Locate sends `LOCATE_TYPOGRAPHY` message to content script, disables during 2.2s highlight duration

### TypographyPanel Component (`src/popup/components/TypographyPanel.tsx`)
- Container following the `ColorPalette` loading/empty/data pattern
- Loads typography data on mount via `sendToContentScript({ action: 'EXTRACT_TYPOGRAPHY' })`
- Summary header showing total style count, font count, and scanned element count
- Groups displayed by font-family with expand/collapse (all auto-expanded on load)
- Each group shows: chevron, font-family name, style count badge, total usage count
- Renders `FontCard` for each style within expanded groups

### Popup Integration
- Added `import { TypographyPanel }` to `Popup.tsx`
- Replaced typography tab placeholder with `<TypographyPanel />`

### CSS Styles (205 lines appended to `popup.css`)
- Typography header, groups, group headers with hover
- Font card with sample, properties row, footer
- Click-to-copy property buttons with hover (blue) and copied (green) states
- Color dot with border for color values
- Locate button with hover and locating states
- Follows existing dark theme: bg `#2d2d44`, accent `#0066ff`, text `#eee`/`#ddd`/`#bbb`, muted `#888`/`#666`

## Deviations

- Added standard `line-clamp: 2` alongside `-webkit-line-clamp: 2` for cross-browser compatibility (CSS lint fix)

## Decisions Made

| Decision | Rationale |
|----------|-----------|
| Auto-expand all groups on load | Immediate visibility — user sees all fonts without extra clicks |
| Sample text uses inline styles | Renders in actual font for true visual preview |
| Locate button disables for 2.2s | Matches 2s highlight duration in extractor + buffer |
| Followed ColorPalette pattern exactly | Consistency in loading/empty/data state handling |
