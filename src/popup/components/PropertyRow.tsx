import { useState } from 'react'
import { Check } from '@phosphor-icons/react'

interface PropertyRowProps {
    label: string
    value: string
    isDefault?: boolean  // dim if value is browser default
}

/** Extract a CSS color from the value string, or return null */
function extractColor(value: string): string | null {
    // Match hex colors
    const hexMatch = value.match(/^(#[0-9a-fA-F]{3,8})$/)
    if (hexMatch) return hexMatch[1]

    // Match rgb/rgba/hsl/hsla
    const fnMatch = value.match(/^((?:rgba?|hsla?)\([^)]+\))$/)
    if (fnMatch) return fnMatch[1]

    return null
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

    const colorValue = extractColor(value)

    return (
        <div
            className={`property-row ${isDefault ? 'is-default' : ''}`}
            onClick={handleCopy}
            title={`Click to copy: ${value}`}
        >
            <span className="property-label">{label}</span>
            <span className="property-value">
                {copied ? <><Check size={12} /> Copied</> : (
                    <>
                        {colorValue && (
                            <span
                                className="property-color-swatch"
                                style={{ backgroundColor: colorValue }}
                            />
                        )}
                        {value}
                    </>
                )}
            </span>
        </div>
    )
}
