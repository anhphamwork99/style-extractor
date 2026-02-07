---
plan: 01
title: Create Highlighter Module
wave: 1
depends_on: []
files_modified:
  - src/content/highlighter.ts
  - src/content/styles/overlay.css
autonomous: true
---

# Plan 01: Create Highlighter Module

## Objective

Create a standalone Highlighter class that manages the overlay element and tooltip for highlighting hovered elements. This module is used by the content script but has no direct dependency on messaging.

## Tasks

<task id="01-01">
Update `src/content/styles/overlay.css` to add active state and improved tooltip styling:

```css
/* CSS Builder Overlay Styles */
/* These are injected into all pages */

#css-builder-overlay {
  position: fixed;
  pointer-events: none;
  z-index: 2147483647;
  border: 2px solid #0066ff;
  background: rgba(0, 102, 255, 0.08);
  box-shadow: 0 0 0 1px rgba(0, 102, 255, 0.3);
  transition: all 0.08s ease-out;
  opacity: 0;
  top: 0;
  left: 0;
  width: 0;
  height: 0;
}

#css-builder-tooltip {
  position: fixed;
  z-index: 2147483647;
  background: #1a1a2e;
  color: #fff;
  padding: 8px 12px;
  border-radius: 6px;
  font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif;
  font-size: 12px;
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.4);
  pointer-events: none;
  opacity: 0;
  transition: opacity 0.1s ease;
  white-space: nowrap;
  max-width: 400px;
  overflow: hidden;
  text-overflow: ellipsis;
}

#css-builder-tooltip .tooltip-tag {
  color: #ff6b6b;
  font-weight: 500;
}

#css-builder-tooltip .tooltip-id {
  color: #feca57;
}

#css-builder-tooltip .tooltip-class {
  color: #74b9ff;
}

#css-builder-tooltip .tooltip-dims {
  color: #a0a0a0;
  margin-left: 8px;
}

#css-builder-tooltip .tooltip-font {
  color: #888;
  font-size: 11px;
  margin-top: 4px;
}
```
</task>

<task id="01-02">
Create `src/content/highlighter.ts`:

```typescript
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
    this.overlay.id = 'css-builder-overlay'
    document.body.appendChild(this.overlay)
  }

  private createTooltip(): void {
    if (this.tooltip) return
    this.tooltip = document.createElement('div')
    this.tooltip.id = 'css-builder-tooltip'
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
```
</task>

## Verification

- [ ] Highlighter class creates overlay + tooltip DOM elements on `enable()`
- [ ] `highlight(element)` positions overlay correctly using getBoundingClientRect
- [ ] Tooltip shows tag name, id, class, dimensions
- [ ] `hide()` sets opacity to 0
- [ ] `disable()` removes DOM elements
- [ ] Own elements are skipped (no infinite recursion)
- [ ] TypeScript compiles without errors

## Must-Haves

- Standalone Highlighter class (no messaging dependency)
- Overlay uses fixed positioning with getBoundingClientRect
- Tooltip with smart screen-edge positioning
- Skip highlighting own overlay/tooltip elements
