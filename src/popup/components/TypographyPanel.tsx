import { useState, useEffect } from 'react'
import type { TypographyData } from '../../shared/types'
import { sendToContentScript } from '../../shared/messaging'
import { FontCard } from './FontCard'

export function TypographyPanel() {
    const [data, setData] = useState<TypographyData | null>(null)
    const [loading, setLoading] = useState(true)
    const [expandedGroups, setExpandedGroups] = useState<Set<string>>(new Set())

    useEffect(() => {
        loadTypography()
    }, [])

    const loadTypography = async () => {
        setLoading(true)
        const response = await sendToContentScript<TypographyData>({
            action: 'EXTRACT_TYPOGRAPHY',
        })

        if (response.success && response.data) {
            setData(response.data)
            // Auto-expand all groups initially
            const allFamilies = new Set(response.data.groups.map(g => g.fontFamily))
            setExpandedGroups(allFamilies)
        }
        setLoading(false)
    }

    const toggleGroup = (fontFamily: string) => {
        setExpandedGroups(prev => {
            const next = new Set(prev)
            if (next.has(fontFamily)) {
                next.delete(fontFamily)
            } else {
                next.add(fontFamily)
            }
            return next
        })
    }

    if (loading) {
        return (
            <div className="panel typography-panel">
                <div className="loading-spinner">Scanning typography...</div>
            </div>
        )
    }

    if (!data || data.styles.length === 0) {
        return (
            <div className="panel typography-panel">
                <p className="placeholder">No typography found on this page</p>
            </div>
        )
    }

    return (
        <div className="panel typography-panel">
            {/* Summary header */}
            <div className="typo-header">
                <span className="typo-total">
                    {data.styles.length} style{data.styles.length !== 1 ? 's' : ''} · {data.groups.length} font{data.groups.length !== 1 ? 's' : ''}
                </span>
                <span className="typo-scanned">
                    {data.totalElements} elements
                </span>
            </div>

            {/* Font groups */}
            <div className="typo-groups">
                {data.groups.map(group => (
                    <div key={group.fontFamily} className="typo-group">
                        <button
                            className="typo-group-header"
                            onClick={() => toggleGroup(group.fontFamily)}
                        >
                            <span className="typo-group-chevron">
                                {expandedGroups.has(group.fontFamily) ? '▾' : '▸'}
                            </span>
                            <span className="typo-group-name">{group.fontFamily}</span>
                            <span className="typo-group-badge">
                                {group.styles.length} style{group.styles.length !== 1 ? 's' : ''}
                            </span>
                            <span className="typo-group-count">
                                {group.totalCount}×
                            </span>
                        </button>

                        {expandedGroups.has(group.fontFamily) && (
                            <div className="typo-group-body">
                                {group.styles.map(style => (
                                    <FontCard key={style.key} style={style} />
                                ))}
                            </div>
                        )}
                    </div>
                ))}
            </div>
        </div>
    )
}
