---
plan: 05
title: Wire Up Communication & Test Extension
wave: 3
depends_on: [02, 03, 04]
files_modified:
  - src/popup/Popup.tsx
  - src/shared/storage.ts
autonomous: true
---

# Plan 05: Wire Up Communication & Test Extension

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
Update `src/popup/Popup.tsx` to use messaging:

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
Add additional styles to `src/popup/popup.css`:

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
Create placeholder icon files:

```bash
# Create simple placeholder icons (will be replaced with proper design)
mkdir -p src/assets/icons
```

Create a simple SVG icon for development (proper icons added later).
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
