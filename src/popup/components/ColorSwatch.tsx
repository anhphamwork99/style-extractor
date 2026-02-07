import { useState, useRef, useEffect } from 'react'
import type { ExtractedColor } from '../../shared/types'
import { formatRgb, formatHsl, isLightColor } from '../../shared/color-utils'
import { Check } from '@phosphor-icons/react'

type ColorFormat = 'hex' | 'rgb' | 'hsl'

interface ColorSwatchProps {
    color: ExtractedColor
    colorFormat?: 'hex' | 'rgb' | 'hsl'
}

export function ColorSwatch({ color, colorFormat = 'hex' }: ColorSwatchProps) {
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
        handleCopy(colorFormat)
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
                    {copied ? <Check size={14} /> : getFormattedValue(colorFormat)}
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
