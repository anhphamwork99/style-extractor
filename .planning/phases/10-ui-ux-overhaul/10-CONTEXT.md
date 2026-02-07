# Phase 10: UI/UX Overhaul — Context

> Decisions gathered through discussion. Downstream agents (researcher, planner, executor) use this as source of truth.

---

## A. Extension Lifecycle & Tab Behavior

### Decisions

1. **Auto-scan on open**: Khi extension mở (side panel / popup), tự động scan colors, typography, assets cho tab hiện tại. Inspect mode KHÔNG tự bật — user phải click thủ công.

2. **Tab switch behavior**: Side panel vẫn mở nhưng hiển thị trạng thái pause ("Switch to this tab to inspect"). Không đóng panel, không follow-tab.

3. **Cleanup on close**: Khi đóng extension → tắt inspect mode (remove highlight overlay) + clear mọi cached data (colors, typography, assets). Không cần remove content script.

4. **No inspect restore**: Khi quay lại tab cũ, inspect mode KHÔNG auto-restore. User phải bật lại thủ công.

### Constraints

- Extract style chỉ active cho tab hiện tại
- Content script vẫn injected, chỉ mode bị deactivated
- Side panel phải có clear visual state cho "paused" vs "active"

---

## B. Linear Visual Direction

### Decisions

1. **Redesign scope**: Skin only — thay đổi colors, fonts, spacing. Giữ nguyên layout structure (header → tabs → content panels).

2. **Typography**: Dùng **Inter** (Google Fonts) — Linear's font. Load via `@import` hoặc bundle.

3. **Tab navigation**: Giữ horizontal tabs, restyle theo Linear aesthetic (subtle active indicator, muted inactive text, no strong borders).

4. **UI color palette**: Follow Linear exactly — gray scale làm primary, purple/blue accent cho interactive elements. Neutral, professional, muted.

### Linear Design Tokens (Reference)

```
Dark theme:
- Background: ~#1a1a1a (subtle, not pure black)
- Surface: ~#222222
- Border: ~#2e2e2e (very subtle)
- Text primary: ~#e5e5e5
- Text secondary: ~#8a8a8a
- Accent: ~#5e6ad2 (Linear purple)

Light theme:
- Background: ~#fafafa
- Surface: ~#ffffff
- Border: ~#e5e5e5
- Text primary: ~#1a1a1a
- Text secondary: ~#6b6b6b
- Accent: ~#5e6ad2
```

### Constraints

- Không thay đổi information architecture
- Không thêm/bớt panels, tabs
- Font Inter phải fallback gracefully nếu không load được

---

## C. Icon Usage & Density

### Decisions

1. **Icon weight**: **Regular** (1.5px stroke) — balanced cho kích thước extension.

2. **Tab labels**: Giữ text-only tabs. Không thêm icon vào tabs. Icons chỉ replace ở các vị trí khác.

3. **Inspect button icon**: Agent tự chọn icon phù hợp nhất từ Phosphor library (Crosshair, Cursor, MagnifyingGlass, etc.)

4. **Additional icons**: Thêm icons ở những chỗ hợp lý để tăng clarity:
   - Copy button bên cạnh property values
   - Download icon cho asset cards
   - Expand/collapse icons cho collapsible sections
   - Theme/settings icons
   - Any other place that benefits from visual clarity

### Icon Replacement Map (Existing)

| Vị trí | Hiện tại | Thay bằng |
|--------|----------|-----------|
| Inspect button | 🔍 | Agent chọn |
| Theme toggle | ☀️/🌙 | `Sun`/`Moon` |
| Settings tab | ⚙️ | Text "Settings" (text-only tabs) |
| View grouped | ☰ | `ListBullets` hoặc tương đương |
| View all | ▦ | `GridFour` hoặc tương đương |
| Expand | ▾ | `CaretDown` |
| Collapse | ▸ | `CaretRight` |

### Constraints

- Dùng Phosphor React package (`@phosphor-icons/react`)
- Regular weight nhất quán toàn bộ
- Icon size phải consistent (16px hoặc 20px — agent chọn phù hợp layout)

---

## D. Theme System Behavior

### Decisions

1. **Default theme**: Follow `prefers-color-scheme` của OS/device. Nếu user chưa override → luôn dùng system preference (chỉ check lúc mở extension).

2. **Manual override**: Persist vào `chrome.storage.local`. Có nút **"Reset to system default"** trong Settings panel.

3. **Toggle location**: Chuyển theme toggle **vào Settings panel** (bỏ khỏi header). Header cleaner. Settings panel có: System Default / Light / Dark selector + Reset button.

4. **OS realtime sync**: **Không reactive**. Chỉ check `prefers-color-scheme` lúc mở extension. Nếu OS đổi theme trong khi extension đang mở → không tự đổi.

5. **Contrast level**: Linear-style subtle contrast:
   - Dark: `~#1a1a1a` background
   - Light: `~#fafafa` background
   - Avoid pure black/white

### Constraints

- `chrome.storage.local` cho theme preference (not sync)
- 3 states: `system` (default) | `light` | `dark`
- `useTheme` hook cần refactor để support 3-state
- Header bỏ ThemeToggle component

---

## Deferred Ideas

_(None captured during discussion)_

---

## Summary

| Area | Key Decision |
|------|-------------|
| Lifecycle | Auto-scan on open, pause on tab switch, manual inspect |
| Visual | Linear skin (Inter, grays, purple accent), layout unchanged |
| Icons | Phosphor Regular, text tabs unchanged, add icons where helpful |
| Theme | System default, 3-state (system/light/dark), toggle in Settings |

---
*Created: 2026-02-07*
