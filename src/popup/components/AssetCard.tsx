import { useState } from 'react'
import type { ExtractedAsset } from '../../shared/types'
import { DownloadSimple, Copy, Check } from '@phosphor-icons/react'

interface AssetCardProps {
    asset: ExtractedAsset
}

export function AssetCard({ asset }: AssetCardProps) {
    const [copied, setCopied] = useState(false)

    const handleDownload = async (e: React.MouseEvent) => {
        e.stopPropagation()
        try {
            if (asset.url.startsWith('data:')) {
                triggerDownload(asset.url, asset.fileName)
            } else {
                const response = await fetch(asset.url)
                const blob = await response.blob()
                const blobUrl = URL.createObjectURL(blob)
                triggerDownload(blobUrl, asset.fileName)
                setTimeout(() => URL.revokeObjectURL(blobUrl), 1000)
            }
        } catch (err) {
            console.error('[Style Extractor] Download failed:', err)
            window.open(asset.url, '_blank')
        }
    }

    const handleCopyImage = async (e: React.MouseEvent) => {
        e.stopPropagation()
        try {
            if (asset.type === 'svg') {
                // SVG: copy as text markup
                let svgText: string
                if (asset.url.startsWith('data:image/svg+xml')) {
                    const comma = asset.url.indexOf(',')
                    const encoded = asset.url.slice(comma + 1)
                    svgText = asset.url.includes('base64')
                        ? atob(encoded)
                        : decodeURIComponent(encoded)
                } else {
                    const res = await fetch(asset.url)
                    svgText = await res.text()
                }
                await navigator.clipboard.writeText(svgText)
            } else {
                // Raster image: copy as PNG blob via canvas
                const pngBlob = await convertToPng(asset.url)
                await navigator.clipboard.write([
                    new ClipboardItem({ 'image/png': pngBlob })
                ])
            }
            setCopied(true)
            setTimeout(() => setCopied(false), 1500)
        } catch (err) {
            console.error('[Style Extractor] Copy failed:', err)
        }
    }

    const convertToPng = (url: string): Promise<Blob> => {
        return new Promise((resolve, reject) => {
            const img = new Image()
            img.crossOrigin = 'anonymous'
            img.onload = () => {
                const canvas = document.createElement('canvas')
                canvas.width = img.naturalWidth
                canvas.height = img.naturalHeight
                const ctx = canvas.getContext('2d')!
                ctx.drawImage(img, 0, 0)
                canvas.toBlob(blob => {
                    blob ? resolve(blob) : reject(new Error('Canvas toBlob failed'))
                }, 'image/png')
            }
            img.onerror = reject
            img.src = url
        })
    }

    const triggerDownload = (url: string, fileName: string) => {
        const a = document.createElement('a')
        a.href = url
        a.download = fileName
        document.body.appendChild(a)
        a.click()
        document.body.removeChild(a)
    }

    const typeLabel: Record<string, string> = {
        image: 'IMG',
        svg: 'SVG',
        background: 'BG',
    }

    const dimensionText = asset.width && asset.height
        ? `${asset.width} × ${asset.height}`
        : 'Unknown'

    return (
        <div className="asset-card" title={asset.fileName}>
            {/* Thumbnail */}
            <div className="asset-thumbnail">
                <img
                    src={asset.url}
                    alt={asset.fileName}
                    loading="lazy"
                    onError={(e) => {
                        const target = e.target as HTMLImageElement
                        target.style.display = 'none'
                        target.parentElement!.classList.add('asset-thumbnail-broken')
                    }}
                />
                {/* Hover actions */}
                <div className="asset-actions-overlay">
                    <button
                        className="asset-action-btn"
                        onClick={handleDownload}
                        title="Download asset"
                    >
                        <DownloadSimple size={16} weight="bold" />
                    </button>
                    <button
                        className="asset-action-btn"
                        onClick={handleCopyImage}
                        title={asset.type === 'svg' ? 'Copy SVG' : 'Copy image'}
                    >
                        {copied ? <Check size={16} weight="bold" /> : <Copy size={16} weight="bold" />}
                    </button>
                </div>
            </div>

            {/* Info bar */}
            <div className="asset-info">
                <span className="asset-dimensions">{dimensionText}</span>
                <span className={`asset-type-badge asset-type-${asset.type}`}>
                    {typeLabel[asset.type] || asset.type.toUpperCase()}
                </span>
            </div>
        </div>
    )
}
