import type { TypographyData, ExtractedTypography, FontGroup } from '../shared/types'
import { parseColor, rgbaToHex } from '../shared/color-utils'

/** Text elements to scan — from CSS Peeper teardown */
const TEXT_ELEMENTS_SELECTOR = 'h1,h2,h3,h4,h5,h6,p,span,a,li,td,th,label,button,input'

export class TypographyExtractor {
    /**
     * Scan all text elements on the page and extract unique typography styles.
     * Groups by font-family, deduplicates by family+size+weight key.
     */
    extract(): TypographyData {
        const typographyMap = new Map<string, ExtractedTypography>()
        const elements = document.querySelectorAll(TEXT_ELEMENTS_SELECTOR)
        let scannedCount = 0

        elements.forEach((el) => {
            // Skip empty text elements
            if (!el.textContent?.trim()) return
            scannedCount++

            const computed = window.getComputedStyle(el)
            const fontFamily = this.cleanFontFamily(computed.fontFamily)
            const key = `${fontFamily}|${computed.fontSize}|${computed.fontWeight}`

            if (typographyMap.has(key)) {
                typographyMap.get(key)!.count++
            } else {
                typographyMap.set(key, {
                    fontFamily,
                    fontFamilyFull: computed.fontFamily,
                    fontSize: computed.fontSize,
                    fontWeight: computed.fontWeight,
                    lineHeight: computed.lineHeight,
                    letterSpacing: computed.letterSpacing,
                    colorHex: this.computedColorToHex(computed.color),
                    colorRaw: computed.color,
                    sample: (el.textContent || '').trim().substring(0, 80),
                    count: 1,
                    key,
                })
            }
        })

        // Convert to array, sort by frequency
        const styles = Array.from(typographyMap.values())
            .sort((a, b) => b.count - a.count)

        // Group by font-family
        const groups = this.groupByFamily(styles)

        return {
            styles,
            groups,
            totalElements: scannedCount,
        }
    }

    /**
     * Find all elements matching a specific typography key and highlight + scroll to the first one.
     * Returns the count of matching elements found.
     */
    locateByKey(key: string): { found: number } {
        const [fontFamily, fontSize, fontWeight] = key.split('|')
        const elements = document.querySelectorAll(TEXT_ELEMENTS_SELECTOR)
        const matches: Element[] = []

        elements.forEach((el) => {
            if (!el.textContent?.trim()) return
            const computed = window.getComputedStyle(el)
            const elFamily = this.cleanFontFamily(computed.fontFamily)

            if (elFamily === fontFamily && computed.fontSize === fontSize && computed.fontWeight === fontWeight) {
                matches.push(el)
            }
        })

        if (matches.length > 0) {
            // Scroll to first match
            matches[0].scrollIntoView({ behavior: 'smooth', block: 'center' })

            // Highlight all matches temporarily
            this.highlightElements(matches)
        }

        return { found: matches.length }
    }

    /**
     * Extract first font-family from the full stack and strip quotes.
     * e.g., "'Roboto', Arial, sans-serif" → "Roboto"
     */
    private cleanFontFamily(fontFamilyFull: string): string {
        return fontFamilyFull
            .split(',')[0]
            .replace(/['"]/g, '')
            .trim()
    }

    /**
     * Convert computed color string (rgb/rgba) to hex using existing color-utils.
     * Falls back to raw value if parsing fails.
     */
    private computedColorToHex(colorValue: string): string {
        const rgba = parseColor(colorValue)
        if (rgba) {
            return rgbaToHex(rgba)
        }
        return colorValue
    }

    /**
     * Group typography styles by font-family.
     * Each group's styles are sorted by count descending.
     * Groups themselves are sorted by totalCount descending.
     */
    private groupByFamily(styles: ExtractedTypography[]): FontGroup[] {
        const groupMap = new Map<string, ExtractedTypography[]>()

        for (const style of styles) {
            const existing = groupMap.get(style.fontFamily)
            if (existing) {
                existing.push(style)
            } else {
                groupMap.set(style.fontFamily, [style])
            }
        }

        return Array.from(groupMap.entries())
            .map(([fontFamily, groupStyles]) => ({
                fontFamily,
                styles: groupStyles.sort((a, b) => b.count - a.count),
                totalCount: groupStyles.reduce((sum, s) => sum + s.count, 0),
            }))
            .sort((a, b) => b.totalCount - a.totalCount)
    }

    /**
     * Temporarily highlight matching elements on the page with a pulsing outline.
     * Removes highlight after 2 seconds.
     */
    private highlightElements(elements: Element[]): void {
        const HIGHLIGHT_CLASS = 'style-extractor-typo-highlight'
        const HIGHLIGHT_DURATION = 2000

        // Inject highlight style if not present
        if (!document.getElementById('style-extractor-typo-highlight-style')) {
            const style = document.createElement('style')
            style.id = 'style-extractor-typo-highlight-style'
            style.textContent = `
                .${HIGHLIGHT_CLASS} {
                    outline: 2px solid #0066ff !important;
                    outline-offset: 2px !important;
                    background-color: rgba(0, 102, 255, 0.08) !important;
                    transition: outline-color 0.3s, background-color 0.3s !important;
                }
            `
            document.head.appendChild(style)
        }

        // Add highlight class to all matching elements
        elements.forEach((el) => el.classList.add(HIGHLIGHT_CLASS))

        // Remove after duration
        setTimeout(() => {
            elements.forEach((el) => el.classList.remove(HIGHLIGHT_CLASS))
        }, HIGHLIGHT_DURATION)
    }
}
