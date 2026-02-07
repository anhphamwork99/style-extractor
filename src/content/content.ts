import type { CSSVariable, ExtensionMessage, InspectedElement, PageData, LocateTypographyRequest } from '../shared/types'
import { Highlighter } from './highlighter'
import { ColorExtractor } from './color-extractor'
import { TypographyExtractor } from './typography-extractor'
import { AssetExtractor } from './asset-extractor'

class CSSBuilderContent {
    private isActive = false
    private highlighter: Highlighter
    private colorExtractor: ColorExtractor
    private typographyExtractor: TypographyExtractor
    private assetExtractor: AssetExtractor

    // Bound event handlers (for proper removeEventListener)
    private boundMouseOver: (e: MouseEvent) => void
    private boundMouseOut: () => void
    private boundClick: (e: MouseEvent) => void
    private boundKeyDown: (e: KeyboardEvent) => void

    constructor() {
        this.highlighter = new Highlighter()
        this.colorExtractor = new ColorExtractor()
        this.typographyExtractor = new TypographyExtractor()
        this.assetExtractor = new AssetExtractor()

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

        console.log('[Style Extractor] Content script loaded')
    }

    private async handleMessage(message: ExtensionMessage) {
        const { action } = message

        switch (action) {
            case 'TOGGLE_INSPECT': {
                const toggleData = message.data as { forceDisable?: boolean } | undefined
                if (toggleData?.forceDisable) {
                    // Force disable from service worker (panel closed)
                    if (this.isActive) {
                        this.isActive = false
                        this.disableInspect()
                    }
                    return { success: true, isActive: false }
                }
                return this.toggleInspectMode()
            }

            case 'GET_PAGE_DATA':
                return this.getPageData()

            case 'EXTRACT_COLORS':
                return this.colorExtractor.extract()

            case 'EXTRACT_TYPOGRAPHY':
                return this.typographyExtractor.extract()

            case 'LOCATE_TYPOGRAPHY': {
                const request = message.data as LocateTypographyRequest
                return this.typographyExtractor.locateByKey(request.key)
            }

            case 'EXTRACT_ASSETS':
                return this.assetExtractor.extract()

            case 'PING':
                return { success: true }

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
        console.log('[Style Extractor] Inspect mode ON')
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
        console.log('[Style Extractor] Inspect mode OFF')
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

        console.log('[Style Extractor] Element selected:', elementData.tagName, elementData.className)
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

    /**
     * Walk up the DOM tree to find the effective (visual) background color.
     * getComputedStyle returns 'transparent' / rgba(0,0,0,0) for elements
     * that inherit their background from a parent, so we traverse upward.
     */
    private getEffectiveBackgroundColor(element: Element): string {
        let current: Element | null = element
        while (current) {
            const bg = window.getComputedStyle(current).backgroundColor
            // Check if this element has a non-transparent background
            if (bg && bg !== 'transparent' && bg !== 'rgba(0, 0, 0, 0)') {
                return bg
            }
            current = current.parentElement
        }
        // Fallback: assume white if we reached the top without finding one
        return 'rgb(255, 255, 255)'
    }

    private extractElementData(element: Element): InspectedElement {
        const rect = element.getBoundingClientRect()
        const cs = window.getComputedStyle(element)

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
            layout: {
                display: cs.display,
                position: cs.position,
                top: cs.top,
                right: cs.right,
                bottom: cs.bottom,
                left: cs.left,
                width: cs.width,
                height: cs.height,
                minWidth: cs.minWidth,
                maxWidth: cs.maxWidth,
                minHeight: cs.minHeight,
                maxHeight: cs.maxHeight,
                overflow: cs.overflow,
                overflowX: cs.overflowX,
                overflowY: cs.overflowY,
                float: cs.float,
                clear: cs.clear,
                zIndex: cs.zIndex,
                flexDirection: cs.flexDirection,
                flexWrap: cs.flexWrap,
                justifyContent: cs.justifyContent,
                alignItems: cs.alignItems,
                alignSelf: cs.alignSelf,
                flex: cs.flex,
                gap: cs.gap,
                gridTemplateColumns: cs.gridTemplateColumns,
                gridTemplateRows: cs.gridTemplateRows,
            },
            boxModel: {
                marginTop: cs.marginTop,
                marginRight: cs.marginRight,
                marginBottom: cs.marginBottom,
                marginLeft: cs.marginLeft,
                paddingTop: cs.paddingTop,
                paddingRight: cs.paddingRight,
                paddingBottom: cs.paddingBottom,
                paddingLeft: cs.paddingLeft,
                boxSizing: cs.boxSizing,
            },
            typography: {
                fontFamily: cs.fontFamily,
                fontSize: cs.fontSize,
                fontWeight: cs.fontWeight,
                fontStyle: cs.fontStyle,
                lineHeight: cs.lineHeight,
                letterSpacing: cs.letterSpacing,
                textAlign: cs.textAlign,
                textDecoration: cs.textDecoration,
                textTransform: cs.textTransform,
                color: cs.color,
                wordSpacing: cs.wordSpacing,
                whiteSpace: cs.whiteSpace,
            },
            background: {
                backgroundColor: this.getEffectiveBackgroundColor(element),
                backgroundImage: cs.backgroundImage,
                backgroundSize: cs.backgroundSize,
                backgroundPosition: cs.backgroundPosition,
                backgroundRepeat: cs.backgroundRepeat,
                backgroundClip: cs.backgroundClip,
            },
            border: {
                borderTopWidth: cs.borderTopWidth,
                borderRightWidth: cs.borderRightWidth,
                borderBottomWidth: cs.borderBottomWidth,
                borderLeftWidth: cs.borderLeftWidth,
                borderTopStyle: cs.borderTopStyle,
                borderRightStyle: cs.borderRightStyle,
                borderBottomStyle: cs.borderBottomStyle,
                borderLeftStyle: cs.borderLeftStyle,
                borderTopColor: cs.borderTopColor,
                borderRightColor: cs.borderRightColor,
                borderBottomColor: cs.borderBottomColor,
                borderLeftColor: cs.borderLeftColor,
                borderTopLeftRadius: cs.borderTopLeftRadius,
                borderTopRightRadius: cs.borderTopRightRadius,
                borderBottomRightRadius: cs.borderBottomRightRadius,
                borderBottomLeftRadius: cs.borderBottomLeftRadius,
                outline: cs.outline,
                outlineOffset: cs.outlineOffset,
            },
            effects: {
                opacity: cs.opacity,
                boxShadow: cs.boxShadow,
                textShadow: cs.textShadow,
                transform: cs.transform,
                transformOrigin: cs.transformOrigin,
                transition: cs.transition,
                filter: cs.filter,
                backdropFilter: cs.backdropFilter,
                mixBlendMode: cs.mixBlendMode,
                cursor: cs.cursor,
                pointerEvents: cs.pointerEvents,
                visibility: cs.visibility,
            },
            cssVariables: this.extractCSSVariables(element),
        }
    }

    private extractCSSVariables(element: Element): CSSVariable[] {
        const variables: CSSVariable[] = []
        const computed = window.getComputedStyle(element)

        // Check inline style for CSS variables
        const inlineStyle = (element as HTMLElement).style
        if (inlineStyle) {
            for (let i = 0; i < inlineStyle.length; i++) {
                const prop = inlineStyle[i]
                if (prop.startsWith('--')) {
                    variables.push({
                        name: prop,
                        value: inlineStyle.getPropertyValue(prop),
                        resolved: computed.getPropertyValue(prop),
                    })
                }
            }
        }

        // Also scan stylesheets for variables applied to this element
        try {
            for (const sheet of document.styleSheets) {
                try {
                    for (const rule of sheet.cssRules) {
                        if (rule instanceof CSSStyleRule && element.matches(rule.selectorText)) {
                            for (let i = 0; i < rule.style.length; i++) {
                                const prop = rule.style[i]
                                if (prop.startsWith('--') && !variables.find(v => v.name === prop)) {
                                    variables.push({
                                        name: prop,
                                        value: rule.style.getPropertyValue(prop),
                                        resolved: computed.getPropertyValue(prop),
                                    })
                                }
                            }
                        }
                    }
                } catch {
                    // CORS: can't access cross-origin stylesheets
                }
            }
        } catch {
            // Ignore stylesheet access errors
        }

        return variables
    }

    private getPageData(): PageData {
        return {
            url: window.location.href,
            title: document.title,
        }
    }
}

// Initialize
new CSSBuilderContent()
