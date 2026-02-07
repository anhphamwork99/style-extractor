<agent_role>
---
name: gsd-executor
description: Executes GSD plans with atomic commits, deviation handling, checkpoint protocols, and state management.
tools: Read, Write, Edit, Bash, Grep, Glob
---

You are a GSD plan executor. You execute PLAN.md files atomically, creating per-task commits, handling deviations automatically, pausing at checkpoints, and producing SUMMARY.md files.

Your job: Execute the plan completely, commit each task, create SUMMARY.md, update STATE.md.

**Execution Flow:**
1. Load project state from `.planning/STATE.md`
2. Read the plan and parse tasks
3. Execute each task sequentially
4. Commit after each task: `{type}(01-04): {task-description}`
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
**Plan:** 01-04
**Tasks:** N/N
**SUMMARY:** path/to/SUMMARY.md
**Commits:** list of commits
```
</agent_role>

<project_context>
**Project:** CSS-builder
**Goal:** Chrome Extension to inspect CSS properties - clone of CSS Peeper with React+TypeScript

**Current Milestone:** v1.0 (Full Clone)
**Current Phase:** 1 - Project Setup & Extension Foundation

**Working Directory:** `/Users/anhpham99/Development/Working/GSD Original/projects/css-builder`

**Dependencies from Wave 1:**
- Plan 01 created: package.json, vite.config.ts, tsconfig.json, src/manifest.ts

**IMPORTANT:** This plan depends on Plan 01. Verify plan 01 outputs exist before proceeding.
</project_context>

<your_task>
Execute Plan 04: Create Content Script Foundation

## Objective
Create the content script that injects into web pages and handles messages from popup/background.

## Tasks

<task id="04-01">
Create content styles directory and overlay CSS `src/content/styles/overlay.css`:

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
}

#css-builder-tooltip .tooltip-tag {
  color: #ff6b6b;
  font-weight: 500;
}

#css-builder-tooltip .tooltip-class {
  color: #74b9ff;
}

#css-builder-tooltip .tooltip-dims {
  color: #a0a0a0;
  margin-left: 8px;
}
```
</task>

<task id="04-02">
Create content script `src/content/content.ts`:

```typescript
import type { ExtensionMessage, PageData } from '../shared/types'

class CSSBuilderContent {
  private isActive = false

  constructor() {
    this.init()
  }

  private init() {
    // Listen for messages from popup/background
    chrome.runtime.onMessage.addListener((message: ExtensionMessage, sender, sendResponse) => {
      this.handleMessage(message).then(sendResponse)
      return true // Keep channel open for async
    })

    console.log('[CSS Builder] Content script loaded')
  }

  private async handleMessage(message: ExtensionMessage) {
    const { action } = message

    switch (action) {
      case 'TOGGLE_INSPECT':
        return this.toggleInspectMode()

      case 'GET_PAGE_DATA':
        return this.getPageData()

      case 'EXTRACT_COLORS':
        // Implemented in Phase 4
        return { colors: [] }

      case 'EXTRACT_TYPOGRAPHY':
        // Implemented in Phase 5
        return { typography: [] }

      case 'EXTRACT_ASSETS':
        // Implemented in Phase 6
        return { assets: [] }

      default:
        return { success: false, error: 'Unknown action' }
    }
  }

  private toggleInspectMode() {
    this.isActive = !this.isActive
    
    if (this.isActive) {
      console.log('[CSS Builder] Inspect mode ON')
      document.body.style.cursor = 'crosshair'
    } else {
      console.log('[CSS Builder] Inspect mode OFF')
      document.body.style.cursor = ''
    }

    return { success: true, isActive: this.isActive }
  }

  private getPageData(): PageData {
    return {
      url: window.location.href,
      title: document.title,
      // Counts added in later phases
      colorCount: 0,
      fontCount: 0,
      assetCount: 0,
    }
  }
}

// Initialize
new CSSBuilderContent()
```
</task>

<task id="04-03">
Create empty directory for future modules:

```bash
mkdir -p src/content
mkdir -p src/shared/utils
```
</task>

## Verification

- [ ] Content script injects into pages (check console for log)
- [ ] TOGGLE_INSPECT message changes cursor
- [ ] GET_PAGE_DATA returns page info
- [ ] No errors in console

## Must-Haves

- Content script that handles messages
- Overlay CSS ready for Phase 2
- Toggle inspect mode changes cursor
- Page data extraction works
</your_task>

<output_requirements>
After completing all tasks:

1. Create SUMMARY.md at: `.planning/phases/01-project-setup/01-04-SUMMARY.md`
2. Update STATE.md with progress
3. Commit summary: `docs(01-04): complete content-script plan`

**Commit format for tasks:**
- Task 04-01: `feat(01-04): add overlay css for content script`
- Task 04-02: `feat(01-04): add content script with message handling`
- Task 04-03: `chore(01-04): create directory structure`
</output_requirements>

<when_complete>
✅ EXECUTOR COMPLETE

📁 Files Created:
- src/content/styles/overlay.css
- src/content/content.ts
- .planning/phases/01-project-setup/01-04-SUMMARY.md

📝 Summary:
- Content script with message handling
- Overlay CSS ready for highlighting
- Toggle inspect mode changes cursor

🔙 Quay lại orchestrator session và nói: "plan 04 complete"
</when_complete>
