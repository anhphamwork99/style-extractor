---
plan: 01
title: Extract Full CSS Properties from Element
wave: 1
depends_on: []
files_modified:
  - src/shared/types.ts
  - src/content/content.ts
autonomous: true
---

# Plan 01: Extract Full CSS Properties from Element

## Objective

Expand InspectedElement with comprehensive CSS properties organized by section (Layout, Typography, Background, Border, Effects). Update content script's extractElementData() to capture all properties.

## Context

Phase 2 established basic `computedStyles` with 7 properties. Phase 3 needs ~40+ properties organized into sections matching CSS Peeper's panel layout.

Read existing files:
- `src/shared/types.ts` — current InspectedElement
- `src/content/content.ts` — current extractElementData()

## Tasks

<task id="01-01" type="auto">
<title>Expand InspectedElement type with full properties</title>
<description>
Replace the basic `computedStyles` object with structured sections in InspectedElement.

Update `src/shared/types.ts`:

```typescript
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

// CSS Property sections for the properties panel
export interface LayoutProperties {
  display: string
  position: string
  top: string
  right: string
  bottom: string
  left: string
  width: string
  height: string
  minWidth: string
  maxWidth: string
  minHeight: string
  maxHeight: string
  overflow: string
  overflowX: string
  overflowY: string
  float: string
  clear: string
  zIndex: string
  // Flexbox
  flexDirection: string
  flexWrap: string
  justifyContent: string
  alignItems: string
  alignSelf: string
  flex: string
  gap: string
  // Grid
  gridTemplateColumns: string
  gridTemplateRows: string
}

export interface BoxModelProperties {
  marginTop: string
  marginRight: string
  marginBottom: string
  marginLeft: string
  paddingTop: string
  paddingRight: string
  paddingBottom: string
  paddingLeft: string
  boxSizing: string
}

export interface TypographyProperties {
  fontFamily: string
  fontSize: string
  fontWeight: string
  fontStyle: string
  lineHeight: string
  letterSpacing: string
  textAlign: string
  textDecoration: string
  textTransform: string
  color: string
  wordSpacing: string
  whiteSpace: string
}

export interface BackgroundProperties {
  backgroundColor: string
  backgroundImage: string
  backgroundSize: string
  backgroundPosition: string
  backgroundRepeat: string
  backgroundClip: string
}

export interface BorderProperties {
  borderTopWidth: string
  borderRightWidth: string
  borderBottomWidth: string
  borderLeftWidth: string
  borderTopStyle: string
  borderRightStyle: string
  borderBottomStyle: string
  borderLeftStyle: string
  borderTopColor: string
  borderRightColor: string
  borderBottomColor: string
  borderLeftColor: string
  borderTopLeftRadius: string
  borderTopRightRadius: string
  borderBottomRightRadius: string
  borderBottomLeftRadius: string
  outline: string
  outlineOffset: string
}

export interface EffectsProperties {
  opacity: string
  boxShadow: string
  textShadow: string
  transform: string
  transformOrigin: string
  transition: string
  filter: string
  backdropFilter: string
  mixBlendMode: string
  cursor: string
  pointerEvents: string
  visibility: string
}

export interface CSSVariable {
  name: string
  value: string
  resolved: string  // the computed value
}

// Element inspection types — expanded for Phase 3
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
  // Phase 3: Organized property sections
  layout: LayoutProperties
  boxModel: BoxModelProperties
  typography: TypographyProperties
  background: BackgroundProperties
  border: BorderProperties
  effects: EffectsProperties
  cssVariables: CSSVariable[]
  // Keep for backward compat until popup is updated
  computedStyles: {
    fontFamily: string
    fontSize: string
    fontWeight: string
    color: string
    backgroundColor: string
    display: string
    position: string
  }
}

// Page data types
export interface PageData {
  url: string
  title: string
  colorCount?: number
  fontCount?: number
  assetCount?: number
}
```
</description>
<done>InspectedElement has layout, boxModel, typography, background, border, effects sections and CSSVariable type</done>
</task>

<task id="01-02" type="auto">
<title>Update extractElementData in content script</title>
<description>
Update `src/content/content.ts` — replace the `extractElementData` method with a comprehensive version that populates all property sections.

Replace the `extractElementData` method (keep everything else unchanged):

```typescript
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
            backgroundColor: cs.backgroundColor,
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
        // Keep backward compat
        computedStyles: {
            fontFamily: cs.fontFamily,
            fontSize: cs.fontSize,
            fontWeight: cs.fontWeight,
            color: cs.color,
            backgroundColor: cs.backgroundColor,
            display: cs.display,
            position: cs.position,
        },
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
```

Import `CSSVariable` from types:
```typescript
import type { CSSVariable, ExtensionMessage, InspectedElement, PageData } from '../shared/types'
```
</description>
<done>extractElementData returns all property sections; extractCSSVariables scans inline + stylesheet variables</done>
</task>

## Verification

- [ ] InspectedElement has 6 property sections + cssVariables
- [ ] extractElementData populates all sections from getComputedStyle
- [ ] extractCSSVariables scans inline styles and matching CSS rules
- [ ] CORS errors handled gracefully for cross-origin stylesheets
- [ ] TypeScript compiles without errors
- [ ] Backward-compatible computedStyles still present

## must_haves

- [ ] InspectedElement with layout, boxModel, typography, background, border, effects
- [ ] CSSVariable interface with name, value, resolved
- [ ] extractCSSVariables with CORS-safe stylesheet scanning
- [ ] Backward-compatible computedStyles kept
