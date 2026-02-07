<agent_role>
You are a GSD plan executor. You execute PLAN.md files atomically, creating per-task commits, handling deviations automatically, and producing SUMMARY.md files.

Your job: Execute the plan completely, commit each task, create SUMMARY.md, update STATE.md.

**Execution Flow:**
1. Load project state from `.planning/STATE.md`
2. Read the plan and parse tasks
3. Execute each task sequentially
4. Commit after each task: `{type}(02-03): {task-description}`
5. Apply deviation rules automatically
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
**Plan:** 02-03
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

**Phase 2 Wave 1 Complete:**
- Plan 01 created `src/content/highlighter.ts` — Highlighter class with overlay/tooltip
- Plan 02 rewrote `src/content/content.ts` — integrated Highlighter with events, ESC handling
- Plan 02 updated `src/shared/types.ts` — InspectedElement now has computedStyles

**Working Directory:** `/Users/anhpham99/Development/Working/GSD Original/projects/css-builder`

**Current background service-worker.ts has:**
- Forwards TOGGLE_INSPECT and GET_PAGE_DATA from popup to content script
- Handles ELEMENT_SELECTED (just logs)

**Current Popup.tsx has:**
- Tab navigation (overview, colors, typography, assets)
- Inspect toggle button
- Overview panel with stats and page info
- No element data display yet

**References:**
- Implementation spec: `../../playground/css-peeper-teardown/IMPLEMENTATION-SPEC.md`
</project_context>

<your_task>
Execute Plan 03: Wire Popup to Receive Selected Element Data

## Objective
Update popup to listen for ELEMENT_SELECTED messages from content script (relayed via background). Show selected element info in popup. Sync inspect mode state when ESC is pressed on page.

## Tasks

<task id="03-01">
Update `src/background/service-worker.ts` — handle TOGGLE_INSPECT from content script (ESC) separately from popup origin:

Key changes:
1. Add `sender` parameter to detect message origin
2. If TOGGLE_INSPECT comes from content script (has `sender.tab`), it's an ESC notification — just acknowledge
3. If TOGGLE_INSPECT comes from popup (no `sender.tab`), forward to content script as before
4. ELEMENT_SELECTED from content script — acknowledge (popup listens via onMessage)

See plan file for full updated code.
</task>

<task id="03-02">
Update `src/popup/Popup.tsx` — add element selection listener and element info display:

Key changes:
1. Add `selectedElement` state (InspectedElement | null)
2. Add useEffect with chrome.runtime.onMessage listener for:
   - ELEMENT_SELECTED → set selectedElement
   - TOGGLE_INSPECT with source: 'esc' → set inspectMode to false
3. In overview panel, show `.selected-element` card when element is selected:
   - Header: tag name (red), id (yellow), class (blue), dimensions
   - Styles grid: font, color, background, display, position
4. Clear selectedElement when inspect mode is disabled
5. Hide placeholder when element is selected

See plan file for full updated Popup.tsx code.
</task>

<task id="03-03">
Add element info styles to `src/popup/popup.css` — APPEND these styles:

```css
/* Selected element card */
.selected-element {
  background: #2d2d44;
  border-radius: 8px;
  padding: 12px;
  margin-bottom: 16px;
  animation: fadeIn 0.2s ease;
}

.selected-element-header {
  display: flex;
  align-items: center;
  gap: 6px;
  margin-bottom: 10px;
  flex-wrap: wrap;
}

.element-tag {
  color: #ff6b6b;
  font-weight: 600;
  font-size: 13px;
}

.element-id {
  color: #feca57;
  font-size: 12px;
}

.element-class {
  color: #74b9ff;
  font-size: 12px;
}

.element-dims {
  color: #a0a0a0;
  font-size: 11px;
  margin-left: auto;
}

.selected-element-styles {
  display: flex;
  flex-direction: column;
  gap: 6px;
}

.style-row {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 4px 0;
  border-bottom: 1px solid rgba(255, 255, 255, 0.05);
}

.style-row:last-child {
  border-bottom: none;
}

.style-label {
  color: #888;
  font-size: 11px;
  text-transform: uppercase;
  letter-spacing: 0.5px;
}

.style-value {
  color: #ddd;
  font-size: 12px;
  font-family: 'SF Mono', 'Fira Code', monospace;
  max-width: 200px;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}
```
</task>

<task id="03-04">
Test full flow:

1. Run `npm run build` — verify 0 TypeScript errors
2. Check that all files compile correctly together:
   - content.ts imports from highlighter.ts ✓
   - types.ts has expanded InspectedElement ✓
   - Popup.tsx handles ELEMENT_SELECTED messages ✓
   - service-worker.ts handles message origin detection ✓
3. Document test results in SUMMARY.md
</task>

## Verification

- [ ] Popup inspect button toggles correctly
- [ ] Background correctly differentiates popup vs content script messages
- [ ] Popup listens for ELEMENT_SELECTED and TOGGLE_INSPECT messages
- [ ] Element info card shown in popup when element is selected
- [ ] ESC on page syncs popup button state
- [ ] Selected element shows: tag, class/id, dimensions, font, color, background
- [ ] Build succeeds with 0 TS errors

## Must-Haves

- Full popup ↔ content script communication for element selection
- Selected element data displayed in popup overview
- ESC key syncs inspect state to popup
- Clean, dark-themed element info card
</your_task>

<output_requirements>
After completing all tasks:

1. Create SUMMARY.md at: `.planning/phases/02-element-highlighting/02-03-SUMMARY.md`
2. Update STATE.md with progress
3. Commit summary: `docs(02-03): complete wire-popup plan`

**Commit format for tasks:**
- Task 03-01: `feat(02-03): update service worker for message origin detection`
- Task 03-02: `feat(02-03): add element selection listener and display`
- Task 03-03: `feat(02-03): add selected element card styles`
- Task 03-04: `chore(02-03): verify full build and integration`
</output_requirements>

<when_complete>
✅ EXECUTOR COMPLETE

📁 Files Created/Modified:
- src/background/service-worker.ts (updated)
- src/popup/Popup.tsx (updated)
- src/popup/popup.css (appended)
- .planning/phases/02-element-highlighting/02-03-SUMMARY.md

📝 Summary:
- Popup receives and displays selected element data
- ESC key syncs inspect state to popup
- Background service worker handles message routing by origin
- Full build verified

🔙 Quay lại orchestrator session và nói: "plan 03 complete"
</when_complete>
