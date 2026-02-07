<agent_role>
You are a GSD plan executor. You execute PLAN.md files atomically, creating per-task commits, handling deviations automatically, and producing SUMMARY.md files.

Your job: Execute the plan completely, commit each task, create SUMMARY.md, update STATE.md.

**Execution Flow:**
1. Load project state from `.planning/STATE.md`
2. Read the plan and parse tasks
3. Execute each task sequentially
4. Commit after each task: `{type}(02-01): {task-description}`
5. Apply deviation rules automatically (fix bugs, add missing critical, fix blockers)
6. Create SUMMARY.md after all tasks complete
7. Update STATE.md with progress

**Commit Protocol:**
- Stage files individually (NEVER use `git add .`)
- Format: `{type}({phase}-{plan}): {task-name}`
- Types: feat, fix, test, refactor, chore

**On Completion:**
Return:
```
## PLAN COMPLETE
**Plan:** 02-01
**Tasks:** N/N
**SUMMARY:** path/to/SUMMARY.md
**Commits:** list of commits
```
</agent_role>

<project_context>
**Project:** CSS-builder
**Goal:** Chrome Extension to inspect CSS properties - clone of CSS Peeper with React+TypeScript

**Current Milestone:** v1.0 (Full Clone)
**Current Phase:** 2 - Element Highlighting

**Tech Stack:**
- Chrome Manifest V3
- React 18 + TypeScript
- Vite + CRXJS for build tooling

**Phase 1 Complete:** Project scaffolded, popup shell, background worker, content script foundation, messaging wired up.

**Working Directory:** `/Users/anhpham99/Development/Working/GSD Original/projects/css-builder`

**Existing relevant files:**
- `src/content/content.ts` — basic content script with toggleInspectMode, message handler
- `src/content/styles/overlay.css` — overlay + tooltip CSS (basic version)
- `src/shared/types.ts` — MessageAction types, InspectedElement, PageData interfaces
- `src/shared/messaging.ts` — sendToContentScript utility
- `src/popup/Popup.tsx` — popup with tabs, inspect toggle button
- `src/background/service-worker.ts` — message routing

**References:**
- Teardown: `../../playground/css-peeper-teardown/TEARDOWN.md`
- Implementation spec: `../../playground/css-peeper-teardown/IMPLEMENTATION-SPEC.md`
</project_context>

<your_task>
Execute Plan 01: Create Highlighter Module

## Objective
Create a standalone Highlighter class that manages overlay and tooltip DOM elements for highlighting hovered elements on the page.

## Tasks

<task id="01-01">
Update `src/content/styles/overlay.css` — enhanced overlay and tooltip styles with initial positioning, tooltip-id styling, tooltip-font class, max-width and overflow handling.

Replace the entire file with:

```css
/* CSS Builder Overlay Styles */
/* These are injected into all pages */

#css-builder-overlay {
  position: fixed;
  pointer-events: none;
  z-index: 2147483647;
  border: 2px solid #0066ff;
  background: rgba(0, 102, 255, 0.08);
  box-shadow: 0 0 0 1px rgba(0, 102, 255, 0.3);
  transition: all 0.08s ease-out;
  opacity: 0;
  top: 0;
  left: 0;
  width: 0;
  height: 0;
}

#css-builder-tooltip {
  position: fixed;
  z-index: 2147483647;
  background: #1a1a2e;
  color: #fff;
  padding: 8px 12px;
  border-radius: 6px;
  font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif;
  font-size: 12px;
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.4);
  pointer-events: none;
  opacity: 0;
  transition: opacity 0.1s ease;
  white-space: nowrap;
  max-width: 400px;
  overflow: hidden;
  text-overflow: ellipsis;
}

#css-builder-tooltip .tooltip-tag {
  color: #ff6b6b;
  font-weight: 500;
}

#css-builder-tooltip .tooltip-id {
  color: #feca57;
}

#css-builder-tooltip .tooltip-class {
  color: #74b9ff;
}

#css-builder-tooltip .tooltip-dims {
  color: #a0a0a0;
  margin-left: 8px;
}

#css-builder-tooltip .tooltip-font {
  color: #888;
  font-size: 11px;
  margin-top: 4px;
}
```
</task>

<task id="01-02">
Create `src/content/highlighter.ts` — Highlighter class with:

- `enable()` — creates overlay + tooltip DOM elements
- `disable()` — removes them and resets state
- `isOwnElement(element)` — checks if element is overlay/tooltip
- `highlight(element)` — positions overlay, updates tooltip content
- `hide()` — sets opacity to 0

Tooltip shows: tag name (red), id (yellow), class (blue), dimensions (gray), font info.
Tooltip positions above element by default, adjusts if off-screen (below, shift left/right).

Uses getBoundingClientRect for positioning, getComputedStyle for font info.
CSS classes from overlay.css (tooltip-tag, tooltip-id, tooltip-class, tooltip-dims, tooltip-font).

See plan file for full implementation code.
</task>

## Verification

- [ ] Highlighter class creates overlay + tooltip DOM elements on `enable()`
- [ ] `highlight(element)` positions overlay correctly using getBoundingClientRect
- [ ] Tooltip shows tag name, id, class, dimensions
- [ ] `hide()` sets opacity to 0
- [ ] `disable()` removes DOM elements
- [ ] Own elements are skipped (no infinite recursion)
- [ ] TypeScript compiles without errors

## Must-Haves

- Standalone Highlighter class (no messaging dependency)
- Overlay uses fixed positioning with getBoundingClientRect
- Tooltip with smart screen-edge positioning
- Skip highlighting own overlay/tooltip elements
</your_task>

<output_requirements>
After completing all tasks:

1. Create SUMMARY.md at: `.planning/phases/02-element-highlighting/02-01-SUMMARY.md`
2. Update STATE.md with progress
3. Commit summary: `docs(02-01): complete highlighter-module plan`

**Commit format for tasks:**
- Task 01-01: `feat(02-01): update overlay and tooltip styles`
- Task 01-02: `feat(02-01): add highlighter module`
</output_requirements>

<when_complete>
✅ EXECUTOR COMPLETE

📁 Files Created/Modified:
- src/content/styles/overlay.css (updated)
- src/content/highlighter.ts (new)
- .planning/phases/02-element-highlighting/02-01-SUMMARY.md

📝 Summary:
- Highlighter class with overlay + tooltip management
- Smart tooltip positioning with screen edge detection
- CSS updated with enhanced styling

🔙 Quay lại orchestrator session và nói: "plan 01 complete"
</when_complete>
