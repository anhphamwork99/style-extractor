# CSS-Builder

> Chrome Extension để inspect CSS properties từ websites - clone và cải thiện CSS Peeper

## What This Is

CSS-builder là Chrome Extension giúp designers và developers inspect CSS properties từ bất kỳ website nào thông qua point-and-click interface. Clone từ CSS Peeper (500K+ users) với mục tiêu cải thiện UX và code quality.

## Why It Exists

**Problem**: Chrome DevTools quá phức tạp cho việc đơn giản như xem font-size, màu sắc, hay spacing của một element.

**Solution**: Designer-friendly interface để:
- Point & click để xem CSS properties
- Extract color palette từ toàn bộ page
- Discover typography hierarchy
- Download assets (images, SVGs)

## Who It's For

| User | Need | Current Pain |
|------|------|--------------|
| UI/UX Designers | Extract design tokens nhanh | DevTools quá technical |
| Frontend Developers | Quick CSS reference | Full DevTools overkill |
| Design Agencies | Competitive analysis | Manual inspection tốn thời gian |

## Core Value

**"Inspect website styles in seconds"** - Một click để xem mọi CSS property của element.

## Scope

### In Scope (v1)

**Core Features:**
- Element Inspector với hover highlight
- CSS Properties panel (layout, typography, background, border, effects)
- Page-wide Color Palette extraction
- Typography discovery và grouping
- Asset extraction (images, SVGs, background images)

**Premium Features (clone):**
- Contrast Checker (WCAG AA/AAA)
- Semantic Color Grouping
- Locate Typography Instances on page
- Sidebar Mode for persistent inspection
- CSS Variables detection

**Technical:**
- Chrome Extension Manifest V3
- React + TypeScript
- Modern, clean UI

### Out of Scope (v1)

- Payment/subscription system
- Cloud sync
- Design tool integrations (Figma API)
- Other browsers (Firefox, Safari)
- Mobile support

## Tech Stack

| Layer | Technology |
|-------|------------|
| Extension | Chrome Manifest V3 |
| Frontend | React 18 + TypeScript |
| Styling | CSS Modules hoặc TailwindCSS |
| Build | Vite + CRXJS |
| State | Zustand (lightweight) |

## Key Decisions

| Decision | Rationale | Outcome |
|----------|-----------|---------|
| React + TypeScript thay vì Vanilla JS | Maintainability, type safety, scalability | — Decided |
| Clone 100% features trước | Validate full feature set trước khi optimize | — Decided |
| Defer monetization | Build free first, decide business model later | — Decided |
| Vite + CRXJS | Modern build tooling cho Chrome Extensions | — Pending validation |

## Reference

**Source Analysis:**
- `playground/css-peeper-teardown/TEARDOWN.md` - 5-layer product analysis
- `playground/css-peeper-teardown/IMPLEMENTATION-SPEC.md` - Technical implementation blueprint

**Original Product:**
- CSS Peeper: https://csspeeper.com
- Chrome Store: 500K+ users, 4.6★ rating

## Requirements

### Validated

(None yet — ship to validate)

### Active

- [ ] Element Inspector với hover highlight
- [ ] CSS Properties panel (layout, typography, background, border, effects)
- [ ] Page-wide Color Palette extraction
- [ ] Typography discovery và grouping
- [ ] Asset extraction (images, SVGs, backgrounds)
- [ ] Contrast Checker (WCAG)
- [ ] Sidebar Mode
- [ ] CSS Variables detection
- [ ] Clean, modern popup UI

### Out of Scope

- Payment integration — defer until user base established
- Cross-browser — Chrome first, others later
- Cloud features — local-only v1

---
*Last updated: 2026-02-07 after initialization*
