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
