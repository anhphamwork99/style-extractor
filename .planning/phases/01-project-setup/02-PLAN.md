---
plan: 02
title: Create Popup UI Shell
wave: 1
depends_on: []
files_modified:
  - src/popup/index.html
  - src/popup/Popup.tsx
  - src/popup/main.tsx
  - src/popup/popup.css
autonomous: true
---

# Plan 02: Create Popup UI Shell

## Objective

Create the popup entry point with React, basic layout structure, and placeholder tabs.

## Tasks

<task id="02-01">
Create directory structure:

```bash
mkdir -p src/popup
mkdir -p src/assets/icons
```
</task>

<task id="02-02">
Create `src/popup/index.html`:

```html
<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>CSS Builder</title>
</head>
<body>
  <div id="root"></div>
  <script type="module" src="./main.tsx"></script>
</body>
</html>
```
</task>

<task id="02-03">
Create `src/popup/main.tsx`:

```tsx
import React from 'react'
import ReactDOM from 'react-dom/client'
import { Popup } from './Popup'
import './popup.css'

ReactDOM.createRoot(document.getElementById('root')!).render(
  <React.StrictMode>
    <Popup />
  </React.StrictMode>
)
```
</task>

<task id="02-04">
Create `src/popup/Popup.tsx`:

```tsx
import React, { useState } from 'react'

type TabType = 'overview' | 'colors' | 'typography' | 'assets'

export function Popup() {
  const [activeTab, setActiveTab] = useState<TabType>('overview')
  const [inspectMode, setInspectMode] = useState(false)

  const tabs: { id: TabType; label: string }[] = [
    { id: 'overview', label: 'Overview' },
    { id: 'colors', label: 'Colors' },
    { id: 'typography', label: 'Typography' },
    { id: 'assets', label: 'Assets' },
  ]

  const handleInspectToggle = async () => {
    // Will be implemented in Phase 2
    setInspectMode(!inspectMode)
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
        {activeTab === 'overview' && (
          <div className="panel">
            <div className="overview-stats">
              <div className="stat">
                <span className="stat-value">—</span>
                <span className="stat-label">Colors</span>
              </div>
              <div className="stat">
                <span className="stat-value">—</span>
                <span className="stat-label">Fonts</span>
              </div>
              <div className="stat">
                <span className="stat-value">—</span>
                <span className="stat-label">Assets</span>
              </div>
            </div>
            <p className="placeholder">Click inspect mode to start</p>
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

<task id="02-05">
Create `src/popup/popup.css`:

```css
* {
  margin: 0;
  padding: 0;
  box-sizing: border-box;
}

body {
  width: 360px;
  min-height: 400px;
  font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif;
  background: #1a1a2e;
  color: #eee;
}

.app {
  display: flex;
  flex-direction: column;
  height: 100%;
}

.header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 12px 16px;
  border-bottom: 1px solid #2d2d44;
}

.header-title {
  display: flex;
  align-items: center;
  gap: 8px;
}

.logo {
  font-weight: 600;
  font-size: 14px;
  color: #fff;
}

.btn-icon {
  background: transparent;
  border: none;
  padding: 8px;
  cursor: pointer;
  border-radius: 6px;
  font-size: 16px;
  transition: background 0.2s;
}

.btn-icon:hover {
  background: rgba(255, 255, 255, 0.1);
}

.btn-icon.active {
  background: #0066ff;
}

.tabs {
  display: flex;
  padding: 0 8px;
  border-bottom: 1px solid #2d2d44;
}

.tab {
  flex: 1;
  padding: 10px 12px;
  background: transparent;
  border: none;
  color: #888;
  font-size: 12px;
  cursor: pointer;
  transition: color 0.2s;
  border-bottom: 2px solid transparent;
}

.tab:hover {
  color: #ccc;
}

.tab.active {
  color: #fff;
  border-bottom-color: #0066ff;
}

.content {
  flex: 1;
  padding: 16px;
  overflow-y: auto;
}

.panel {
  animation: fadeIn 0.2s ease;
}

@keyframes fadeIn {
  from { opacity: 0; transform: translateY(4px); }
  to { opacity: 1; transform: translateY(0); }
}

.overview-stats {
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  gap: 12px;
  margin-bottom: 16px;
}

.stat {
  text-align: center;
  padding: 16px 8px;
  background: #2d2d44;
  border-radius: 8px;
}

.stat-value {
  display: block;
  font-size: 24px;
  font-weight: 600;
  color: #fff;
}

.stat-label {
  display: block;
  font-size: 11px;
  color: #888;
  margin-top: 4px;
}

.placeholder {
  text-align: center;
  color: #666;
  font-size: 13px;
  padding: 32px 16px;
}
```
</task>

## Verification

- [ ] Popup renders with tabs
- [ ] Tab switching works
- [ ] Inspect button toggles state
- [ ] Dark theme applied

## Must-Haves

- React popup with tab navigation
- Clean, dark UI matching CSS Peeper aesthetic
- Placeholder content for each tab
