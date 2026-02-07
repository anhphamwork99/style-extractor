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
4. Commit after each task: `{type}(01-05): {task-description}`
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
**Plan:** 01-05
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

**Dependencies from Wave 1 & 2:**
- Plan 01: package.json, vite.config.ts, tsconfig.json, src/manifest.ts
- Plan 02: src/popup/ (Popup.tsx, main.tsx, popup.css, index.html)
- Plan 03: src/shared/ (types.ts, messaging.ts), src/background/service-worker.ts
- Plan 04: src/content/ (content.ts, styles/overlay.css)

**CRITICAL:** This is the final integration plan. All previous plans MUST be complete.
Verify all dependencies exist before proceeding.
</project_context>

<your_task>
Execute Plan 05: Wire Up Communication & Test Extension

## Objective
Connect popup to content script via background, add storage utilities, and verify full extension works.

## Tasks

<task id="05-01">
Create storage utility `src/shared/storage.ts`:

```typescript
export interface UserPreferences {
  colorFormat: 'hex' | 'rgb' | 'hsl'
  typographyUnit: 'px' | 'rem' | 'em'
  darkMode: boolean
}

const DEFAULT_PREFERENCES: UserPreferences = {
  colorFormat: 'hex',
  typographyUnit: 'px',
  darkMode: true,
}

export async function getPreferences(): Promise<UserPreferences> {
  const result = await chrome.storage.sync.get('preferences')
  return { ...DEFAULT_PREFERENCES, ...result.preferences }
}

export async function setPreferences(prefs: Partial<UserPreferences>): Promise<void> {
  const current = await getPreferences()
  await chrome.storage.sync.set({ 
    preferences: { ...current, ...prefs } 
  })
}

export async function getInspectState(): Promise<boolean> {
  const result = await chrome.storage.local.get('inspectActive')
  return result.inspectActive ?? false
}

export async function setInspectState(active: boolean): Promise<void> {
  await chrome.storage.local.set({ inspectActive: active })
}
```
</task>

<task id="05-02">
Update `src/popup/Popup.tsx` to use messaging (REPLACE entire file):

```tsx
import React, { useState, useEffect } from 'react'
import { sendToContentScript } from '../shared/messaging'
import type { PageData } from '../shared/types'

type TabType = 'overview' | 'colors' | 'typography' | 'assets'

export function Popup() {
  const [activeTab, setActiveTab] = useState<TabType>('overview')
  const [inspectMode, setInspectMode] = useState(false)
  const [pageData, setPageData] = useState<PageData | null>(null)
  const [error, setError] = useState<string | null>(null)

  const tabs: { id: TabType; label: string }[] = [
    { id: 'overview', label: 'Overview' },
    { id: 'colors', label: 'Colors' },
    { id: 'typography', label: 'Typography' },
    { id: 'assets', label: 'Assets' },
  ]

  // Load page data on mount
  useEffect(() => {
    loadPageData()
  }, [])

  const loadPageData = async () => {
    const response = await sendToContentScript<PageData>({ 
      action: 'GET_PAGE_DATA' 
    })
    
    if (response.success && response.data) {
      setPageData(response.data)
      setError(null)
    } else {
      setError(response.error || 'Failed to load page data')
    }
  }

  const handleInspectToggle = async () => {
    const response = await sendToContentScript<{ isActive: boolean }>({ 
      action: 'TOGGLE_INSPECT' 
    })
    
    if (response.success && response.data) {
      setInspectMode(response.data.isActive)
    }
  }

  return (
    <div className="app">
      <header className="header">
        <div className="header-title">
          <span className="logo">CSS Builder</span>
        </div>
        <div className="header-actions">
          <button 
            className={`btn-icon ${inspectMode ? 'active' : ''}`}
            onClick={handleInspectToggle}
            title="Toggle Inspect Mode"
          >
            🔍
          </button>
        </div>
      </header>

      <nav className="tabs">
        {tabs.map(tab => (
          <button
            key={tab.id}
            className={`tab ${activeTab === tab.id ? 'active' : ''}`}
            onClick={() => setActiveTab(tab.id)}
          >
            {tab.label}
          </button>
        ))}
      </nav>

      <main className="content">
        {error && (
          <div className="error-banner">
            {error}
            <button onClick={loadPageData}>Retry</button>
          </div>
        )}

        {activeTab === 'overview' && (
          <div className="panel">
            <div className="overview-stats">
              <div className="stat">
                <span className="stat-value">{pageData?.colorCount ?? '—'}</span>
                <span className="stat-label">Colors</span>
              </div>
              <div className="stat">
                <span className="stat-value">{pageData?.fontCount ?? '—'}</span>
                <span className="stat-label">Fonts</span>
              </div>
              <div className="stat">
                <span className="stat-value">{pageData?.assetCount ?? '—'}</span>
                <span className="stat-label">Assets</span>
              </div>
            </div>
            
            {pageData && (
              <div className="page-info">
                <p className="page-title">{pageData.title}</p>
                <p className="page-url">{pageData.url}</p>
              </div>
            )}
            
            <p className="placeholder">
              {inspectMode 
                ? 'Hover over elements on the page' 
                : 'Click 🔍 to start inspecting'}
            </p>
          </div>
        )}

        {activeTab === 'colors' && (
          <div className="panel">
            <p className="placeholder">Colors will appear here</p>
          </div>
        )}

        {activeTab === 'typography' && (
          <div className="panel">
            <p className="placeholder">Typography will appear here</p>
          </div>
        )}

        {activeTab === 'assets' && (
          <div className="panel">
            <p className="placeholder">Assets will appear here</p>
          </div>
        )}
      </main>
    </div>
  )
}
```
</task>

<task id="05-03">
Add additional styles to `src/popup/popup.css` (APPEND to existing):

```css
/* Add to existing popup.css */

.error-banner {
  background: #ff6b6b20;
  color: #ff6b6b;
  padding: 12px;
  border-radius: 8px;
  margin-bottom: 16px;
  display: flex;
  justify-content: space-between;
  align-items: center;
  font-size: 12px;
}

.error-banner button {
  background: #ff6b6b;
  color: white;
  border: none;
  padding: 4px 12px;
  border-radius: 4px;
  cursor: pointer;
  font-size: 11px;
}

.page-info {
  margin-bottom: 16px;
  padding: 12px;
  background: #2d2d44;
  border-radius: 8px;
}

.page-title {
  font-size: 13px;
  font-weight: 500;
  color: #fff;
  margin-bottom: 4px;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

.page-url {
  font-size: 11px;
  color: #888;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}
```
</task>

<task id="05-04">
Create placeholder icon (simple SVG):

```bash
mkdir -p src/assets/icons
```

Create `src/assets/icons/icon-48.svg`:
```svg
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 48 48" fill="none">
  <rect width="48" height="48" rx="8" fill="#1a1a2e"/>
  <path d="M12 18h24M12 24h24M12 30h16" stroke="#0066ff" stroke-width="3" stroke-linecap="round"/>
</svg>
```
</task>

<task id="05-05">
Test full extension:

1. Run `npm run dev`
2. Go to chrome://extensions
3. Enable Developer Mode
4. Click "Load unpacked" → select `dist` folder
5. Navigate to any website
6. Click extension icon
7. Verify:
   - Popup opens with tabs
   - Page title and URL shown
   - Clicking inspect button changes cursor on page
   - Console shows content script logs

**Document test results in SUMMARY.md**
</task>

## Verification

- [ ] Extension loads in Chrome without errors
- [ ] Popup shows current page info
- [ ] Inspect toggle changes cursor on page
- [ ] Tab switching works
- [ ] Storage utilities work (check chrome.storage)
- [ ] Message passing works (popup → background → content)

## Must-Haves

- Full communication chain working
- Page data displayed in popup
- Inspect mode toggles cursor
- No errors in any console (popup, background, content)
</your_task>

<output_requirements>
After completing all tasks:

1. Create SUMMARY.md at: `.planning/phases/01-project-setup/01-05-SUMMARY.md`
2. Update STATE.md to mark Phase 1 as complete
3. Commit summary: `docs(01-05): complete wire-and-test plan`

**Commit format for tasks:**
- Task 05-01: `feat(01-05): add storage utilities`
- Task 05-02: `feat(01-05): wire popup to content script`
- Task 05-03: `feat(01-05): add error and page info styles`
- Task 05-04: `chore(01-05): add placeholder icon`
- Task 05-05: `test(01-05): verify extension works` (no files, just update SUMMARY)
</output_requirements>

<when_complete>
✅ EXECUTOR COMPLETE

📁 Files Created/Modified:
- src/shared/storage.ts
- src/popup/Popup.tsx (updated)
- src/popup/popup.css (appended)
- src/assets/icons/icon-48.svg
- .planning/phases/01-project-setup/01-05-SUMMARY.md

📝 Summary:
- Full popup ↔ content script communication working
- Storage utilities for preferences
- Extension tested and verified working

🔙 Quay lại orchestrator session và nói: "plan 05 complete"
</when_complete>
