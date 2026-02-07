import { useState, type ReactNode } from 'react'
import { PropertyRow } from './PropertyRow'
import { CaretDown, CaretRight } from '@phosphor-icons/react'
import { formatColorAs } from '../../shared/color-utils'

interface PropertySectionProps {
    title: string
    icon: ReactNode
    properties: Record<string, string>
    defaultOpen?: boolean
    /** Labels to display (maps property key to human label) */
    labels?: Record<string, string>
    /** Default values to dim */
    defaults?: Record<string, string>
    /** Color format preference — if set, color values are converted */
    colorFormat?: 'hex' | 'rgb' | 'hsl'
}

// Property keys that contain color values
const COLOR_PROPERTY_KEYS = new Set([
    'color',
    'backgroundColor',
    'borderTopColor',
    'borderRightColor',
    'borderBottomColor',
    'borderLeftColor',
])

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

/**
 * Format value based on whether this property is a color.
 * Handles both pure color props and compound values with embedded colors.
 */
function formatValue(key: string, value: string, colorFormat?: 'hex' | 'rgb' | 'hsl'): string {
    if (!colorFormat) return value

    // Direct color properties — convert the whole value
    if (COLOR_PROPERTY_KEYS.has(key)) {
        return formatColorAs(value, colorFormat)
    }

    // Compound properties that may embed colors (outline, textDecoration, boxShadow, etc.)
    if (colorFormat !== 'rgb' && /rgba?\(/.test(value)) {
        return value.replace(/rgba?\([^)]+\)/g, match => formatColorAs(match, colorFormat))
    }

    return value
}

export function PropertySection({ title, icon, properties, defaultOpen = false, labels, defaults, colorFormat }: PropertySectionProps) {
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
                <span className="prop-section-chevron">{isOpen ? <CaretDown size={12} /> : <CaretRight size={12} />}</span>
            </button>
            {isOpen && (
                <div className="prop-section-body">
                    {Object.entries(properties).map(([key, value]) => (
                        <PropertyRow
                            key={key}
                            label={mergedLabels[key] || key}
                            value={formatValue(key, value, colorFormat)}
                            isDefault={mergedDefaults[key] !== undefined && value === mergedDefaults[key]}
                        />
                    ))}
                </div>
            )}
        </div>
    )
}
