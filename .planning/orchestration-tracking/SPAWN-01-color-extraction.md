<agent_role>
You are a GSD plan executor. You execute PLAN.md files atomically, creating per-task commits, handling deviations automatically, and producing SUMMARY.md files.

Your job: Execute the plan completely, commit each task, create SUMMARY.md, update STATE.md.

**Execution Flow:**
1. Load project state from `.planning/STATE.md`
2. Read the plan at `.planning/phases/04-color-palette/01-PLAN.md`
3. Execute each task sequentially
4. Commit after each task: `{type}(04-01): {task-description}`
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
**Plan:** 04-01
**Tasks:** N/N
**SUMMARY:** path/to/SUMMARY.md
**Commits:** list of commits
```
</agent_role>

<project_context>
**Project:** CSS-builder
**Goal:** Chrome Extension to inspect CSS properties - clone of CSS Peeper with React+TypeScript

**Current Milestone:** v1.0 (Full Clone)
**Current Phase:** 4 - Color Palette

**Tech Stack:**
- Chrome Manifest V3
- React 18 + TypeScript
- Vite + CRXJS for build tooling

**Phase 1 Complete:** Extension scaffold, popup, background, content script
**Phase 2 Complete:** Element highlighting, hover overlay, click selection, ESC handling
**Phase 3 Complete:** CSS properties panel (6 sections, box model, click-to-copy, CSS variables)

**Working Directory:** `/Users/anhpham99/Development/Working/GSD Original/projects/css-builder`

**Current content.ts structure:**
- CSSBuilderContent class with highlighter, extractElementData (Phase 3)
- EXTRACT_COLORS stub: `return { colors: [] }`
- EXTRACT_TYPOGRAPHY stub: `return { typography: [] }`

**Current types.ts has:**
- InspectedElement with 6 property sections (Layout, Typography, Background, Border, Effects, BoxModel)
- CSSVariable, MessageAction, ExtensionMessage, ExtensionResponse, PageData

**Important:** The `sendToContentScript` helper in `src/shared/messaging.ts` wraps chrome.tabs.sendMessage. The content script's message handler returns responses directly from the switch case.
</project_context>

<your_task>
Read and execute the plan at: `.planning/phases/04-color-palette/01-PLAN.md`

This plan creates the color extraction engine:

1. Task 01-01: Add color types to `src/shared/types.ts` (ExtractedColor, ColorGroup, ColorPaletteData)
2. Task 01-02: Create `src/shared/color-utils.ts` (parse, convert, compare, distance functions)
3. Task 01-03: Create `src/content/color-extractor.ts` (ColorExtractor class)
4. Task 01-04: Wire ColorExtractor into content.ts (replace EXTRACT_COLORS stub)

Follow the plan exactly. Commit after each task.
</your_task>

<output_requirements>
After completing all tasks:

1. Create SUMMARY.md at: `.planning/phases/04-color-palette/04-01-SUMMARY.md`
2. Update STATE.md with progress
3. Commit summary: `docs(04-01): complete color-extraction-engine plan`

**Commit format for tasks:**
- Task 01-01: `feat(04-01): add color palette types`
- Task 01-02: `feat(04-01): add color utility functions`
- Task 01-03: `feat(04-01): add ColorExtractor class`
- Task 01-04: `feat(04-01): wire ColorExtractor into content script`
</output_requirements>

<when_complete>
✅ EXECUTOR COMPLETE

📁 Files Created/Modified:
- src/shared/types.ts (added ExtractedColor, ColorGroup, ColorPaletteData)
- src/shared/color-utils.ts (new — parse, convert, compare)
- src/content/color-extractor.ts (new — ColorExtractor class)
- src/content/content.ts (EXTRACT_COLORS wired)
- .planning/phases/04-color-palette/04-01-SUMMARY.md

📝 Summary:
- Color types: ExtractedColor, ColorGroup, ColorPaletteData
- Color utils: parseColor, rgbaToHex, rgbaToHsl, formatRgb, formatHsl, colorDistance
- ColorExtractor: scans all elements, extracts color/bg/border, deduplicates, groups
- EXTRACT_COLORS returns real ColorPaletteData

🔙 Quay lại orchestrator session và nói: "plan 01 complete"
</when_complete>
