# Phase 8 Context: UI Polish & Advanced Features

> Created: 2026-02-07 via `/gsd:discuss-phase 8`

---

## Decisions (LOCKED — planner must honor these)

### Overview Stats — DROPPED
- UI-02 (overview stats) is **skipped** — no stats panel needed
- Overview tab keeps current behavior: show PropertiesPanel when element selected
- No color/font/asset count summary

### Side Panel — Default Mode
- **Two options available**: popup AND side panel
- **Side panel is the default** — clicking extension icon opens side panel
- Follow Chrome Side Panel API conventions (width managed by Chrome)
- When not inspecting: show "Start inspecting" prompt
- Tabs (Colors, Typography, Assets) remain accessible even without active inspection
- Side panel reuses the same React app as popup (shared codebase)

### Theme Toggle — Color Swap Only
- **Light theme = swap CSS color values only** — no layout or structural changes
- Use CSS custom properties (variables) for all theme-able colors
- Toggle button in header area
- Persist preference via chrome.storage.local
- Default: dark theme (current)

### Settings — Minimal Scope
- Color format preference: hex (default), rgb, hsl
- Copy format follows selected preference across all panels
- Settings accessible from header (gear icon or similar)
- Persist via chrome.storage.local
- No units preference (keep px only for v1.0)

---

## Agent's Discretion (planner decides implementation)

- How to structure CSS variables (naming convention, grouping)
- Side panel registration approach (manifest.json vs runtime)
- Settings UI layout (inline dropdown, modal, or panel)
- Transition/animation between themes
- Where to place theme toggle (header, settings, both)

---

## Deferred Ideas (NOT in this phase)

- Overview stats dashboard (UI-02 dropped from v1.0)
- Accessibility tools (Phase 7 skipped entirely)
- Units preference (rem/em conversion)
- Export/import settings
- Custom color format templates
