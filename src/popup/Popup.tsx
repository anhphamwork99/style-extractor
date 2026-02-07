import { useState, useEffect } from 'react'
import { sendToContentScript } from '../shared/messaging'
import type { PageData, InspectedElement, ExtensionMessage } from '../shared/types'
import { PropertiesPanel } from './components/PropertiesPanel'

type TabType = 'overview' | 'colors' | 'typography' | 'assets'

export function Popup() {
    const [activeTab, setActiveTab] = useState<TabType>('overview')
    const [inspectMode, setInspectMode] = useState(false)
    const [pageData, setPageData] = useState<PageData | null>(null)
    const [selectedElement, setSelectedElement] = useState<InspectedElement | null>(null)
    const [error, setError] = useState<string | null>(null)

    const tabs: { id: TabType; label: string }[] = [
        { id: 'overview', label: 'Overview' },
        { id: 'colors', label: 'Colors' },
        { id: 'typography', label: 'Typography' },
        { id: 'assets', label: 'Assets' },
    ]

    // Load page data on mount
    useEffect(() => {
        loadPageData()
    }, [])

    // Listen for messages from content script (via background)
    useEffect(() => {
        const listener = (message: ExtensionMessage) => {
            if (message.action === 'ELEMENT_SELECTED') {
                setSelectedElement(message.data as InspectedElement)
            }
            if (message.action === 'TOGGLE_INSPECT' && message.data) {
                const data = message.data as { isActive: boolean; source?: string }
                if (data.source === 'esc') {
                    setInspectMode(false)
                }
            }
        }

        chrome.runtime.onMessage.addListener(listener)
        return () => chrome.runtime.onMessage.removeListener(listener)
    }, [])

    const loadPageData = async () => {
        const response = await sendToContentScript<PageData>({
            action: 'GET_PAGE_DATA'
        })

        if (response.success && response.data) {
            setPageData(response.data)
            setError(null)
        } else {
            setError(response.error || 'Failed to load page data')
        }
    }

    const handleInspectToggle = async () => {
        const response = await sendToContentScript<{ isActive: boolean }>({
            action: 'TOGGLE_INSPECT'
        })

        if (response.success && response.data) {
            setInspectMode(response.data.isActive)
            if (!response.data.isActive) {
                // Clear selected element when disabling inspect
                setSelectedElement(null)
            }
        }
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
                {error && (
                    <div className="error-banner">
                        {error}
                        <button onClick={loadPageData}>Retry</button>
                    </div>
                )}

                {activeTab === 'overview' && (
                    <div className="panel">
                        {/* Selected element info */}
                        {selectedElement && (
                            <PropertiesPanel element={selectedElement} />
                        )}

                        {/* Stats */}
                        <div className="overview-stats">
                            <div className="stat">
                                <span className="stat-value">{pageData?.colorCount ?? '—'}</span>
                                <span className="stat-label">Colors</span>
                            </div>
                            <div className="stat">
                                <span className="stat-value">{pageData?.fontCount ?? '—'}</span>
                                <span className="stat-label">Fonts</span>
                            </div>
                            <div className="stat">
                                <span className="stat-value">{pageData?.assetCount ?? '—'}</span>
                                <span className="stat-label">Assets</span>
                            </div>
                        </div>

                        {pageData && (
                            <div className="page-info">
                                <p className="page-title">{pageData.title}</p>
                                <p className="page-url">{pageData.url}</p>
                            </div>
                        )}

                        {!selectedElement && (
                            <p className="placeholder">
                                {inspectMode
                                    ? 'Hover over elements on the page'
                                    : 'Click 🔍 to start inspecting'}
                            </p>
                        )}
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
