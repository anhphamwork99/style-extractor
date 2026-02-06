import type { ExtensionMessage, PageData } from '../shared/types'

class CSSBuilderContent {
    private isActive = false

    constructor() {
        this.init()
    }

    private init() {
        // Listen for messages from popup/background
        chrome.runtime.onMessage.addListener((message: ExtensionMessage, _sender, sendResponse) => {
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
