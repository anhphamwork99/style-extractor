---
plan: 02
title: Color Palette UI Components
wave: 2
depends_on: [01]
files_modified:
  - src/popup/components/ColorSwatch.tsx
  - src/popup/components/ColorGroup.tsx
  - src/popup/components/ColorPalette.tsx
  - src/popup/Popup.tsx
  - src/popup/popup.css
autonomous: true
---

# Plan 02: Color Palette UI Components

## Objective

Build the Colors tab UI: color swatches with hex display, click-to-copy with format picker (hex/rgb/hsl), grouped display by usage type, sorted by frequency. Wire into Popup's colors tab.

## Context

Read existing files:
- `src/shared/types.ts` — ExtractedColor, ColorGroup, ColorPaletteData (from Plan 01)
- `src/shared/color-utils.ts` — formatRgb, formatHsl, isLightColor (from Plan 01)
- `src/popup/Popup.tsx` — has colors tab placeholder
- `src/popup/popup.css` — existing styles

## Tasks

<task id="02-01" type="auto">
<title>Create ColorSwatch component</title>
<description>
Create `src/popup/components/ColorSwatch.tsx`:

```tsx
import { useState, useRef, useEffect } from 'react'
import type { ExtractedColor } from '../../shared/types'
import { formatRgb, formatHsl, isLightColor } from '../../shared/color-utils'

type ColorFormat = 'hex' | 'rgb' | 'hsl'

interface ColorSwatchProps {
  color: ExtractedColor
}

export function ColorSwatch({ color }: ColorSwatchProps) {
  const [copied, setCopied] = useState(false)
  const [showFormats, setShowFormats] = useState(false)
  const formatRef = useRef<HTMLDivElement>(null)

  const isLight = isLightColor(color.rgb)
  const textColor = isLight ? '#000' : '#fff'

  // Close format picker on outside click
  useEffect(() => {
    if (!showFormats) return
    const handler = (e: MouseEvent) => {
      if (formatRef.current && !formatRef.current.contains(e.target as Node)) {
        setShowFormats(false)
      }
    }
    document.addEventListener('mousedown', handler)
    return () => document.removeEventListener('mousedown', handler)
  }, [showFormats])

  const getFormattedValue = (format: ColorFormat): string => {
    switch (format) {
      case 'hex': return color.hex
      case 'rgb': return formatRgb(color.rgb)
      case 'hsl': return formatHsl(color.hsl)
    }
  }

  const handleCopy = async (format: ColorFormat = 'hex') => {
    const value = getFormattedValue(format)
    try {
      await navigator.clipboard.writeText(value)
      setCopied(true)
      setShowFormats(false)
      setTimeout(() => setCopied(false), 1500)
    } catch {
      // fallback
      const el = document.createElement('textarea')
      el.value = value
      document.body.appendChild(el)
      el.select()
      document.execCommand('copy')
      document.body.removeChild(el)
      setCopied(true)
      setShowFormats(false)
      setTimeout(() => setCopied(false), 1500)
    }
  }

  const handleClick = () => {
    handleCopy('hex')
  }

  const handleContextMenu = (e: React.MouseEvent) => {
    e.preventDefault()
    setShowFormats(!showFormats)
  }

  return (
    <div className="color-swatch-container">
      <div
        className={`color-swatch ${copied ? 'copied' : ''}`}
        style={{ backgroundColor: color.hex }}
        onClick={handleClick}
        onContextMenu={handleContextMenu}
        title={`${color.hex} • ${color.count} uses • Right-click for formats`}
      >
        <span className="swatch-label" style={{ color: textColor }}>
          {copied ? '✓' : color.hex}
        </span>
      </div>

      {/* Format picker (right-click menu) */}
      {showFormats && (
        <div className="color-format-picker" ref={formatRef}>
          <button onClick={() => handleCopy('hex')} className="format-option">
            <span className="format-name">HEX</span>
            <span className="format-value">{color.hex}</span>
          </button>
          <button onClick={() => handleCopy('rgb')} className="format-option">
            <span className="format-name">RGB</span>
            <span className="format-value">{formatRgb(color.rgb)}</span>
          </button>
          <button onClick={() => handleCopy('hsl')} className="format-option">
            <span className="format-name">HSL</span>
            <span className="format-value">{formatHsl(color.hsl)}</span>
          </button>
        </div>
      )}

      <div className="swatch-meta">
        <span className="swatch-count">{color.count}×</span>
      </div>
    </div>
  )
}
```
</description>
<done>ColorSwatch with click-copy-hex, right-click format picker (hex/rgb/hsl)</done>
</task>

<task id="02-02" type="auto">
<title>Create ColorGroupPanel component</title>
<description>
Create `src/popup/components/ColorGroupPanel.tsx`:

```tsx
import type { ColorGroup } from '../../shared/types'
import { ColorSwatch } from './ColorSwatch'

interface ColorGroupPanelProps {
  group: ColorGroup
}

const ICONS: Record<string, string> = {
  typography: '🔤',
  background: '🎨',
  border: '🔲',
}

export function ColorGroupPanel({ group }: ColorGroupPanelProps) {
  return (
    <div className="color-group">
      <div className="color-group-header">
        <span className="color-group-icon">{ICONS[group.type] || '●'}</span>
        <span className="color-group-title">{group.label}</span>
        <span className="color-group-count">{group.colors.length}</span>
      </div>
      <div className="color-grid">
        {group.colors.map((color) => (
          <ColorSwatch key={color.hex} color={color} />
        ))}
      </div>
    </div>
  )
}
```
</description>
<done>ColorGroupPanel renders header + grid of ColorSwatches per group</done>
</task>

<task id="02-03" type="auto">
<title>Create ColorPalette container component</title>
<description>
Create `src/popup/components/ColorPalette.tsx`:

```tsx
import { useState, useEffect } from 'react'
import type { ColorPaletteData } from '../../shared/types'
import { sendToContentScript } from '../../shared/messaging'
import { ColorGroupPanel } from './ColorGroupPanel'
import { ColorSwatch } from './ColorSwatch'

type ViewMode = 'grouped' | 'all'

export function ColorPalette() {
  const [data, setData] = useState<ColorPaletteData | null>(null)
  const [loading, setLoading] = useState(true)
  const [viewMode, setViewMode] = useState<ViewMode>('grouped')

  useEffect(() => {
    loadColors()
  }, [])

  const loadColors = async () => {
    setLoading(true)
    const response = await sendToContentScript<ColorPaletteData>({
      action: 'EXTRACT_COLORS',
    })

    if (response.success && response.data) {
      setData(response.data)
    }
    setLoading(false)
  }

  if (loading) {
    return (
      <div className="panel color-palette">
        <div className="loading-spinner">Scanning colors...</div>
      </div>
    )
  }

  if (!data || data.colors.length === 0) {
    return (
      <div className="panel color-palette">
        <p className="placeholder">No colors found on this page</p>
      </div>
    )
  }

  return (
    <div className="panel color-palette">
      {/* Header bar */}
      <div className="palette-header">
        <span className="palette-total">
          {data.colors.length} unique color{data.colors.length !== 1 ? 's' : ''}
        </span>
        <div className="palette-view-toggle">
          <button
            className={`view-btn ${viewMode === 'grouped' ? 'active' : ''}`}
            onClick={() => setViewMode('grouped')}
            title="Group by usage"
          >
            ☰
          </button>
          <button
            className={`view-btn ${viewMode === 'all' ? 'active' : ''}`}
            onClick={() => setViewMode('all')}
            title="Show all"
          >
            ▦
          </button>
        </div>
      </div>

      {/* Grouped view */}
      {viewMode === 'grouped' && (
        <div className="palette-groups">
          {data.groups.map((group) => (
            <ColorGroupPanel key={group.type} group={group} />
          ))}
        </div>
      )}

      {/* All colors view */}
      {viewMode === 'all' && (
        <div className="color-grid color-grid-all">
          {data.colors.map((color) => (
            <ColorSwatch key={color.hex} color={color} />
          ))}
        </div>
      )}
    </div>
  )
}
```
</description>
<done>ColorPalette with grouped/all view toggle, loading state, color count</done>
</task>

<task id="02-04" type="auto">
<title>Wire ColorPalette into Popup</title>
<description>
Update `src/popup/Popup.tsx`:

1. Import:
```tsx
import { ColorPalette } from './components/ColorPalette'
```

2. Replace the colors tab placeholder:

Replace:
```tsx
{activeTab === 'colors' && (
    <div className="panel">
        <p className="placeholder">Colors will appear here</p>
    </div>
)}
```

With:
```tsx
{activeTab === 'colors' && <ColorPalette />}
```
</description>
<done>Colors tab renders ColorPalette component</done>
</task>

<task id="02-05" type="auto">
<title>Add color palette CSS styles</title>
<description>
Append to `src/popup/popup.css`:

```css
/* ═══════════════════════════════════════════════════
   Color Palette Styles (Phase 4)
   ═══════════════════════════════════════════════════ */

/* Palette Header */
.palette-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 8px 12px;
  margin-bottom: 8px;
}

.palette-total {
  font-size: 12px;
  color: #888;
  font-weight: 500;
}

.palette-view-toggle {
  display: flex;
  gap: 2px;
  background: #2d2d44;
  border-radius: 6px;
  padding: 2px;
}

.view-btn {
  background: transparent;
  border: none;
  color: #666;
  padding: 4px 8px;
  border-radius: 4px;
  cursor: pointer;
  font-size: 12px;
  transition: all 0.15s;
}

.view-btn.active {
  background: rgba(255, 255, 255, 0.1);
  color: #fff;
}

.view-btn:hover {
  color: #aaa;
}

/* Color Grid */
.color-grid {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(72px, 1fr));
  gap: 8px;
  padding: 0 4px;
}

.color-grid-all {
  padding: 0 8px;
}

/* Color Swatch */
.color-swatch-container {
  position: relative;
  display: flex;
  flex-direction: column;
  align-items: center;
}

.color-swatch {
  width: 100%;
  aspect-ratio: 1;
  border-radius: 8px;
  display: flex;
  align-items: center;
  justify-content: center;
  cursor: pointer;
  transition: transform 0.15s, box-shadow 0.15s;
  border: 1px solid rgba(255, 255, 255, 0.08);
  position: relative;
  overflow: hidden;
}

.color-swatch:hover {
  transform: scale(1.08);
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.4);
  z-index: 2;
}

.color-swatch.copied {
  animation: swatchPulse 0.3s ease;
}

@keyframes swatchPulse {
  0% { transform: scale(1); }
  50% { transform: scale(0.92); }
  100% { transform: scale(1); }
}

.swatch-label {
  font-size: 9px;
  font-family: 'SF Mono', 'Fira Code', monospace;
  font-weight: 600;
  text-transform: uppercase;
  opacity: 0;
  transition: opacity 0.15s;
  text-shadow: 0 1px 2px rgba(0, 0, 0, 0.3);
}

.color-swatch:hover .swatch-label,
.color-swatch.copied .swatch-label {
  opacity: 1;
}

.swatch-meta {
  margin-top: 4px;
  text-align: center;
}

.swatch-count {
  font-size: 10px;
  color: #666;
}

/* Format Picker */
.color-format-picker {
  position: absolute;
  top: calc(100% + 4px);
  left: 50%;
  transform: translateX(-50%);
  background: #2d2d44;
  border: 1px solid rgba(255, 255, 255, 0.1);
  border-radius: 8px;
  padding: 4px;
  z-index: 100;
  min-width: 180px;
  box-shadow: 0 8px 24px rgba(0, 0, 0, 0.5);
  animation: fadeIn 0.15s ease;
}

.format-option {
  display: flex;
  justify-content: space-between;
  align-items: center;
  width: 100%;
  padding: 6px 10px;
  background: transparent;
  border: none;
  color: #ddd;
  cursor: pointer;
  border-radius: 4px;
  transition: background 0.1s;
  font-size: 11px;
}

.format-option:hover {
  background: rgba(255, 255, 255, 0.08);
}

.format-name {
  font-weight: 600;
  color: #888;
  font-size: 10px;
  text-transform: uppercase;
  letter-spacing: 0.5px;
  min-width: 30px;
}

.format-value {
  font-family: 'SF Mono', 'Fira Code', monospace;
  font-size: 11px;
  color: #bbb;
}

/* Color Group */
.color-group {
  margin-bottom: 12px;
}

.color-group-header {
  display: flex;
  align-items: center;
  gap: 8px;
  padding: 6px 8px;
  margin-bottom: 8px;
}

.color-group-icon {
  font-size: 14px;
}

.color-group-title {
  font-size: 11px;
  font-weight: 600;
  text-transform: uppercase;
  letter-spacing: 0.5px;
  color: #888;
  flex: 1;
}

.color-group-count {
  font-size: 10px;
  color: #666;
  background: rgba(255, 255, 255, 0.06);
  padding: 1px 6px;
  border-radius: 10px;
}

/* Loading state */
.loading-spinner {
  text-align: center;
  padding: 40px 0;
  color: #888;
  font-size: 12px;
}
```
</description>
<done>Full CSS for color palette: grid, swatches, format picker, groups, loading</done>
</task>

<task id="02-06" type="auto">
<title>Build and verify integration</title>
<description>
1. Run `npm run build` — verify 0 TypeScript errors
2. Verify:
   - ColorPalette imports resolve
   - Popup renders ColorPalette in colors tab
   - All component imports chain correctly
3. Document build output
</description>
<done>Build successful, 0 TS errors, all colors components integrated</done>
</task>

## Verification

- [ ] ColorSwatch displays colored square with hex on hover
- [ ] Click swatch copies hex value
- [ ] Right-click opens format picker (hex/rgb/hsl)
- [ ] ColorGroupPanel shows header + swatches per group
- [ ] ColorPalette toggles between grouped and all views
- [ ] Colors tab in popup works (no more placeholder)
- [ ] Loading state while scanning
- [ ] Sorted by frequency (most used first)
- [ ] Build succeeds 0 TS errors

## must_haves

- [ ] Color swatches with hex display (COL-03)
- [ ] Click to copy hex (COL-04)
- [ ] Right-click for format picker: hex/rgb/hsl (COL-04)
- [ ] Colors grouped by usage type (COL-02)
- [ ] Sorted by frequency (COL-05)
- [ ] Integrated into Colors tab in popup
