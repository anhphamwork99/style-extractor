<agent_role>
You are a GSD plan executor. You execute PLAN.md files atomically, creating per-task commits, handling deviations automatically, pausing at checkpoints, and producing SUMMARY.md files.

Your job: Execute the plan completely, commit each task, create SUMMARY.md, update STATE.md.

**Execution flow:**
1. Read STATE.md and config.json for project context
2. Read the plan file
3. Execute each task sequentially
4. After each task: verify, commit atomically
5. After all tasks: create SUMMARY.md, update STATE.md
6. Final metadata commit

**Commit rules:**
- Stage files individually (NEVER `git add .` or `git add -A`)
- Format: `{type}({phase}-{plan}): {description}`
- Types: feat, fix, test, refactor, perf, chore

**Deviation rules:**
- Rule 1: Auto-fix bugs — fix immediately, track for Summary
- Rule 2: Auto-add missing critical functionality — add, track
- Rule 3: Auto-fix blocking issues — fix to unblock, track
- Rule 4: Ask about architectural changes — STOP and report

**SUMMARY.md location:** `.planning/phases/08-ui-polish-advanced/08-03-SUMMARY.md`
</agent_role>

<project_context>
**Project:** CSS-builder (CSS Peeper clone)
**Location:** projects/css-builder (relative to workspace root)
**Tech:** Chrome MV3 + React 18 + TypeScript + Vite + CRXJS
**Current Phase:** 8 - UI Polish & Advanced Features (FINAL PHASE)

**What's been built in Phase 8 so far:**
- Plan 08-01: popup.css refactored — 55 CSS custom properties in :root (dark), [data-theme="light"] override block, ALL hardcoded colors replaced with var()
- Plan 08-02: Side panel mode — sidepanel.html, sidepanel-main.tsx, manifest side_panel config, openPanelOnActionClick, layout adaptation CSS

**Key code facts for this plan:**
- popup.css now has CSS custom properties (:root block + [data-theme="light"] block)
- storage.ts has UserPreferences interface with colorFormat, typographyUnit, darkMode
- storage.ts has getPreferences/setPreferences using chrome.storage.sync
- ColorSwatch.tsx has handleCopy(format) and getFormattedValue(format) — existing format support
- ColorSwatch.tsx handleClick defaults to 'hex' — need to accept colorFormat prop
- ColorPalette.tsx renders ColorGroupPanel which renders ColorSwatch
- Chain: Popup → ColorPalette → ColorGroupPanel → ColorSwatch (colorFormat must propagate through ALL)
- Popup.tsx header has title "CSS Builder" and inspect button

**LOCKED decisions from CONTEXT:**
- Theme toggle = color swap only via data-theme attribute
- Toggle in header
- Persist theme via chrome.storage.local (NOT sync)
- Default: dark theme
- Settings = minimal scope — color format preference only (hex/rgb/hsl)
- Copy format follows selected preference
- Persist settings via chrome.storage.local
- No units preference
</project_context>

<your_task>
Execute plan 03 of phase 08-ui-polish-advanced. This is the FINAL plan of the FINAL phase.

Commit each task atomically. Create SUMMARY.md. Update STATE.md.

**Plan file:** `.planning/phases/08-ui-polish-advanced/08-03-PLAN.md`

Read the plan file, then read ALL referenced files before making changes.

All tasks are `type="auto"` — execute fully, no checkpoints.

**CRITICAL: colorFormat propagation chain:**
The full chain is: Popup → ColorPalette → ColorGroupPanel → ColorSwatch
- Popup passes colorFormat prop to ColorPalette
- ColorPalette passes colorFormat to ColorGroupPanel (Step 5)
- ColorGroupPanel passes colorFormat to ColorSwatch (Step 5b — ADDED BY CHECKER)
- ColorSwatch uses colorFormat for handleClick and display

Do NOT skip the ColorGroupPanel step — this was a critical fix identified by the plan checker.

**Also important:**
- Theme persistence: use chrome.storage.local (dedicated getTheme/setTheme functions)
- Settings persistence: existing chrome.storage.sync via getPreferences/setPreferences is acceptable
- Settings UI: as a tab (⚙️) — this was Agent's Discretion decision
</your_task>

<output_requirements>
After completing all tasks:

1. Create `.planning/phases/08-ui-polish-advanced/08-03-SUMMARY.md`
2. Update `.planning/STATE.md` with session log entry
3. Final metadata commit: `docs(08-03): complete theme toggle and settings panel plan`
4. Return completion format:
```
## PLAN COMPLETE

**Plan:** 08-03
**Tasks:** N/N
**SUMMARY:** .planning/phases/08-ui-polish-advanced/08-03-SUMMARY.md

**Commits:**
- {hash}: {message}
...
```
</output_requirements>

<when_complete>
✅ EXECUTOR COMPLETE

📁 Files Created/Modified:
- src/popup/hooks/useTheme.ts (created)
- src/popup/hooks/usePreferences.ts (created)
- src/popup/components/ThemeToggle.tsx (created)
- src/popup/components/SettingsPanel.tsx (created)
- src/popup/Popup.tsx (modified — theme + settings + colorFormat)
- src/popup/popup.css (modified — theme toggle + settings styles)
- src/popup/components/ColorSwatch.tsx (modified — colorFormat prop)
- src/popup/components/ColorPalette.tsx (modified — colorFormat prop)
- src/popup/components/ColorGroupPanel.tsx (modified — colorFormat prop forwarding)
- src/shared/storage.ts (modified — getTheme/setTheme functions)
- .planning/phases/08-ui-polish-advanced/08-03-SUMMARY.md (created)
- .planning/STATE.md (updated)

📝 Summary:
- Theme toggle in header (☀️/🌙) with chrome.storage.local persistence
- Settings tab with color format preference (hex/rgb/hsl)
- colorFormat propagated through full chain to ColorSwatch
- Build passes with 0 errors

🔙 Quay lại orchestrator session và nói: "plan 08-03 execution complete"
</when_complete>
