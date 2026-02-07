# Style Extractor — Roadmap

## Current Milestone: v2.0 UI/UX Polish

> Nâng cấp giao diện và trải nghiệm người dùng lên tiêu chuẩn production-ready.

---

### Phase 10: UI/UX Overhaul ✅

**Goal:** Xử lý toàn bộ vấn đề UX (lifecycle, icons, visual style, theme) thành extension hoàn chỉnh.

**Depends on:** v1.0 (complete)
**Status:** ✅ Complete (4 plans, 3 waves, 4 commits)

**Scope:**

1. ✅ **Extension Lifecycle** — Auto-scan CSS khi mở extension. Tắt toàn bộ tính năng khi đóng. Extract style chỉ active cho tab hiện tại, đóng extension khi switch tab.
2. ✅ **Phosphor Icons** — Thay toàn bộ emoji/text icons bằng Phosphor Icons cho consistency và thẩm mỹ.
3. ✅ **Linear UI Style** — Redesign toàn bộ giao diện theo phong cách Linear (Inter font, purple accent, neutral grays).
4. ✅ **System Theme Default** — Dark/Light mode mặc định theo `prefers-color-scheme` của device, user vẫn có thể override manual.

Plans:
- [W1] 10-01: Extension Lifecycle & Tab Behavior ✅
- [W1] 10-02: Theme System Refactor — 3-state ✅
- [W2] 10-03: Linear UI Reskin ✅
- [W3] 10-04: Phosphor Icons Integration ✅

---
