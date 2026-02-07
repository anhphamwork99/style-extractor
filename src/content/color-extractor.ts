import type { ColorPaletteData, ExtractedColor, ColorGroup, ColorUsageType } from '../shared/types'
import { parseColor, rgbaToHex, rgbaToHsl, isTransparent as isTransparentColor, type RGBA } from '../shared/color-utils'

interface RawColorEntry {
    rgba: RGBA
    usageType: ColorUsageType
}

export class ColorExtractor {
    /**
     * Scan all elements on the page and extract unique colors
     */
    extract(): ColorPaletteData {
        const rawEntries: RawColorEntry[] = []
        const elements = document.querySelectorAll('*')

        elements.forEach((el) => {
            const computed = window.getComputedStyle(el)
            this.extractFromProperty(computed.color, 'typography', rawEntries)
            this.extractFromProperty(computed.backgroundColor, 'background', rawEntries)
            this.extractFromProperty(computed.borderTopColor, 'border', rawEntries)
            this.extractFromProperty(computed.borderRightColor, 'border', rawEntries)
            this.extractFromProperty(computed.borderBottomColor, 'border', rawEntries)
            this.extractFromProperty(computed.borderLeftColor, 'border', rawEntries)
        })

        // Deduplicate and aggregate
        const colorMap = new Map<string, ExtractedColor>()

        for (const entry of rawEntries) {
            const hex = rgbaToHex(entry.rgba)
            const existing = colorMap.get(hex)

            if (existing) {
                existing.count++
                if (!existing.usageTypes.includes(entry.usageType)) {
                    existing.usageTypes.push(entry.usageType)
                }
            } else {
                const hsl = rgbaToHsl(entry.rgba)
                colorMap.set(hex, {
                    raw: `rgb(${entry.rgba.r}, ${entry.rgba.g}, ${entry.rgba.b})`,
                    hex,
                    rgb: entry.rgba,
                    hsl,
                    usageTypes: [entry.usageType],
                    count: 1,
                    isTransparent: isTransparentColor(entry.rgba),
                })
            }
        }

        // Convert to array, filter transparent, sort by frequency
        const colors = Array.from(colorMap.values())
            .filter((c) => !c.isTransparent)
            .sort((a, b) => b.count - a.count)

        // Group by usage type
        const groups = this.groupByUsage(colors)

        return {
            colors,
            groups,
            totalElements: elements.length,
        }
    }

    private extractFromProperty(value: string, usageType: ColorUsageType, entries: RawColorEntry[]) {
        const rgba = parseColor(value)
        if (rgba) {
            entries.push({ rgba, usageType })
        }
    }

    private groupByUsage(colors: ExtractedColor[]): ColorGroup[] {
        const groupMap: Record<ColorUsageType, ExtractedColor[]> = {
            typography: [],
            background: [],
            border: [],
        }

        for (const color of colors) {
            for (const usage of color.usageTypes) {
                // Add reference (not copy) — same color can appear in multiple groups
                if (!groupMap[usage].find((c) => c.hex === color.hex)) {
                    groupMap[usage].push(color)
                }
            }
        }

        const labels: Record<ColorUsageType, string> = {
            typography: 'Typography',
            background: 'Backgrounds',
            border: 'Borders',
        }

        return Object.entries(groupMap)
            .filter(([, colors]) => colors.length > 0)
            .map(([type, colors]) => ({
                type: type as ColorUsageType,
                label: labels[type as ColorUsageType],
                colors: colors.sort((a, b) => b.count - a.count),
            }))
    }
}
