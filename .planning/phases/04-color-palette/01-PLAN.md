---
plan: 01
title: Color Extraction Engine
wave: 1
depends_on: []
files_modified:
  - src/shared/types.ts
  - src/shared/color-utils.ts
  - src/content/color-extractor.ts
  - src/content/content.ts
autonomous: true
---

# Plan 01: Color Extraction Engine

## Objective

Create the color extraction system: scan all page elements, extract color properties (text, background, border), deduplicate, group by usage type, sort by frequency. Includes color format conversion utilities.

## Context

Read existing files:
- `src/shared/types.ts` — add ExtractedColor, ColorGroup types
- `src/content/content.ts` — has `EXTRACT_COLORS` stub returning `{ colors: [] }`

## Tasks

<task id="01-01" type="auto">
<title>Add color types to shared types</title>
<description>
Append to `src/shared/types.ts` (after existing types):

```typescript
// ═══════════════════════════════════════
// Color Palette Types (Phase 4)
// ═══════════════════════════════════════

export type ColorUsageType = 'typography' | 'background' | 'border'

export interface ExtractedColor {
  /** Original value from getComputedStyle */
  raw: string
  /** Normalized hex value (#RRGGBB or #RRGGBBAA) */
  hex: string
  /** RGB representation */
  rgb: { r: number; g: number; b: number; a: number }
  /** HSL representation */
  hsl: { h: number; s: number; l: number; a: number }
  /** Usage types where this color appears */
  usageTypes: ColorUsageType[]
  /** Number of elements using this color */
  count: number
  /** Is this color transparent/none */
  isTransparent: boolean
}

export interface ColorGroup {
  type: ColorUsageType
  label: string
  colors: ExtractedColor[]
}

export interface ColorPaletteData {
  /** All unique colors found */
  colors: ExtractedColor[]
  /** Colors grouped by usage type */
  groups: ColorGroup[]
  /** Total elements scanned */
  totalElements: number
}
```
</description>
<done>Color types added: ExtractedColor, ColorGroup, ColorPaletteData</done>
</task>

<task id="01-02" type="auto">
<title>Create color utility functions</title>
<description>
Create `src/shared/color-utils.ts` — pure utility functions for color parsing and conversion:

```typescript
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
```
</description>
<done>Color utils with parse, convert (hex/rgb/hsl), compare, distance, light/dark detection</done>
</task>

<task id="01-03" type="auto">
<title>Create ColorExtractor class in content script</title>
<description>
Create `src/content/color-extractor.ts`:

```typescript
import type { ColorPaletteData, ExtractedColor, ColorGroup, ColorUsageType } from '../shared/types'
import { parseColor, rgbaToHex, rgbaToHsl, isSameColor, isTransparent as isTransparentColor, type RGBA } from '../shared/color-utils'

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
```
</description>
<done>ColorExtractor scans all elements, extracts/deduplicates colors, groups by usage type</done>
</task>

<task id="01-04" type="auto">
<title>Wire ColorExtractor into content script</title>
<description>
Update `src/content/content.ts`:

1. Add import at top:
```typescript
import { ColorExtractor } from './color-extractor'
```

2. Add property in CSSBuilderContent class:
```typescript
private colorExtractor: ColorExtractor
```

3. In constructor, after `this.highlighter = new Highlighter()`:
```typescript
this.colorExtractor = new ColorExtractor()
```

4. Replace the EXTRACT_COLORS stub:
```typescript
case 'EXTRACT_COLORS':
    return { success: true, data: this.colorExtractor.extract() }
```
</description>
<done>EXTRACT_COLORS returns real color data from ColorExtractor</done>
</task>

## Verification

- [ ] ExtractedColor type with hex/rgb/hsl/count/usageTypes
- [ ] Color utils parse rgb(), rgba(), hex formats
- [ ] ColorExtractor scans all elements for color, backgroundColor, borderColor
- [ ] Colors deduplicated by hex value
- [ ] Transparent colors filtered out
- [ ] Colors sorted by frequency
- [ ] Grouped into Typography, Background, Border
- [ ] EXTRACT_COLORS message returns real data
- [ ] TypeScript compiles

## must_haves

- [ ] Page-wide color extraction from all elements (COL-01)
- [ ] Group colors by usage type (COL-02)
- [ ] Color count and sort by frequency (COL-05)
- [ ] Color format conversion (hex, rgb, hsl) (COL-04 enabler)
