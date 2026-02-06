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
