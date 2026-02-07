---
plan: 03
title: Integrate Properties Panel into Popup
wave: 2
depends_on: [01, 02]
files_modified:
  - src/popup/Popup.tsx
  - src/popup/popup.css
autonomous: true
---

# Plan 03: Integrate Properties Panel into Popup

## Objective

Wire PropertiesPanel into Popup.tsx. When element is selected, show the properties panel instead of the overview placeholder. Add comprehensive CSS styles for all panel components (sections, box model, property rows).

## Context

Read existing files:
- `src/popup/Popup.tsx` — current popup with selectedElement state
- `src/popup/popup.css` — current styles
- `src/popup/components/PropertiesPanel.tsx` — from Plan 02

## Tasks

<task id="03-01" type="auto">
<title>Update Popup.tsx to show PropertiesPanel</title>
<description>
Update `src/popup/Popup.tsx`:

1. Import PropertiesPanel:
```tsx
import { PropertiesPanel } from './components/PropertiesPanel'
```

2. Replace the `selectedElement && (...)` block in the overview tab with PropertiesPanel:

Replace:
```tsx
{selectedElement && (
    <div className="selected-element">
        ...all the inline element display...
    </div>
)}
```

With:
```tsx
{selectedElement && (
    <PropertiesPanel element={selectedElement} />
)}
```

3. The rest of Popup.tsx stays the same (stats, page info, placeholder, other tabs).

4. Remove the old inline element display markup entirely — PropertiesPanel replaces it.
</description>
<done>Popup.tsx uses PropertiesPanel component for element display</done>
</task>

<task id="03-02" type="auto">
<title>Add comprehensive properties panel styles</title>
<description>
Append to `src/popup/popup.css` — styles for all properties panel components.

**APPEND** (do not replace existing styles):

```css
/* ═══════════════════════════════════════════════════
   Properties Panel Styles (Phase 3)
   ═══════════════════════════════════════════════════ */

/* Properties Panel Container */
.properties-panel {
  display: flex;
  flex-direction: column;
  gap: 2px;
}

.properties-header {
  display: flex;
  align-items: center;
  gap: 6px;
  padding: 10px 12px;
  background: #2d2d44;
  border-radius: 8px;
  margin-bottom: 8px;
  flex-wrap: wrap;
}

/* Property Section */
.prop-section {
  background: #2d2d44;
  border-radius: 8px;
  overflow: hidden;
  margin-bottom: 2px;
}

.prop-section-header {
  display: flex;
  align-items: center;
  gap: 8px;
  width: 100%;
  padding: 8px 12px;
  background: transparent;
  border: none;
  color: #fff;
  cursor: pointer;
  font-size: 12px;
  text-align: left;
  transition: background 0.15s;
}

.prop-section-header:hover {
  background: rgba(255, 255, 255, 0.05);
}

.prop-section-icon {
  font-size: 14px;
  width: 20px;
  text-align: center;
}

.prop-section-title {
  font-weight: 600;
  flex: 1;
  text-transform: uppercase;
  letter-spacing: 0.5px;
  font-size: 11px;
  color: #ccc;
}

.prop-section-badge {
  background: rgba(0, 102, 255, 0.3);
  color: #74b9ff;
  font-size: 10px;
  font-weight: 600;
  padding: 1px 6px;
  border-radius: 10px;
  min-width: 18px;
  text-align: center;
}

.prop-section-chevron {
  color: #666;
  font-size: 12px;
  width: 16px;
  text-align: center;
}

.prop-section-body {
  padding: 0 8px 8px;
}

/* Property Row */
.property-row {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 4px 8px;
  border-radius: 4px;
  cursor: pointer;
  transition: background 0.1s;
  min-height: 28px;
}

.property-row:hover {
  background: rgba(255, 255, 255, 0.06);
}

.property-row.is-default {
  opacity: 0.4;
}

.property-row.is-default:hover {
  opacity: 0.7;
}

.property-label {
  color: #888;
  font-size: 11px;
  min-width: 80px;
  flex-shrink: 0;
}

.property-value {
  color: #ddd;
  font-size: 12px;
  font-family: 'SF Mono', 'Fira Code', 'Consolas', monospace;
  max-width: 200px;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
  text-align: right;
}

/* CSS Variable rows */
.css-var-name {
  color: #feca57;
  font-family: 'SF Mono', 'Fira Code', monospace;
  font-size: 11px;
}

.css-var-value {
  color: #74b9ff;
}

/* ═══════════════════════════════════════════════════
   Box Model Diagram
   ═══════════════════════════════════════════════════ */

.box-model {
  margin: 8px 0;
  position: relative;
}

.box-model-label,
.box-border-label,
.box-padding-label {
  position: absolute;
  font-size: 9px;
  text-transform: uppercase;
  letter-spacing: 0.5px;
  opacity: 0.6;
}

.box-model-label {
  top: 4px;
  left: 8px;
  color: #f8b739;
}

.box-border-label {
  top: 4px;
  left: 8px;
  color: #a0a0a0;
}

.box-padding-label {
  top: 4px;
  left: 8px;
  color: #7ecf8b;
}

.box-margin {
  background: rgba(248, 183, 57, 0.12);
  border: 1px dashed rgba(248, 183, 57, 0.3);
  border-radius: 6px;
  padding: 20px 24px;
  position: relative;
}

.box-border {
  background: rgba(160, 160, 160, 0.08);
  border: 1px solid rgba(160, 160, 160, 0.3);
  border-radius: 4px;
  padding: 20px 24px;
  position: relative;
}

.box-padding {
  background: rgba(126, 207, 139, 0.1);
  border: 1px dashed rgba(126, 207, 139, 0.3);
  border-radius: 3px;
  padding: 20px 24px;
  position: relative;
  min-height: 40px;
}

.box-content {
  background: rgba(116, 185, 255, 0.12);
  border: 1px solid rgba(116, 185, 255, 0.3);
  border-radius: 2px;
  padding: 8px 12px;
  text-align: center;
  color: #74b9ff;
  font-size: 12px;
  font-weight: 500;
  font-family: 'SF Mono', 'Fira Code', monospace;
}

.box-val {
  position: absolute;
  font-size: 10px;
  font-family: 'SF Mono', 'Fira Code', monospace;
  color: #ddd;
}

.box-val-top {
  top: 4px;
  left: 50%;
  transform: translateX(-50%);
}

.box-val-right {
  right: 6px;
  top: 50%;
  transform: translateY(-50%);
}

.box-val-bottom {
  bottom: 4px;
  left: 50%;
  transform: translateX(-50%);
}

.box-val-left {
  left: 6px;
  top: 50%;
  transform: translateY(-50%);
}

/* ═══════════════════════════════════════════════════
   Scrollable panel for properties
   ═══════════════════════════════════════════════════ */

.panel {
  overflow-y: auto;
  max-height: calc(100vh - 120px);
  scrollbar-width: thin;
  scrollbar-color: #444 transparent;
}

.panel::-webkit-scrollbar {
  width: 6px;
}

.panel::-webkit-scrollbar-track {
  background: transparent;
}

.panel::-webkit-scrollbar-thumb {
  background: #444;
  border-radius: 3px;
}

.panel::-webkit-scrollbar-thumb:hover {
  background: #555;
}

/* Animations */
@keyframes fadeIn {
  from { opacity: 0; transform: translateY(4px); }
  to { opacity: 1; transform: translateY(0); }
}

.properties-panel {
  animation: fadeIn 0.2s ease;
}
```
</description>
<done>All styles for properties panel, sections, box model, scrollbar, animations appended</done>
</task>

<task id="03-03" type="auto">
<title>Build and verify full integration</title>
<description>
1. Run `npm run build` — verify 0 TypeScript errors
2. Check all component imports resolve correctly
3. Verify:
   - PropertiesPanel imports PropertySection, BoxModelDiagram, CSSVariablesSection
   - Popup imports PropertiesPanel
   - Types are consistent across content script and popup
4. Document build results
</description>
<done>Build successful, all components integrate correctly, 0 TS errors</done>
</task>

## Verification

- [ ] PropertiesPanel shows in popup when element is selected
- [ ] Layout section shows display, position, sizing, flex/grid properties
- [ ] Typography section shows font, size, weight, color, etc.
- [ ] Background section shows color, image, size, etc.
- [ ] Border section shows width, style, color, radius per side
- [ ] Effects section shows opacity, shadow, transform, etc.
- [ ] Box model diagram shows margin, border, padding, content
- [ ] Click any property value copies it to clipboard
- [ ] CSS Variables section shows only when variables exist
- [ ] Default values are dimmed
- [ ] Non-default count badge on section headers
- [ ] Sections collapse/expand
- [ ] Build succeeds with 0 TS errors

## must_haves

- [ ] PropertiesPanel integrated into Popup.tsx (INS-03)
- [ ] Box model diagram visible (INS-04)
- [ ] Click-to-copy on all property values (INS-05)
- [ ] CSS Variables section functional (INS-06)
- [ ] All 5 property sections displayed
- [ ] Scrollable panel for long property lists
