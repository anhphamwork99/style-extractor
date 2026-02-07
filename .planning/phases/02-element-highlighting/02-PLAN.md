---
plan: 02
title: Integrate Highlighter into Content Script
wave: 1
depends_on: []
files_modified:
  - src/content/content.ts
  - src/shared/types.ts
autonomous: true
---

# Plan 02: Integrate Highlighter into Content Script

## Objective

Upgrade the content script to use the Highlighter module. Add mouseover/mouseout/click event listeners for inspect mode. Add ESC key to exit inspect mode. Send selected element data back to popup.

## Tasks

<task id="02-01">
Update `src/shared/types.ts` — add InspectedElement fields for element data relay:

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
Rewrite `src/content/content.ts` to integrate Highlighter with event listeners:

```typescript
import type { ExtensionMessage, InspectedElement, PageData } from '../shared/types'
import { Highlighter } from './highlighter'

class CSSBuilderContent {
  private isActive = false
  private highlighter: Highlighter
  
  // Bound event handlers (for proper removeEventListener)
  private boundMouseOver: (e: MouseEvent) => void
  private boundMouseOut: () => void
  private boundClick: (e: MouseEvent) => void
  private boundKeyDown: (e: KeyboardEvent) => void

  constructor() {
    this.highlighter = new Highlighter()
    
    // Bind event handlers
    this.boundMouseOver = this.onMouseOver.bind(this)
    this.boundMouseOut = this.onMouseOut.bind(this)
    this.boundClick = this.onClick.bind(this)
    this.boundKeyDown = this.onKeyDown.bind(this)

    this.init()
  }

  private init() {
    // Listen for messages from popup/background
    chrome.runtime.onMessage.addListener((message: ExtensionMessage, _sender, sendResponse) => {
      this.handleMessage(message).then(sendResponse)
      return true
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
        return { colors: [] }

      case 'EXTRACT_TYPOGRAPHY':
        return { typography: [] }

      case 'EXTRACT_ASSETS':
        return { assets: [] }

      default:
        return { success: false, error: 'Unknown action' }
    }
  }

  private toggleInspectMode() {
    this.isActive = !this.isActive

    if (this.isActive) {
      this.enableInspect()
    } else {
      this.disableInspect()
    }

    return { success: true, isActive: this.isActive }
  }

  private enableInspect() {
    console.log('[CSS Builder] Inspect mode ON')
    document.body.style.cursor = 'crosshair'
    
    // Enable highlighter (creates overlay + tooltip)
    this.highlighter.enable()

    // Add event listeners
    document.addEventListener('mouseover', this.boundMouseOver, true)
    document.addEventListener('mouseout', this.boundMouseOut, true)
    document.addEventListener('click', this.boundClick, true)
    document.addEventListener('keydown', this.boundKeyDown, true)
  }

  private disableInspect() {
    console.log('[CSS Builder] Inspect mode OFF')
    document.body.style.cursor = ''

    // Disable highlighter (removes overlay + tooltip)
    this.highlighter.disable()

    // Remove event listeners
    document.removeEventListener('mouseover', this.boundMouseOver, true)
    document.removeEventListener('mouseout', this.boundMouseOut, true)
    document.removeEventListener('click', this.boundClick, true)
    document.removeEventListener('keydown', this.boundKeyDown, true)
  }

  // --- Event Handlers ---

  private onMouseOver(e: MouseEvent) {
    const target = e.target as Element
    if (!target || this.highlighter.isOwnElement(target)) return
    
    this.highlighter.highlight(target)
  }

  private onMouseOut() {
    this.highlighter.hide()
  }

  private onClick(e: MouseEvent) {
    e.preventDefault()
    e.stopPropagation()
    
    const target = e.target as Element
    if (!target || this.highlighter.isOwnElement(target)) return

    // Extract element data
    const elementData = this.extractElementData(target)

    // Send to background → popup
    chrome.runtime.sendMessage({
      action: 'ELEMENT_SELECTED',
      data: elementData,
    })

    console.log('[CSS Builder] Element selected:', elementData.tagName, elementData.className)
  }

  private onKeyDown(e: KeyboardEvent) {
    if (e.key === 'Escape') {
      e.preventDefault()
      e.stopPropagation()

      // Exit inspect mode
      this.isActive = false
      this.disableInspect()

      // Notify popup that inspect mode was turned off
      chrome.runtime.sendMessage({
        action: 'TOGGLE_INSPECT',
        data: { isActive: false, source: 'esc' },
      })
    }
  }

  // --- Data Extraction ---

  private extractElementData(element: Element): InspectedElement {
    const rect = element.getBoundingClientRect()
    const computed = window.getComputedStyle(element)

    return {
      tagName: element.tagName.toLowerCase(),
      id: element.id || null,
      className: element.className && typeof element.className === 'string'
        ? element.className
        : null,
      dimensions: {
        width: Math.round(rect.width),
        height: Math.round(rect.height),
        top: Math.round(rect.top),
        left: Math.round(rect.left),
      },
      computedStyles: {
        fontFamily: computed.fontFamily,
        fontSize: computed.fontSize,
        fontWeight: computed.fontWeight,
        color: computed.color,
        backgroundColor: computed.backgroundColor,
        display: computed.display,
        position: computed.position,
      },
    }
  }

  private getPageData(): PageData {
    return {
      url: window.location.href,
      title: document.title,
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
