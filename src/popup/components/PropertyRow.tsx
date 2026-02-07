import { useState } from 'react'
import { Check } from '@phosphor-icons/react'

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
                {copied ? <><Check size={12} /> Copied</> : value}
            </span>
        </div>
    )
}
