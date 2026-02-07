import { useState } from 'react'
import type { ColorPaletteData } from '../../shared/types'
import { ColorGroupPanel } from './ColorGroupPanel'
import { ColorSwatch } from './ColorSwatch'

type ViewMode = 'grouped' | 'all'

interface ColorPaletteProps {
    data: ColorPaletteData | null
    loading: boolean
    colorFormat?: 'hex' | 'rgb' | 'hsl'
}

export function ColorPalette({ data, loading, colorFormat = 'hex' }: ColorPaletteProps) {
    const [viewMode, setViewMode] = useState<ViewMode>('grouped')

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
