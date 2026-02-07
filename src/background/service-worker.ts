import type { ExtensionMessage } from '../shared/types'

// ── Side Panel: Open on action click (default behavior) ──
// When user clicks the extension icon, open side panel instead of popup
// The popup will still work if opened explicitly
chrome.sidePanel.setPanelBehavior({ openPanelOnActionClick: true })
    .catch((error) => console.error('[Style Extractor] Side panel setup error:', error))

// ── Tab change detection ──
// Notify popup/sidepanel when active tab changes
chrome.tabs.onActivated.addListener((activeInfo) => {
    chrome.runtime.sendMessage({
        action: 'TAB_CHANGED',
        data: { tabId: activeInfo.tabId }
    } satisfies ExtensionMessage).catch(() => {
        // Ignore errors when no popup/sidepanel is listening
    })
})

// ── Port-based cleanup detection ──
// When popup/sidepanel connects, forward to content script for cleanup tracking
chrome.runtime.onConnect.addListener((port) => {
    if (port.name === 'panel') {
        port.onDisconnect.addListener(async () => {
            // Panel closed — tell content script to cleanup inspect mode
            try {
                const [tab] = await chrome.tabs.query({ active: true, currentWindow: true })
                if (tab?.id) {
                    await chrome.tabs.sendMessage(tab.id, {
                        action: 'TOGGLE_INSPECT',
                        data: { forceDisable: true }
                    } satisfies ExtensionMessage)
                }
            } catch {
                // Content script may not be available — that's OK
            }
        })
    }
})

// Listen for messages from popup AND content script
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

// Log when service worker starts
console.log('[Style Extractor] Background service worker started')
