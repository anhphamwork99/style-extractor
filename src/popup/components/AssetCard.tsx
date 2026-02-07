import type { ExtractedAsset } from '../../shared/types'

interface AssetCardProps {
    asset: ExtractedAsset
}

export function AssetCard({ asset }: AssetCardProps) {
    const handleDownload = async () => {
        try {
            if (asset.url.startsWith('data:')) {
                // Data URI (SVGs) — direct download
                triggerDownload(asset.url, asset.fileName)
            } else {
                // URL-based assets — fetch as blob for cross-origin support
                const response = await fetch(asset.url)
                const blob = await response.blob()
                const blobUrl = URL.createObjectURL(blob)
                triggerDownload(blobUrl, asset.fileName)
                // Clean up blob URL after short delay
                setTimeout(() => URL.revokeObjectURL(blobUrl), 1000)
            }
        } catch (err) {
            console.error('[Style Extractor] Download failed:', err)
            // Fallback: open in new tab
            window.open(asset.url, '_blank')
        }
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
        <div className="asset-card" onClick={handleDownload} title={`Download ${asset.fileName}`}>
            {/* Thumbnail */}
            <div className="asset-thumbnail">
                <img
                    src={asset.url}
                    alt={asset.fileName}
                    loading="lazy"
                    onError={(e) => {
                        // Replace broken images with a placeholder
                        const target = e.target as HTMLImageElement
                        target.style.display = 'none'
                        target.parentElement!.classList.add('asset-thumbnail-broken')
                    }}
                />
            </div>

            {/* Info bar */}
            <div className="asset-info">
                <span className="asset-dimensions">{dimensionText}</span>
                <span className={`asset-type-badge asset-type-${asset.type}`}>
                    {typeLabel[asset.type] || asset.type.toUpperCase()}
                </span>
            </div>

            {/* Download overlay */}
            <div className="asset-download-overlay">
                <span className="asset-download-icon">⬇</span>
            </div>
        </div>
    )
}
