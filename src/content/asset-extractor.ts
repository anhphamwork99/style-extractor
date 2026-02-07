import type { AssetData, ExtractedAsset, AssetType } from '../shared/types'

export class AssetExtractor {
    /**
     * Scan the page for all visual assets: <img>, inline <svg>, and CSS background-images.
     * Returns deduplicated asset list with dimensions.
     */
    extract(): AssetData {
        const assets: ExtractedAsset[] = []
        const seenUrls = new Set<string>()

        // 1. Extract <img> elements (AST-01)
        this.extractImages(assets, seenUrls)

        // 2. Extract inline <svg> elements (AST-02)
        this.extractSvgs(assets, seenUrls)

        // 3. Extract CSS background-images (AST-03)
        this.extractBackgrounds(assets, seenUrls)

        return {
            assets,
            counts: {
                images: assets.filter(a => a.type === 'image').length,
                svgs: assets.filter(a => a.type === 'svg').length,
                backgrounds: assets.filter(a => a.type === 'background').length,
            },
            totalScanned: document.querySelectorAll('*').length,
        }
    }

    // ─── <img> Elements ───────────────────────────────────

    private extractImages(assets: ExtractedAsset[], seen: Set<string>): void {
        const imgs = document.querySelectorAll('img')

        imgs.forEach((img) => {
            const src = img.currentSrc || img.src
            if (!src || src.startsWith('data:image/gif;base64,R0lGOD') || seen.has(src)) return

            // Skip tiny tracking pixels
            if (img.naturalWidth <= 1 && img.naturalHeight <= 1) return

            seen.add(src)

            assets.push({
                type: 'image',
                url: src,
                fileName: this.deriveFileName(src, 'image'),
                width: img.naturalWidth || img.width,
                height: img.naturalHeight || img.height,
                element: 'img',
                mimeType: this.guessMimeType(src),
            })
        })
    }

    // ─── Inline <svg> Elements ────────────────────────────

    private extractSvgs(assets: ExtractedAsset[], seen: Set<string>): void {
        const svgs = document.querySelectorAll('svg')

        svgs.forEach((svg, index) => {
            // Skip hidden or zero-dimension SVGs
            const rect = svg.getBoundingClientRect()
            if (rect.width === 0 && rect.height === 0) return

            // Serialize SVG to string
            const serializer = new XMLSerializer()
            const svgString = serializer.serializeToString(svg)

            // Create a fingerprint to deduplicate identical SVGs
            const fingerprint = `svg-${svgString.length}-${svgString.substring(0, 100)}`
            if (seen.has(fingerprint)) return
            seen.add(fingerprint)

            // Create data URI for thumbnail rendering and download
            const encoded = encodeURIComponent(svgString)
            const dataUri = `data:image/svg+xml;charset=utf-8,${encoded}`

            assets.push({
                type: 'svg',
                url: dataUri,
                fileName: `svg-${index + 1}.svg`,
                width: Math.round(rect.width),
                height: Math.round(rect.height),
                element: 'svg',
                mimeType: 'image/svg+xml',
            })
        })
    }

    // ─── CSS background-image ─────────────────────────────

    private extractBackgrounds(assets: ExtractedAsset[], seen: Set<string>): void {
        const allElements = document.querySelectorAll('*')

        allElements.forEach((el) => {
            const computed = window.getComputedStyle(el)
            const bgImage = computed.backgroundImage

            if (!bgImage || bgImage === 'none') return

            // Parse url() values from background-image (can be multiple)
            const urlMatches = bgImage.matchAll(/url\(["']?(.*?)["']?\)/g)

            for (const match of urlMatches) {
                const url = match[1]
                if (!url || url.startsWith('data:image/gif') || seen.has(url)) continue

                seen.add(url)

                const rect = el.getBoundingClientRect()
                assets.push({
                    type: 'background',
                    url,
                    fileName: this.deriveFileName(url, 'background'),
                    width: Math.round(rect.width),
                    height: Math.round(rect.height),
                    element: el.tagName.toLowerCase(),
                    mimeType: this.guessMimeType(url),
                })
            }
        })
    }

    // ─── Utilities ────────────────────────────────────────

    /**
     * Derive a human-readable filename from a URL.
     * Falls back to type-based name if URL doesn't contain a useful filename.
     */
    private deriveFileName(url: string, type: AssetType): string {
        try {
            if (url.startsWith('data:')) {
                return `${type}-asset.${type === 'svg' ? 'svg' : 'png'}`
            }

            const urlObj = new URL(url, window.location.href)
            const pathname = urlObj.pathname
            const segments = pathname.split('/')
            const lastSegment = segments[segments.length - 1]

            if (lastSegment && /\.\w{2,4}$/.test(lastSegment)) {
                // Has a file extension — use it
                return decodeURIComponent(lastSegment)
            }

            // No useful filename — generate one
            return `${type}-asset.${this.guessExtension(url)}`
        } catch {
            return `${type}-asset.png`
        }
    }

    /**
     * Guess MIME type from URL extension.
     */
    private guessMimeType(url: string): string {
        const ext = this.guessExtension(url).toLowerCase()
        const mimeMap: Record<string, string> = {
            png: 'image/png',
            jpg: 'image/jpeg',
            jpeg: 'image/jpeg',
            gif: 'image/gif',
            webp: 'image/webp',
            svg: 'image/svg+xml',
            avif: 'image/avif',
            ico: 'image/x-icon',
            bmp: 'image/bmp',
        }
        return mimeMap[ext] || 'image/png'
    }

    /**
     * Guess file extension from URL.
     */
    private guessExtension(url: string): string {
        try {
            if (url.startsWith('data:image/svg')) return 'svg'
            if (url.startsWith('data:image/png')) return 'png'
            if (url.startsWith('data:image/jpeg')) return 'jpg'
            if (url.startsWith('data:image/webp')) return 'webp'
            if (url.startsWith('data:image/gif')) return 'gif'

            const pathname = new URL(url, window.location.href).pathname
            const match = pathname.match(/\.(\w{2,4})$/)
            if (match) return match[1]
        } catch {
            // ignore
        }
        return 'png'
    }
}
