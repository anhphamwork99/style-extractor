import { useState } from 'react'
import type { AssetData, AssetType } from '../../shared/types'
import { AssetCard } from './AssetCard'

type FilterType = 'all' | AssetType

interface AssetsPanelProps {
    data: AssetData | null
    loading: boolean
}

export function AssetsPanel({ data, loading }: AssetsPanelProps) {
    const [filter, setFilter] = useState<FilterType>('all')

    if (loading) {
        return (
            <div className="panel assets-panel">
                <div className="loading-spinner">Scanning assets...</div>
            </div>
        )
    }

    if (!data || data.assets.length === 0) {
        return (
            <div className="panel assets-panel">
                <p className="placeholder">No assets found on this page</p>
            </div>
        )
    }

    const filteredAssets = filter === 'all'
        ? data.assets
        : data.assets.filter(a => a.type === filter)

    const filters: { id: FilterType; label: string; count: number }[] = [
        { id: 'all', label: 'All', count: data.assets.length },
        { id: 'image', label: 'Images', count: data.counts.images },
        { id: 'svg', label: 'SVGs', count: data.counts.svgs },
        { id: 'background', label: 'Backgrounds', count: data.counts.backgrounds },
    ]

    return (
        <div className="panel assets-panel">
            {/* Header with summary */}
            <div className="assets-header">
                <span className="assets-total">
                    {data.assets.length} asset{data.assets.length !== 1 ? 's' : ''} found
                </span>
            </div>

            {/* Filter tabs */}
            <div className="assets-filters">
                {filters.map(f => (
                    f.count > 0 && (
                        <button
                            key={f.id}
                            className={`asset-filter-btn ${filter === f.id ? 'active' : ''}`}
                            onClick={() => setFilter(f.id)}
                        >
                            {f.label}
                            <span className="asset-filter-count">{f.count}</span>
                        </button>
                    )
                ))}
            </div>

            {/* Asset grid */}
            <div className="assets-grid">
                {filteredAssets.map((asset, index) => (
                    <AssetCard key={`${asset.type}-${index}`} asset={asset} />
                ))}
            </div>

            {filteredAssets.length === 0 && (
                <p className="placeholder">No {filter} assets found</p>
            )}
        </div>
    )
}
