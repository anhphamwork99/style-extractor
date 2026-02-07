import { useState } from 'react'
import type { CSSVariable } from '../../shared/types'
import { Lightning, CaretDown, CaretRight, Check } from '@phosphor-icons/react'

interface CSSVariablesSectionProps {
    variables: CSSVariable[]
}

export function CSSVariablesSection({ variables }: CSSVariablesSectionProps) {
    const [isOpen, setIsOpen] = useState(false)

    if (variables.length === 0) return null

    return (
        <div className={`prop-section ${isOpen ? 'open' : ''}`}>
            <button className="prop-section-header" onClick={() => setIsOpen(!isOpen)}>
                <span className="prop-section-icon"><Lightning size={14} /></span>
                <span className="prop-section-title">CSS Variables</span>
                <span className="prop-section-badge">{variables.length}</span>
                <span className="prop-section-chevron">{isOpen ? <CaretDown size={12} /> : <CaretRight size={12} />}</span>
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
                {copied ? <><Check size={12} /> Copied</> : variable.resolved || variable.value}
            </span>
        </div>
    )
}
