---
plan: 03
title: Wire Popup to Receive Selected Element Data
wave: 2
depends_on: [01, 02]
files_modified:
  - src/popup/Popup.tsx
  - src/popup/popup.css
  - src/background/service-worker.ts
autonomous: true
---

# Plan 03: Wire Popup to Receive Selected Element Data

## Objective

Update popup to listen for ELEMENT_SELECTED messages from content script (relayed via background). Show selected element info in popup. Sync inspect mode state when ESC is pressed on page.

## Tasks

<task id="03-01">
Update `src/background/service-worker.ts` — relay ELEMENT_SELECTED to popup via runtime port or direct messaging:

```typescript
import type { ExtensionMessage } from '../shared/types'

// Listen for messages from popup AND content script
chrome.runtime.onMessage.addListener((message: ExtensionMessage, sender, sendResponse) => {
  handleMessage(message, sender).then(sendResponse)
  return true
})

async function handleMessage(
  message: ExtensionMessage,
  sender: chrome.runtime.MessageSender
) {
  const { action, data } = message

  switch (action) {
    case 'TOGGLE_INSPECT': {
      // If from content script (has sender.tab), it's an ESC notification
      // If from popup (no sender.tab), forward to content script
      if (sender.tab?.id) {
        // From content script → just acknowledge (popup listens via onMessage)
        return { success: true }
      }
      
      // From popup → forward to content script
      const [tab] = await chrome.tabs.query({ active: true, currentWindow: true })
      if (tab?.id) {
        const response = await chrome.tabs.sendMessage(tab.id, message)
        return response
      }
      return { success: false, error: 'No active tab' }
    }

    case 'GET_PAGE_DATA': {
      const [tab] = await chrome.tabs.query({ active: true, currentWindow: true })
      if (tab?.id) {
        const response = await chrome.tabs.sendMessage(tab.id, message)
        return response
      }
      return { success: false, error: 'No active tab' }
    }

    case 'ELEMENT_SELECTED': {
      // From content script — store or relay to popup
      // Popup listens for this via chrome.runtime.onMessage
      console.log('[Background] Element selected:', data)
      return { success: true }
    }

    default:
      console.log('[Background] Unknown action:', action)
      return { success: false, error: 'Unknown action' }
  }
}

console.log('[CSS Builder] Background service worker started')
```
</task>

<task id="03-02">
Update `src/popup/Popup.tsx` — listen for element selected messages, show element info in overview:

```tsx
import { useState, useEffect } from 'react'
import { sendToContentScript } from '../shared/messaging'
import type { PageData, InspectedElement, ExtensionMessage } from '../shared/types'

type TabType = 'overview' | 'colors' | 'typography' | 'assets'

export function Popup() {
  const [activeTab, setActiveTab] = useState<TabType>('overview')
  const [inspectMode, setInspectMode] = useState(false)
  const [pageData, setPageData] = useState<PageData | null>(null)
  const [selectedElement, setSelectedElement] = useState<InspectedElement | null>(null)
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

  // Listen for messages from content script (via background)
  useEffect(() => {
    const listener = (message: ExtensionMessage) => {
      if (message.action === 'ELEMENT_SELECTED') {
        setSelectedElement(message.data as InspectedElement)
      }
      if (message.action === 'TOGGLE_INSPECT' && message.data) {
        const data = message.data as { isActive: boolean; source?: string }
        if (data.source === 'esc') {
          setInspectMode(false)
        }
      }
    }

    chrome.runtime.onMessage.addListener(listener)
    return () => chrome.runtime.onMessage.removeListener(listener)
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
      if (!response.data.isActive) {
        // Clear selected element when disabling inspect
        setSelectedElement(null)
      }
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
            {/* Selected element info */}
            {selectedElement && (
              <div className="selected-element">
                <div className="selected-element-header">
                  <span className="element-tag">&lt;{selectedElement.tagName}&gt;</span>
                  {selectedElement.id && (
                    <span className="element-id">#{selectedElement.id}</span>
                  )}
                  {selectedElement.className && (
                    <span className="element-class">.{selectedElement.className.split(' ')[0]}</span>
                  )}
                  <span className="element-dims">
                    {selectedElement.dimensions.width}×{selectedElement.dimensions.height}
                  </span>
                </div>
                <div className="selected-element-styles">
                  <div className="style-row">
                    <span className="style-label">Font</span>
                    <span className="style-value">
                      {selectedElement.computedStyles.fontFamily.split(',')[0].replace(/['"]/g, '')} {selectedElement.computedStyles.fontSize}
                    </span>
                  </div>
                  <div className="style-row">
                    <span className="style-label">Color</span>
                    <span className="style-value">{selectedElement.computedStyles.color}</span>
                  </div>
                  <div className="style-row">
                    <span className="style-label">Background</span>
                    <span className="style-value">{selectedElement.computedStyles.backgroundColor}</span>
                  </div>
                  <div className="style-row">
                    <span className="style-label">Display</span>
                    <span className="style-value">{selectedElement.computedStyles.display}</span>
                  </div>
                  <div className="style-row">
                    <span className="style-label">Position</span>
                    <span className="style-value">{selectedElement.computedStyles.position}</span>
                  </div>
                </div>
              </div>
            )}

            {/* Stats */}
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

            {!selectedElement && (
              <p className="placeholder">
                {inspectMode
                  ? 'Hover over elements on the page'
                  : 'Click 🔍 to start inspecting'}
              </p>
            )}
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

<task id="03-03">
Add element info styles to `src/popup/popup.css` (APPEND to existing):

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

1. Run `npm run dev`
2. Load extension in Chrome
3. Click inspect button → cursor changes to crosshair
4. Hover elements → blue overlay appears with tooltip
5. Click element → popup shows element info card
6. Press ESC → inspect mode turns off, button deactivates
7. Verify no errors in any console

**Document test results in SUMMARY.md**
</task>

## Verification

- [ ] Popup inspect button toggles correctly
- [ ] Hovering shows overlay + tooltip on page
- [ ] Clicking element shows info card in popup
- [ ] ESC exits inspect mode AND updates popup button state
- [ ] Element info shows: tag, class/id, dimensions, font, color, background
- [ ] No console errors in popup, background, or content
- [ ] Build succeeds with 0 TS errors

## Must-Haves

- Full popup ↔ content script communication for element selection
- Selected element data displayed in popup overview
- ESC key syncs inspect state to popup
- Clean, dark-themed element info card
