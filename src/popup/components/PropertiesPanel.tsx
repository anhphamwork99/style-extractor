import type { InspectedElement } from '../../shared/types'
import { PropertySection } from './PropertySection'
import { BoxModelDiagram } from './BoxModelDiagram'
import { CSSVariablesSection } from './CSSVariablesSection'
import { Ruler, TextAa, PaintBucket, Square, Sparkle } from '@phosphor-icons/react'

interface PropertiesPanelProps {
    element: InspectedElement
    colorFormat?: 'hex' | 'rgb' | 'hsl'
}

export function PropertiesPanel({ element, colorFormat = 'hex' }: PropertiesPanelProps) {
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
                icon={<Ruler size={14} />}
                properties={element.layout as unknown as Record<string, string>}
                defaultOpen={true}
            />

            <PropertySection
                title="Typography"
                icon={<TextAa size={14} />}
                properties={element.typography as unknown as Record<string, string>}
                defaultOpen={true}
                colorFormat={colorFormat}
            />

            <PropertySection
                title="Background"
                icon={<PaintBucket size={14} />}
                properties={element.background as unknown as Record<string, string>}
                colorFormat={colorFormat}
            />

            <PropertySection
                title="Border"
                icon={<Square size={14} />}
                properties={element.border as unknown as Record<string, string>}
                colorFormat={colorFormat}
            />

            <PropertySection
                title="Effects"
                icon={<Sparkle size={14} />}
                properties={element.effects as unknown as Record<string, string>}
                colorFormat={colorFormat}
            />

            {/* CSS Variables */}
            <CSSVariablesSection variables={element.cssVariables} />
        </div>
    )
}
