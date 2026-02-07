---
plan: 02
title: Build Properties Panel Components
wave: 1
depends_on: []
files_modified:
  - src/popup/components/PropertiesPanel.tsx
  - src/popup/components/PropertySection.tsx
  - src/popup/components/BoxModelDiagram.tsx
  - src/popup/components/CSSVariablesSection.tsx
  - src/popup/components/PropertyRow.tsx
autonomous: true
---

# Plan 02: Build Properties Panel Components

## Objective

Create React components for the CSS Properties Panel: sectioned property display (Layout, Typography, Background, Border, Effects), interactive Box Model diagram, CSS Variables section, and copy-to-clipboard for all values.

## Context

Read existing files:
- `src/shared/types.ts` — InspectedElement with property sections (after Plan 01)
- `src/popup/Popup.tsx` — current popup layout
- `src/popup/popup.css` — current styles

## Tasks

<task id="02-01" type="auto">
<title>Create PropertyRow component with copy-to-clipboard</title>
<description>
Create `src/popup/components/PropertyRow.tsx`:

```tsx
import { useState } from 'react'

interface PropertyRowProps {
  label: string
  value: string
  isDefault?: boolean  // dim if value is browser default
}

export function PropertyRow({ label, value, isDefault }: PropertyRowProps) {
  const [copied, setCopied] = useState(false)

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(value)
      setCopied(true)
      setTimeout(() => setCopied(false), 1500)
    } catch {
      // fallback: select text
      const el = document.createElement('textarea')
      el.value = value
      document.body.appendChild(el)
      el.select()
      document.execCommand('copy')
      document.body.removeChild(el)
      setCopied(true)
      setTimeout(() => setCopied(false), 1500)
    }
  }

  return (
    <div
      className={`property-row ${isDefault ? 'is-default' : ''}`}
      onClick={handleCopy}
      title={`Click to copy: ${value}`}
    >
      <span className="property-label">{label}</span>
      <span className="property-value">
        {copied ? '✓ Copied' : value}
      </span>
    </div>
  )
}
```
</description>
<done>PropertyRow component with click-to-copy and visual feedback</done>
</task>

<task id="02-02" type="auto">
<title>Create PropertySection collapsible component</title>
<description>
Create `src/popup/components/PropertySection.tsx`:

```tsx
import { useState } from 'react'
import { PropertyRow } from './PropertyRow'

interface PropertySectionProps {
  title: string
  icon: string
  properties: Record<string, string>
  defaultOpen?: boolean
  /** Labels to display (maps property key to human label) */
  labels?: Record<string, string>
  /** Default values to dim */
  defaults?: Record<string, string>
}

// Human-readable labels for CSS properties
const DEFAULT_LABELS: Record<string, string> = {
  display: 'Display',
  position: 'Position',
  top: 'Top', right: 'Right', bottom: 'Bottom', left: 'Left',
  width: 'Width', height: 'Height',
  minWidth: 'Min Width', maxWidth: 'Max Width',
  minHeight: 'Min Height', maxHeight: 'Max Height',
  overflow: 'Overflow', overflowX: 'Overflow X', overflowY: 'Overflow Y',
  float: 'Float', clear: 'Clear', zIndex: 'Z-Index',
  flexDirection: 'Flex Direction', flexWrap: 'Flex Wrap',
  justifyContent: 'Justify', alignItems: 'Align Items',
  alignSelf: 'Align Self', flex: 'Flex', gap: 'Gap',
  gridTemplateColumns: 'Grid Columns', gridTemplateRows: 'Grid Rows',
  fontFamily: 'Font', fontSize: 'Size', fontWeight: 'Weight',
  fontStyle: 'Style', lineHeight: 'Line Height',
  letterSpacing: 'Letter Spacing', textAlign: 'Text Align',
  textDecoration: 'Decoration', textTransform: 'Transform',
  color: 'Color', wordSpacing: 'Word Spacing', whiteSpace: 'White Space',
  backgroundColor: 'Background', backgroundImage: 'Image',
  backgroundSize: 'Size', backgroundPosition: 'Position',
  backgroundRepeat: 'Repeat', backgroundClip: 'Clip',
  borderTopWidth: 'Top Width', borderRightWidth: 'Right Width',
  borderBottomWidth: 'Bottom Width', borderLeftWidth: 'Left Width',
  borderTopStyle: 'Top Style', borderRightStyle: 'Right Style',
  borderBottomStyle: 'Bottom Style', borderLeftStyle: 'Left Style',
  borderTopColor: 'Top Color', borderRightColor: 'Right Color',
  borderBottomColor: 'Bottom Color', borderLeftColor: 'Left Color',
  borderTopLeftRadius: 'TL Radius', borderTopRightRadius: 'TR Radius',
  borderBottomRightRadius: 'BR Radius', borderBottomLeftRadius: 'BL Radius',
  outline: 'Outline', outlineOffset: 'Outline Offset',
  opacity: 'Opacity', boxShadow: 'Box Shadow', textShadow: 'Text Shadow',
  transform: 'Transform', transformOrigin: 'Transform Origin',
  transition: 'Transition', filter: 'Filter',
  backdropFilter: 'Backdrop Filter', mixBlendMode: 'Mix Blend',
  cursor: 'Cursor', pointerEvents: 'Pointer Events', visibility: 'Visibility',
  marginTop: 'Top', marginRight: 'Right', marginBottom: 'Bottom', marginLeft: 'Left',
  paddingTop: 'Top', paddingRight: 'Right', paddingBottom: 'Bottom', paddingLeft: 'Left',
  boxSizing: 'Box Sizing',
}

// Common default values to dim
const COMMON_DEFAULTS: Record<string, string> = {
  position: 'static',
  top: 'auto', right: 'auto', bottom: 'auto', left: 'auto',
  float: 'none', clear: 'none', zIndex: 'auto',
  overflow: 'visible', overflowX: 'visible', overflowY: 'visible',
  minWidth: '0px', maxWidth: 'none', minHeight: '0px', maxHeight: 'none',
  flexDirection: 'row', flexWrap: 'nowrap',
  justifyContent: 'normal', alignItems: 'normal', alignSelf: 'auto',
  flex: '0 1 auto', gap: 'normal',
  gridTemplateColumns: 'none', gridTemplateRows: 'none',
  fontStyle: 'normal', textDecoration: 'none solid rgb(0, 0, 0)',
  textTransform: 'none', letterSpacing: 'normal', wordSpacing: 'normal',
  whiteSpace: 'normal',
  backgroundImage: 'none', backgroundSize: 'auto',
  backgroundPosition: '0% 0%', backgroundRepeat: 'repeat',
  backgroundClip: 'border-box',
  borderTopWidth: '0px', borderRightWidth: '0px',
  borderBottomWidth: '0px', borderLeftWidth: '0px',
  borderTopStyle: 'none', borderRightStyle: 'none',
  borderBottomStyle: 'none', borderLeftStyle: 'none',
  borderTopLeftRadius: '0px', borderTopRightRadius: '0px',
  borderBottomRightRadius: '0px', borderBottomLeftRadius: '0px',
  outline: '', outlineOffset: '0px',
  opacity: '1', boxShadow: 'none', textShadow: 'none',
  transform: 'none', transformOrigin: '',
  transition: 'all 0s ease 0s', filter: 'none',
  backdropFilter: 'none', mixBlendMode: 'normal',
  pointerEvents: 'auto', visibility: 'visible',
}

export function PropertySection({ title, icon, properties, defaultOpen = false, labels, defaults }: PropertySectionProps) {
  const [isOpen, setIsOpen] = useState(defaultOpen)
  const mergedLabels = labels ? { ...DEFAULT_LABELS, ...labels } : DEFAULT_LABELS
  const mergedDefaults = defaults ? { ...COMMON_DEFAULTS, ...defaults } : COMMON_DEFAULTS

  // Count non-default properties for badge
  const nonDefaultCount = Object.entries(properties).filter(
    ([key, value]) => {
      const defaultVal = mergedDefaults[key]
      return defaultVal !== undefined && value !== defaultVal
    }
  ).length

  return (
    <div className={`prop-section ${isOpen ? 'open' : ''}`}>
      <button className="prop-section-header" onClick={() => setIsOpen(!isOpen)}>
        <span className="prop-section-icon">{icon}</span>
        <span className="prop-section-title">{title}</span>
        {nonDefaultCount > 0 && (
          <span className="prop-section-badge">{nonDefaultCount}</span>
        )}
        <span className="prop-section-chevron">{isOpen ? '▾' : '▸'}</span>
      </button>
      {isOpen && (
        <div className="prop-section-body">
          {Object.entries(properties).map(([key, value]) => (
            <PropertyRow
              key={key}
              label={mergedLabels[key] || key}
              value={value}
              isDefault={mergedDefaults[key] !== undefined && value === mergedDefaults[key]}
            />
          ))}
        </div>
      )}
    </div>
  )
}
```
</description>
<done>PropertySection with collapsible UI, non-default count badge, label mapping</done>
</task>

<task id="02-03" type="auto">
<title>Create BoxModelDiagram component</title>
<description>
Create `src/popup/components/BoxModelDiagram.tsx` — visual box model à la Chrome DevTools:

```tsx
import type { BoxModelProperties } from '../../shared/types'

interface BoxModelDiagramProps {
  boxModel: BoxModelProperties
  width: number
  height: number
}

function formatPx(val: string): string {
  return val.replace('px', '').replace('0', '0')
}

export function BoxModelDiagram({ boxModel, width, height }: BoxModelDiagramProps) {
  return (
    <div className="box-model">
      <div className="box-model-label">margin</div>
      <div className="box-margin">
        <span className="box-val box-val-top">{formatPx(boxModel.marginTop)}</span>
        <span className="box-val box-val-right">{formatPx(boxModel.marginRight)}</span>
        <span className="box-val box-val-bottom">{formatPx(boxModel.marginBottom)}</span>
        <span className="box-val box-val-left">{formatPx(boxModel.marginLeft)}</span>

        <div className="box-border-label">border</div>
        <div className="box-border">

          <div className="box-padding-label">padding</div>
          <div className="box-padding">
            <span className="box-val box-val-top">{formatPx(boxModel.paddingTop)}</span>
            <span className="box-val box-val-right">{formatPx(boxModel.paddingRight)}</span>
            <span className="box-val box-val-bottom">{formatPx(boxModel.paddingBottom)}</span>
            <span className="box-val box-val-left">{formatPx(boxModel.paddingLeft)}</span>

            <div className="box-content">
              {width} × {height}
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
```
</description>
<done>BoxModelDiagram with nested margin → border → padding → content visualization</done>
</task>

<task id="02-04" type="auto">
<title>Create CSSVariablesSection component</title>
<description>
Create `src/popup/components/CSSVariablesSection.tsx`:

```tsx
import { useState } from 'react'
import type { CSSVariable } from '../../shared/types'

interface CSSVariablesSectionProps {
  variables: CSSVariable[]
}

export function CSSVariablesSection({ variables }: CSSVariablesSectionProps) {
  const [isOpen, setIsOpen] = useState(false)

  if (variables.length === 0) return null

  return (
    <div className={`prop-section ${isOpen ? 'open' : ''}`}>
      <button className="prop-section-header" onClick={() => setIsOpen(!isOpen)}>
        <span className="prop-section-icon">⚡</span>
        <span className="prop-section-title">CSS Variables</span>
        <span className="prop-section-badge">{variables.length}</span>
        <span className="prop-section-chevron">{isOpen ? '▾' : '▸'}</span>
      </button>
      {isOpen && (
        <div className="prop-section-body">
          {variables.map((v) => (
            <CSSVariableRow key={v.name} variable={v} />
          ))}
        </div>
      )}
    </div>
  )
}

function CSSVariableRow({ variable }: { variable: CSSVariable }) {
  const [copied, setCopied] = useState(false)

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(`var(${variable.name})`)
      setCopied(true)
      setTimeout(() => setCopied(false), 1500)
    } catch {
      // silent fail
    }
  }

  return (
    <div className="property-row css-var-row" onClick={handleCopy} title={`Click to copy: var(${variable.name})`}>
      <span className="property-label css-var-name">{variable.name}</span>
      <span className="property-value css-var-value">
        {copied ? '✓ Copied' : variable.resolved || variable.value}
      </span>
    </div>
  )
}
```
</description>
<done>CSSVariablesSection with collapsible list and copy var() syntax</done>
</task>

<task id="02-05" type="auto">
<title>Create PropertiesPanel container component</title>
<description>
Create `src/popup/components/PropertiesPanel.tsx` — assembles all sections:

```tsx
import type { InspectedElement } from '../../shared/types'
import { PropertySection } from './PropertySection'
import { BoxModelDiagram } from './BoxModelDiagram'
import { CSSVariablesSection } from './CSSVariablesSection'

interface PropertiesPanelProps {
  element: InspectedElement
}

export function PropertiesPanel({ element }: PropertiesPanelProps) {
  return (
    <div className="properties-panel">
      {/* Element Header */}
      <div className="properties-header">
        <span className="element-tag">&lt;{element.tagName}&gt;</span>
        {element.id && <span className="element-id">#{element.id}</span>}
        {element.className && (
          <span className="element-class">.{element.className.split(' ')[0]}</span>
        )}
        <span className="element-dims">
          {element.dimensions.width}×{element.dimensions.height}
        </span>
      </div>

      {/* Box Model Diagram */}
      <BoxModelDiagram
        boxModel={element.boxModel}
        width={element.dimensions.width}
        height={element.dimensions.height}
      />

      {/* Property Sections */}
      <PropertySection
        title="Layout"
        icon="📐"
        properties={element.layout}
        defaultOpen={true}
      />

      <PropertySection
        title="Typography"
        icon="🔤"
        properties={element.typography}
        defaultOpen={true}
      />

      <PropertySection
        title="Background"
        icon="🎨"
        properties={element.background}
      />

      <PropertySection
        title="Border"
        icon="🔲"
        properties={element.border}
      />

      <PropertySection
        title="Effects"
        icon="✨"
        properties={element.effects}
      />

      {/* CSS Variables */}
      <CSSVariablesSection variables={element.cssVariables} />
    </div>
  )
}
```
</description>
<done>PropertiesPanel assembles header + box model + 5 sections + CSS variables</done>
</task>

## Verification

- [ ] All 5 component files created in src/popup/components/
- [ ] PropertyRow handles copy-to-clipboard with fallback
- [ ] PropertySection collapses/expands, shows non-default count badge
- [ ] BoxModelDiagram renders margin/border/padding/content nested layout
- [ ] CSSVariablesSection only shows when variables exist
- [ ] PropertiesPanel assembles all sections in correct order
- [ ] TypeScript compiles without errors

## must_haves

- [ ] PropertyRow with click-to-copy (INS-05)
- [ ] PropertySection with collapsible sections (INS-03)
- [ ] BoxModelDiagram visualization (INS-04)
- [ ] CSSVariablesSection (INS-06)
- [ ] PropertiesPanel with Layout, Typography, Background, Border, Effects
- [ ] Non-default property highlighting
