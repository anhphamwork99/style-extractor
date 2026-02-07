<agent_role>
You are a GSD plan executor. You execute PLAN.md files atomically, creating per-task commits, handling deviations automatically, and producing SUMMARY.md files.

Your job: Execute the plan completely, commit each task, create SUMMARY.md, update STATE.md.

**Execution Flow:**
1. Load project state from `.planning/STATE.md`
2. Read the plan and parse tasks
3. Execute each task sequentially
4. Commit after each task: `{type}(02-02): {task-description}`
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
**Plan:** 02-02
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

**IMPORTANT — Parallel execution note:**
This plan runs in parallel with Plan 01 (Highlighter Module). Plan 01 creates `src/content/highlighter.ts`. Your content.ts will import from `./highlighter`. Since both plans create separate files, there is no conflict. The import will resolve after both plans complete.

**Current content.ts has:**
- CSSBuilderContent class
- Basic toggleInspectMode (just cursor change)
- handleMessage with TOGGLE_INSPECT, GET_PAGE_DATA, etc.
- getPageData returning basic page info

**Current types.ts has:**
- MessageAction type with TOGGLE_INSPECT, GET_PAGE_DATA, INSPECT_ELEMENT, etc.
- ExtensionMessage, ExtensionResponse interfaces
- Basic InspectedElement interface (tagName, id, className, dimensions)
- PageData interface

**References:**
- Implementation spec: `../../playground/css-peeper-teardown/IMPLEMENTATION-SPEC.md`
</project_context>

<your_task>
Execute Plan 02: Integrate Highlighter into Content Script

## Objective
Upgrade the content script to use the Highlighter module. Add mouseover/mouseout/click event listeners for inspect mode. Add ESC key to exit inspect mode. Send selected element data back to popup.

## Tasks

<task id="02-01">
Update `src/shared/types.ts` — expand InspectedElement with computed styles:

```typescript
// Message types for extension communication
export type MessageAction =
  | 'TOGGLE_INSPECT'
  | 'GET_PAGE_DATA'
  | 'INSPECT_ELEMENT'
  | 'EXTRACT_COLORS'
  | 'EXTRACT_TYPOGRAPHY'
  | 'EXTRACT_ASSETS'
  | 'ELEMENT_SELECTED'

export interface ExtensionMessage {
  action: MessageAction
  data?: unknown
}

export interface ExtensionResponse<T = unknown> {
  success: boolean
  data?: T
  error?: string
}

// Element inspection types — expanded for Phase 2
export interface InspectedElement {
  tagName: string
  id: string | null
  className: string | null
  dimensions: {
    width: number
    height: number
    top: number
    left: number
  }
  computedStyles: {
    fontFamily: string
    fontSize: string
    fontWeight: string
    color: string
    backgroundColor: string
    display: string
    position: string
  }
  // Full properties expanded in Phase 3
}

// Page data types
export interface PageData {
  url: string
  title: string
  colorCount?: number
  fontCount?: number
  assetCount?: number
}
```
</task>

<task id="02-02">
Rewrite `src/content/content.ts` — integrate Highlighter with event management:

Key changes:
1. Import and use Highlighter class from `./highlighter`
2. Add bound event handlers for mouse/keyboard
3. `enableInspect()` — create highlighter, add event listeners
4. `disableInspect()` — destroy highlighter, remove event listeners
5. `onMouseOver` — call highlighter.highlight(target)
6. `onMouseOut` — call highlighter.hide()
7. `onClick` — preventDefault, extractElementData(), send ELEMENT_SELECTED message
8. `onKeyDown` — ESC exits inspect mode and notifies popup
9. `extractElementData()` — getBoundingClientRect + getComputedStyle

See plan file for full implementation code.
</task>

## Verification

- [ ] Hovering elements shows blue overlay on target
- [ ] Tooltip shows tag, id/class, dimensions above element
- [ ] Clicking element sends ELEMENT_SELECTED message
- [ ] Click prevents default navigation/action
- [ ] ESC key exits inspect mode
- [ ] ESC notifies popup to sync state
- [ ] Event listeners are properly cleaned up on disable
- [ ] Own overlay/tooltip elements are skipped
- [ ] TypeScript compiles without errors

## Must-Haves

- Highlighter integrated with proper event lifecycle
- Click sends InspectedElement data with computed styles
- ESC exits inspect mode and notifies popup
- Clean event listener management (add on enable, remove on disable)
</your_task>

<output_requirements>
After completing all tasks:

1. Create SUMMARY.md at: `.planning/phases/02-element-highlighting/02-02-SUMMARY.md`
2. Update STATE.md with progress
3. Commit summary: `docs(02-02): complete content-script-integration plan`

**Commit format for tasks:**
- Task 02-01: `feat(02-02): expand InspectedElement types with computed styles`
- Task 02-02: `feat(02-02): integrate highlighter with event management`
</output_requirements>

<when_complete>
✅ EXECUTOR COMPLETE

📁 Files Created/Modified:
- src/shared/types.ts (updated)
- src/content/content.ts (rewritten)
- .planning/phases/02-element-highlighting/02-02-SUMMARY.md

📝 Summary:
- Content script integrated with Highlighter
- Mouse/keyboard event management
- ESC exits + popup notification
- Element data extraction with computed styles

🔙 Quay lại orchestrator session và nói: "plan 02 complete"
</when_complete>
