import { useState } from 'react'
import type { ExtractedTypography } from '../../shared/types'
import { sendToContentScript } from '../../shared/messaging'

interface FontCardProps {
    style: ExtractedTypography
}

export function FontCard({ style }: FontCardProps) {
    const [copied, setCopied] = useState<string | null>(null)
    const [locating, setLocating] = useState(false)

    const handleCopy = async (value: string, label: string) => {
        await navigator.clipboard.writeText(value)
        setCopied(label)
        setTimeout(() => setCopied(null), 1500)
    }

    const handleLocate = async () => {
        setLocating(true)
        await sendToContentScript({
            action: 'LOCATE_TYPOGRAPHY',
            data: { key: style.key },
        })
        // Reset after highlight duration (2s in extractor)
        setTimeout(() => setLocating(false), 2200)
    }

    return (
        <div className="font-card">
            {/* Sample text preview — rendered in the actual font */}
            <div
                className="font-card-sample"
                style={{
                    fontFamily: style.fontFamilyFull,
                    fontSize: style.fontSize,
                    fontWeight: style.fontWeight,
                    lineHeight: style.lineHeight,
                    letterSpacing: style.letterSpacing,
                    color: style.colorRaw,
                }}
            >
                {style.sample || 'Aa'}
            </div>

            {/* Properties row */}
            <div className="font-card-props">
                <button
                    className={`font-prop ${copied === 'size' ? 'copied' : ''}`}
                    onClick={() => handleCopy(style.fontSize, 'size')}
                    title="Click to copy font-size"
                >
                    {style.fontSize}
                </button>
                <button
                    className={`font-prop ${copied === 'weight' ? 'copied' : ''}`}
                    onClick={() => handleCopy(style.fontWeight, 'weight')}
                    title="Click to copy font-weight"
                >
                    {style.fontWeight}
                </button>
                <button
                    className={`font-prop ${copied === 'lh' ? 'copied' : ''}`}
                    onClick={() => handleCopy(style.lineHeight, 'lh')}
                    title="Click to copy line-height"
                >
                    {style.lineHeight}
                </button>
                {/* Color swatch */}
                <button
                    className={`font-prop font-prop-color ${copied === 'color' ? 'copied' : ''}`}
                    onClick={() => handleCopy(style.colorHex, 'color')}
                    title="Click to copy color"
                >
                    <span
                        className="font-color-dot"
                        style={{ backgroundColor: style.colorHex }}
                    />
                    {style.colorHex}
                </button>
            </div>

            {/* Footer: count + locate */}
            <div className="font-card-footer">
                <span className="font-card-count">
                    {style.count} element{style.count !== 1 ? 's' : ''}
                </span>
                <button
                    className={`font-card-locate ${locating ? 'locating' : ''}`}
                    onClick={handleLocate}
                    title="Locate on page"
                    disabled={locating}
                >
                    {locating ? '⟳' : '⊙'} Locate
                </button>
            </div>
        </div>
    )
}
