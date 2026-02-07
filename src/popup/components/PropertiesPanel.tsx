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
                properties={element.layout as unknown as Record<string, string>}
                defaultOpen={true}
            />

            <PropertySection
                title="Typography"
                icon="🔤"
                properties={element.typography as unknown as Record<string, string>}
                defaultOpen={true}
            />

            <PropertySection
                title="Background"
                icon="🎨"
                properties={element.background as unknown as Record<string, string>}
            />

            <PropertySection
                title="Border"
                icon="🔲"
                properties={element.border as unknown as Record<string, string>}
            />

            <PropertySection
                title="Effects"
                icon="✨"
                properties={element.effects as unknown as Record<string, string>}
            />

            {/* CSS Variables */}
            <CSSVariablesSection variables={element.cssVariables} />
        </div>
    )
}
