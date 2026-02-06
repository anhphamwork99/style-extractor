---
plan: 04
title: Create Content Script Foundation
wave: 2
depends_on: [01]
files_modified:
  - src/content/content.ts
  - src/content/styles/overlay.css
autonomous: true
---

# Plan 04: Create Content Script Foundation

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
