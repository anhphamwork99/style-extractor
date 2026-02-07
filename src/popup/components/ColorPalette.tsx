import { useState, useEffect } from 'react'
import type { ColorPaletteData } from '../../shared/types'
import { sendToContentScript } from '../../shared/messaging'
import { ColorGroupPanel } from './ColorGroupPanel'
import { ColorSwatch } from './ColorSwatch'

type ViewMode = 'grouped' | 'all'

interface ColorPaletteProps {
    colorFormat?: 'hex' | 'rgb' | 'hsl'
}

export function ColorPalette({ colorFormat = 'hex' }: ColorPaletteProps) {
    const [data, setData] = useState<ColorPaletteData | null>(null)
    const [loading, setLoading] = useState(true)
    const [viewMode, setViewMode] = useState<ViewMode>('grouped')

    useEffect(() => {
        loadColors()
    }, [])

    const loadColors = async () => {
        setLoading(true)
        const response = await sendToContentScript<ColorPaletteData>({
            action: 'EXTRACT_COLORS',
        })

        if (response.success && response.data) {
            setData(response.data)
        }
        setLoading(false)
    }

    if (loading) {
        return (
            <div className="panel color-palette">
                <div className="loading-spinner">Scanning colors...</div>
            </div>
        )
    }

    if (!data || data.colors.length === 0) {
        return (
            <div className="panel color-palette">
                <p className="placeholder">No colors found on this page</p>
            </div>
        )
    }

    return (
        <div className="panel color-palette">
            {/* Header bar */}
            <div className="palette-header">
                <span className="palette-total">
                    {data.colors.length} unique color{data.colors.length !== 1 ? 's' : ''}
                </span>
                <div className="palette-view-toggle">
                    <button
                        className={`view-btn ${viewMode === 'grouped' ? 'active' : ''}`}
                        onClick={() => setViewMode('grouped')}
                        title="Group by usage"
                    >
                        ☰
                    </button>
                    <button
                        className={`view-btn ${viewMode === 'all' ? 'active' : ''}`}
                        onClick={() => setViewMode('all')}
                        title="Show all"
                    >
                        ▦
                    </button>
                </div>
            </div>

            {/* Grouped view */}
            {viewMode === 'grouped' && (
                <div className="palette-groups">
                    {data.groups.map((group) => (
                        <ColorGroupPanel key={group.type} group={group} colorFormat={colorFormat} />
                    ))}
                </div>
            )}

            {/* All colors view */}
            {viewMode === 'all' && (
                <div className="color-grid color-grid-all">
                    {data.colors.map((color) => (
                        <ColorSwatch key={color.hex} color={color} colorFormat={colorFormat} />
                    ))}
                </div>
            )}
        </div>
    )
}
