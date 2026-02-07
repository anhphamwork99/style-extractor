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
