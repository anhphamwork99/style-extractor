---
plan: 03
title: Create Background Service Worker
wave: 2
depends_on: [01]
files_modified:
  - src/background/service-worker.ts
  - src/shared/messaging.ts
  - src/shared/types.ts
autonomous: true
---

# Plan 03: Create Background Service Worker

## Objective

Create the background service worker that handles message passing between popup and content scripts.

## Tasks

<task id="03-01">
Create shared types `src/shared/types.ts`:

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

// Element inspection types
export interface InspectedElement {
  tagName: string
  id: string | null
  className: string | null
  dimensions: {
    width: number
    height: number
  }
  // Full properties added in Phase 3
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

<task id="03-02">
Create messaging utility `src/shared/messaging.ts`:

```typescript
import type { ExtensionMessage, ExtensionResponse } from './types'

/**
 * Send message to content script in active tab
 */
export async function sendToContentScript<T>(
  message: ExtensionMessage
): Promise<ExtensionResponse<T>> {
  try {
    const [tab] = await chrome.tabs.query({ active: true, currentWindow: true })
    
    if (!tab?.id) {
      return { success: false, error: 'No active tab found' }
    }
    
    const response = await chrome.tabs.sendMessage(tab.id, message)
    return { success: true, data: response }
  } catch (error) {
    return { 
      success: false, 
      error: error instanceof Error ? error.message : 'Unknown error' 
    }
  }
}

/**
 * Send message to background script
 */
export async function sendToBackground<T>(
  message: ExtensionMessage
): Promise<ExtensionResponse<T>> {
  try {
    const response = await chrome.runtime.sendMessage(message)
    return { success: true, data: response }
  } catch (error) {
    return { 
      success: false, 
      error: error instanceof Error ? error.message : 'Unknown error' 
    }
  }
}
```
</task>

<task id="03-03">
Create background service worker `src/background/service-worker.ts`:

```typescript
import type { ExtensionMessage } from '../shared/types'

// Track inspect mode state per tab
const inspectState = new Map<number, boolean>()

// Listen for messages from popup
chrome.runtime.onMessage.addListener((message: ExtensionMessage, sender, sendResponse) => {
  handleMessage(message, sender).then(sendResponse)
  return true // Keep channel open for async response
})

async function handleMessage(
  message: ExtensionMessage, 
  sender: chrome.runtime.MessageSender
) {
  const { action, data } = message

  switch (action) {
    case 'TOGGLE_INSPECT': {
      // Forward to content script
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
      // Relay from content script to popup (if popup is open)
      // This happens when user clicks element in inspect mode
      console.log('[Background] Element selected:', data)
      return { success: true }
    }

    default:
      console.log('[Background] Unknown action:', action)
      return { success: false, error: 'Unknown action' }
  }
}

// Log when service worker starts
console.log('[CSS Builder] Background service worker started')
```
</task>

## Verification

- [ ] Service worker loads without errors (check chrome://extensions)
- [ ] Console shows "Background service worker started"
- [ ] Message types are properly typed

## Must-Haves

- TypeScript types for all messages
- Reusable messaging utilities
- Service worker that routes messages
