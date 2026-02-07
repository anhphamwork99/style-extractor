# Style Extractor

> Chrome Extension để inspect CSS properties từ websites — designer-friendly alternative to DevTools

## What This Is

Style Extractor là Chrome Extension giúp designers và developers inspect CSS properties từ bất kỳ website nào thông qua point-and-click interface. Inspired by CSS Peeper (500K+ users), built from scratch với React 18 + TypeScript.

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

**"Inspect website styles in seconds"** — Một click để xem mọi CSS property của element.

## Current State

**v1.0 shipped** — 2026-02-07

- 32 source files, 4,295 LOC TypeScript/CSS
- Chrome MV3 + React 18 + Vite + CRXJS
- Side panel (default) + popup mode
- Dark/Light theme with 55 CSS custom properties

## Requirements

### Validated

- ✓ Element Inspector with hover highlight — v1.0
- ✓ CSS Properties panel (layout, typography, background, border, effects) — v1.0
- ✓ Page-wide Color Palette extraction with semantic grouping — v1.0
- ✓ Typography discovery with locate-on-page — v1.0
- ✓ Asset extraction (images, SVGs, backgrounds) — v1.0
- ✓ Side Panel mode — v1.0
- ✓ Dark/Light theme toggle — v1.0
- ✓ CSS Variables detection — v1.0
- ✓ Settings panel (color format preference) — v1.0

### Active

- [ ] Contrast Checker (WCAG AA/AAA)
- [ ] Accessible color alternatives
- [ ] Export to design tools (Figma)
- [ ] Cross-browser support (Firefox, Safari)

### Out of Scope

- Payment/subscription — build free first
- Cloud sync — local-only
- Mobile browser support — Desktop Chrome only
- Real-time collaboration — Solo tool

## Tech Stack

| Layer | Technology |
|-------|------------|
| Extension | Chrome Manifest V3 |
| Frontend | React 18 + TypeScript |
| Build | Vite + CRXJS |
| Styling | CSS Custom Properties |
| Storage | Chrome Storage API |

## Key Decisions

| Decision | Rationale | Outcome |
|----------|-----------|---------|
| React + TypeScript | Maintainability, type safety | ✓ Good |
| Vite + CRXJS | Modern build tooling, HMR | ✓ Good |
| Clone 100% features first | Validate full feature set | ✓ Good |
| CSS Custom Properties for theme | 55 vars, simple theme swap | ✓ Good |
| Side panel as default | Persistent inspection UX | ✓ Good |
| Drop UI-02 overview stats | Hardcoded 0s, no value | ✓ Good |
| Skip Phase 7 (Accessibility) | Not core to v1 | — Deferred |

## Reference

**Source Analysis:**
- `playground/css-peeper-teardown/TEARDOWN.md` — 5-layer product analysis
- `playground/css-peeper-teardown/IMPLEMENTATION-SPEC.md` — Technical blueprint

**GitHub:** https://github.com/anhphamwork99/style-extractor

**Original:** CSS Peeper — https://csspeeper.com (500K+ users, 4.6★)

---
*Last updated: 2026-02-07 after v1.0 milestone*
