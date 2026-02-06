import React, { useState } from 'react'

type TabType = 'overview' | 'colors' | 'typography' | 'assets'

export function Popup() {
    const [activeTab, setActiveTab] = useState<TabType>('overview')
    const [inspectMode, setInspectMode] = useState(false)

    const tabs: { id: TabType; label: string }[] = [
        { id: 'overview', label: 'Overview' },
        { id: 'colors', label: 'Colors' },
        { id: 'typography', label: 'Typography' },
        { id: 'assets', label: 'Assets' },
    ]

    const handleInspectToggle = async () => {
        // Will be implemented in Phase 2
        setInspectMode(!inspectMode)
    }

    return (
        <div className="app">
            <header className="header">
                <div className="header-title">
                    <span className="logo">CSS Builder</span>
                </div>
                <div className="header-actions">
                    <button
                        className={`btn-icon ${inspectMode ? 'active' : ''}`}
                        onClick={handleInspectToggle}
                        title="Toggle Inspect Mode"
                    >
                        🔍
                    </button>
                </div>
            </header>

            <nav className="tabs">
                {tabs.map(tab => (
                    <button
                        key={tab.id}
                        className={`tab ${activeTab === tab.id ? 'active' : ''}`}
                        onClick={() => setActiveTab(tab.id)}
                    >
                        {tab.label}
                    </button>
                ))}
            </nav>

            <main className="content">
                {activeTab === 'overview' && (
                    <div className="panel">
                        <div className="overview-stats">
                            <div className="stat">
                                <span className="stat-value">—</span>
                                <span className="stat-label">Colors</span>
                            </div>
                            <div className="stat">
                                <span className="stat-value">—</span>
                                <span className="stat-label">Fonts</span>
                            </div>
                            <div className="stat">
                                <span className="stat-value">—</span>
                                <span className="stat-label">Assets</span>
                            </div>
                        </div>
                        <p className="placeholder">Click inspect mode to start</p>
                    </div>
                )}
                {activeTab === 'colors' && (
                    <div className="panel">
                        <p className="placeholder">Colors will appear here</p>
                    </div>
                )}
                {activeTab === 'typography' && (
                    <div className="panel">
                        <p className="placeholder">Typography will appear here</p>
                    </div>
                )}
                {activeTab === 'assets' && (
                    <div className="panel">
                        <p className="placeholder">Assets will appear here</p>
                    </div>
                )}
            </main>
        </div>
    )
}
