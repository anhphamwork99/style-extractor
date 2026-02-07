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
4. Commit after each task: `{type}(01-03): {task-description}`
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
**Plan:** 01-03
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
- Plan 02 created: src/popup/ directory with React components

**IMPORTANT:** This plan depends on Plan 01. Verify plan 01 outputs exist before proceeding.
</project_context>

<your_task>
Execute Plan 03: Create Background Service Worker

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
</your_task>

<output_requirements>
After completing all tasks:

1. Create SUMMARY.md at: `.planning/phases/01-project-setup/01-03-SUMMARY.md`
2. Update STATE.md with progress
3. Commit summary: `docs(01-03): complete background-worker plan`

**Commit format for tasks:**
- Task 03-01: `feat(01-03): add shared types for messaging`
- Task 03-02: `feat(01-03): add messaging utilities`
- Task 03-03: `feat(01-03): add background service worker`
</output_requirements>

<when_complete>
✅ EXECUTOR COMPLETE

📁 Files Created:
- src/shared/types.ts
- src/shared/messaging.ts
- src/background/service-worker.ts
- .planning/phases/01-project-setup/01-03-SUMMARY.md

📝 Summary:
- TypeScript types for extension messaging
- Reusable messaging utilities
- Background service worker with message routing

🔙 Quay lại orchestrator session và nói: "plan 03 complete"
</when_complete>
