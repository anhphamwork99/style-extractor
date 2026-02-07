/**
 * Highlighter — manages overlay + tooltip DOM elements for element highlighting.
 * 
 * Pattern from CSS Peeper teardown:
 * - Fixed-position overlay div positioned via getBoundingClientRect()
 * - Tooltip shows tag, id, class, dimensions
 * - Skip own overlay/tooltip elements to avoid recursion
 * - Transition for smooth movement between elements
 */

export class Highlighter {
    private overlay: HTMLDivElement | null = null
    private tooltip: HTMLDivElement | null = null
    private lastElement: Element | null = null

    /**
     * Create and inject overlay + tooltip into page DOM
     */
    enable(): void {
        this.createOverlay()
        this.createTooltip()
    }

    /**
     * Remove overlay + tooltip from page DOM and reset state
     */
    disable(): void {
        this.removeOverlay()
        this.removeTooltip()
        this.lastElement = null
    }

    /**
     * Check if an element is our own overlay/tooltip (to skip highlighting)
     */
    isOwnElement(element: Element): boolean {
        return element === this.overlay || element === this.tooltip
    }

    /**
     * Highlight a target element with overlay + tooltip
     */
    highlight(element: Element): void {
        if (!this.overlay || !this.tooltip) return
        if (element === this.lastElement) return
        if (this.isOwnElement(element)) return

        this.lastElement = element
        const rect = element.getBoundingClientRect()

        // Position overlay over target element
        Object.assign(this.overlay.style, {
            top: `${rect.top}px`,
            left: `${rect.left}px`,
            width: `${rect.width}px`,
            height: `${rect.height}px`,
            opacity: '1',
        })

        // Build tooltip content
        this.updateTooltip(element, rect)
    }

    /**
     * Hide overlay and tooltip (on mouseout from page)
     */
    hide(): void {
        if (this.overlay) {
            this.overlay.style.opacity = '0'
        }
        if (this.tooltip) {
            this.tooltip.style.opacity = '0'
        }
        this.lastElement = null
    }

    // --- Private methods ---

    private createOverlay(): void {
        if (this.overlay) return
        this.overlay = document.createElement('div')
        this.overlay.id = 'style-extractor-overlay'
        document.body.appendChild(this.overlay)
    }

    private createTooltip(): void {
        if (this.tooltip) return
        this.tooltip = document.createElement('div')
        this.tooltip.id = 'style-extractor-tooltip'
        document.body.appendChild(this.tooltip)
    }

    private removeOverlay(): void {
        if (this.overlay) {
            this.overlay.remove()
            this.overlay = null
        }
    }

    private removeTooltip(): void {
        if (this.tooltip) {
            this.tooltip.remove()
            this.tooltip = null
        }
    }

    private updateTooltip(element: Element, rect: DOMRect): void {
        if (!this.tooltip) return

        const tag = element.tagName.toLowerCase()
        const id = element.id ? `#${element.id}` : ''
        const className = element.className && typeof element.className === 'string'
            ? `.${element.className.trim().split(/\s+/).filter(c => c).join('.')}`
            : ''

        const computed = window.getComputedStyle(element)
        const fontInfo = `${computed.fontFamily.split(',')[0].replace(/['"]/g, '')} ${computed.fontSize}`

        this.tooltip.innerHTML = `
      <div style="display: flex; gap: 6px; align-items: center;">
        <span class="tooltip-tag">${tag}</span>
        ${id ? `<span class="tooltip-id">${id}</span>` : ''}
        ${className ? `<span class="tooltip-class">${className}</span>` : ''}
        <span class="tooltip-dims">${Math.round(rect.width)}×${Math.round(rect.height)}</span>
      </div>
      <div class="tooltip-font">${fontInfo}</div>
    `

        // Position tooltip above element, with screen edge adjustment
        this.positionTooltip(rect)
    }

    private positionTooltip(targetRect: DOMRect): void {
        if (!this.tooltip) return

        // Must make visible first to measure
        this.tooltip.style.opacity = '1'
        const tooltipRect = this.tooltip.getBoundingClientRect()

        // Default: above target element
        let top = targetRect.top - tooltipRect.height - 8
        let left = targetRect.left

        // If above goes off-screen, place below
        if (top < 0) {
            top = targetRect.bottom + 8
        }

        // If right edge goes off-screen, shift left
        if (left + tooltipRect.width > window.innerWidth) {
            left = window.innerWidth - tooltipRect.width - 8
        }

        // If left edge goes off-screen, shift right
        if (left < 0) {
            left = 8
        }

        Object.assign(this.tooltip.style, {
            top: `${top}px`,
            left: `${left}px`,
        })
    }
}
