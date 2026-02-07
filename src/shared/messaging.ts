import type { ExtensionMessage, ExtensionResponse } from './types'

// Cache of tabs where content script has been confirmed alive
const readyTabs = new Set<number>()

/**
 * Ensure content script is loaded on the given tab.
 * If not loaded (orphaned, or tab predates extension), inject programmatically
 * using the file paths from the extension's own manifest.json.
 */
async function ensureContentScript(tabId: number, retries = 2): Promise<boolean> {
    if (readyTabs.has(tabId)) return true

    // First try: maybe it's already loaded
    for (let i = 0; i < retries; i++) {
        try {
            await chrome.tabs.sendMessage(tabId, { action: 'PING' })
            readyTabs.add(tabId)
            return true
        } catch {
            if (i < retries - 1) {
                await new Promise(resolve => setTimeout(resolve, 300))
            }
        }
    }

    // PING failed — try programmatic injection
    try {
        // Read manifest to get the actual CRXJS-generated file paths
        const manifestUrl = chrome.runtime.getURL('manifest.json')
        const manifestRes = await fetch(manifestUrl)
        const manifest = await manifestRes.json()

        const contentEntry = manifest.content_scripts?.[0]
        if (!contentEntry) return false

        // Inject JS files
        if (contentEntry.js?.length) {
            await chrome.scripting.executeScript({
                target: { tabId },
                files: contentEntry.js,
            })
        }

        // Inject CSS files
        if (contentEntry.css?.length) {
            await chrome.scripting.insertCSS({
                target: { tabId },
                files: contentEntry.css,
            })
        }

        // Wait for content script to initialize
        await new Promise(resolve => setTimeout(resolve, 400))

        // Verify it's alive now
        try {
            await chrome.tabs.sendMessage(tabId, { action: 'PING' })
            readyTabs.add(tabId)
            return true
        } catch {
            return false
        }
    } catch (err) {
        console.error('[Messaging] Programmatic injection failed:', err)
        return false
    }
}

/**
 * Clear the ready cache (call when switching tabs).
 */
export function clearContentScriptCache() {
    readyTabs.clear()
}

/**
 * Send message to content script in active tab.
 * Ensures content script is loaded first.
 */
export async function sendToContentScript<T>(
    message: ExtensionMessage
): Promise<ExtensionResponse<T>> {
    try {
        const [tab] = await chrome.tabs.query({ active: true, currentWindow: true })

        if (!tab?.id) {
            return { success: false, error: 'No active tab found' }
        }

        // Ensure content script is loaded on this tab
        const isReady = await ensureContentScript(tab.id)
        if (!isReady) {
            return {
                success: false,
                error: 'Content script not available. Try refreshing the page.'
            }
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
