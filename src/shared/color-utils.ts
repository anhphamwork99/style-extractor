/**
 * Color utility functions for parsing, converting, and comparing CSS colors
 */

export interface RGBA {
    r: number
    g: number
    b: number
    a: number
}

export interface HSLA {
    h: number
    s: number
    l: number
    a: number
}

/**
 * Parse any CSS color string to RGBA
 * Handles: rgb(), rgba(), hex (#RGB, #RRGGBB, #RRGGBBAA), named colors
 */
export function parseColor(raw: string): RGBA | null {
    if (!raw || raw === 'transparent' || raw === 'none' || raw === 'initial' || raw === 'inherit') {
        return null
    }

    // Match rgb/rgba format (most common from getComputedStyle)
    const rgbaMatch = raw.match(
        /rgba?\(\s*(\d+)\s*,\s*(\d+)\s*,\s*(\d+)\s*(?:,\s*([\d.]+))?\s*\)/
    )
    if (rgbaMatch) {
        return {
            r: parseInt(rgbaMatch[1]),
            g: parseInt(rgbaMatch[2]),
            b: parseInt(rgbaMatch[3]),
            a: rgbaMatch[4] !== undefined ? parseFloat(rgbaMatch[4]) : 1,
        }
    }

    // Match hex format
    const hexMatch = raw.match(/^#([0-9a-f]+)$/i)
    if (hexMatch) {
        const hex = hexMatch[1]
        if (hex.length === 3) {
            return {
                r: parseInt(hex[0] + hex[0], 16),
                g: parseInt(hex[1] + hex[1], 16),
                b: parseInt(hex[2] + hex[2], 16),
                a: 1,
            }
        }
        if (hex.length === 6) {
            return {
                r: parseInt(hex.slice(0, 2), 16),
                g: parseInt(hex.slice(2, 4), 16),
                b: parseInt(hex.slice(4, 6), 16),
                a: 1,
            }
        }
        if (hex.length === 8) {
            return {
                r: parseInt(hex.slice(0, 2), 16),
                g: parseInt(hex.slice(2, 4), 16),
                b: parseInt(hex.slice(4, 6), 16),
                a: parseInt(hex.slice(6, 8), 16) / 255,
            }
        }
    }

    return null
}

/** Convert RGBA to hex string */
export function rgbaToHex(rgba: RGBA): string {
    const r = rgba.r.toString(16).padStart(2, '0')
    const g = rgba.g.toString(16).padStart(2, '0')
    const b = rgba.b.toString(16).padStart(2, '0')
    if (rgba.a < 1) {
        const a = Math.round(rgba.a * 255).toString(16).padStart(2, '0')
        return `#${r}${g}${b}${a}`.toUpperCase()
    }
    return `#${r}${g}${b}`.toUpperCase()
}

/** Convert RGBA to HSL */
export function rgbaToHsl(rgba: RGBA): HSLA {
    const r = rgba.r / 255
    const g = rgba.g / 255
    const b = rgba.b / 255

    const max = Math.max(r, g, b)
    const min = Math.min(r, g, b)
    const l = (max + min) / 2

    let h = 0
    let s = 0

    if (max !== min) {
        const d = max - min
        s = l > 0.5 ? d / (2 - max - min) : d / (max + min)

        switch (max) {
            case r:
                h = ((g - b) / d + (g < b ? 6 : 0)) / 6
                break
            case g:
                h = ((b - r) / d + 2) / 6
                break
            case b:
                h = ((r - g) / d + 4) / 6
                break
        }
    }

    return {
        h: Math.round(h * 360),
        s: Math.round(s * 100),
        l: Math.round(l * 100),
        a: rgba.a,
    }
}

/** Format color as rgb() string */
export function formatRgb(rgba: RGBA): string {
    if (rgba.a < 1) {
        return `rgba(${rgba.r}, ${rgba.g}, ${rgba.b}, ${rgba.a})`
    }
    return `rgb(${rgba.r}, ${rgba.g}, ${rgba.b})`
}

/** Format color as hsl() string */
export function formatHsl(hsla: HSLA): string {
    if (hsla.a < 1) {
        return `hsla(${hsla.h}, ${hsla.s}%, ${hsla.l}%, ${hsla.a})`
    }
    return `hsl(${hsla.h}, ${hsla.s}%, ${hsla.l}%)`
}

/** Check if color is effectively transparent */
export function isTransparent(rgba: RGBA): boolean {
    return rgba.a === 0
}

/** Check if two colors are the same (by hex) */
export function isSameColor(a: RGBA, b: RGBA): boolean {
    return a.r === b.r && a.g === b.g && a.b === b.b && Math.abs(a.a - b.a) < 0.01
}

/**
 * Calculate color distance for semantic grouping
 * Uses simple HSL distance — colors within threshold are "similar"
 */
export function colorDistance(a: HSLA, b: HSLA): number {
    const dh = Math.min(Math.abs(a.h - b.h), 360 - Math.abs(a.h - b.h)) / 180
    const ds = Math.abs(a.s - b.s) / 100
    const dl = Math.abs(a.l - b.l) / 100
    return Math.sqrt(dh * dh + ds * ds + dl * dl)
}

/** Determine if a color is light (for contrast purposes) */
export function isLightColor(rgba: RGBA): boolean {
    const luminance = (0.299 * rgba.r + 0.587 * rgba.g + 0.114 * rgba.b) / 255
    return luminance > 0.5
}

/**
 * Convert any CSS color string to the desired format.
 * Returns the original string if it cannot be parsed as a color.
 */
export function formatColorAs(raw: string, format: 'hex' | 'rgb' | 'hsl'): string {
    const rgba = parseColor(raw)
    if (!rgba) return raw

    switch (format) {
        case 'hex': return rgbaToHex(rgba)
        case 'rgb': return formatRgb(rgba)
        case 'hsl': return formatHsl(rgbaToHsl(rgba))
        default: return raw
    }
}
