import { useState, useEffect, lazy, Suspense } from 'react'
import { sendToContentScript, clearContentScriptCache } from '../shared/messaging'
import type { PageData, InspectedElement, ExtensionMessage, ColorPaletteData, TypographyData, AssetData } from '../shared/types'
import { PropertiesPanel } from './components/PropertiesPanel'
import { ColorPalette } from './components/ColorPalette'
import { TypographyPanel } from './components/TypographyPanel'
import { AssetsPanel } from './components/AssetsPanel'
import { useTheme } from './hooks/useTheme'
import { usePreferences } from './hooks/usePreferences'
import { SettingsPanel } from './components/SettingsPanel'
import { Code, GearSix, ArrowsClockwise } from '@phosphor-icons/react'


const DevAgentation = import.meta.env.DEV
    ? lazy(() => import('agentation').then(m => ({ default: m.Agentation })))
    : null

type TabType = 'overview' | 'colors' | 'typography' | 'assets' | 'settings'

export function Popup() {
    // Detect panel mode (set by sidepanel-main.tsx)
    const isPanelMode = document.documentElement.getAttribute('data-panel-mode') === 'side'

    const { theme: _theme, preference: themePreference, changeTheme, resetToSystem } = useTheme()
    const { preferences, updatePreference } = usePreferences()
    const [activeTab, setActiveTab] = useState<TabType>('overview')
    const [inspectMode, setInspectMode] = useState(false)
    const [pageData, setPageData] = useState<PageData | null>(null)
    const [selectedElement, setSelectedElement] = useState<InspectedElement | null>(null)
    const [error, setError] = useState<string | null>(null)

    // Lifted data state — auto-scanned on mount
    const [colorData, setColorData] = useState<ColorPaletteData | null>(null)
    const [typographyData, setTypographyData] = useState<TypographyData | null>(null)
    const [assetData, setAssetData] = useState<AssetData | null>(null)
    const [scanning, setScanning] = useState(true)

    // Tab switch / paused state
    const [originalTabId, setOriginalTabId] = useState<number | null>(null)
    const [isPaused, setIsPaused] = useState(false)

    const tabs: { id: TabType; label: string | React.ReactNode }[] = [
        { id: 'overview', label: 'Overview' },
        { id: 'colors', label: 'Colors' },
        { id: 'typography', label: 'Typography' },
        { id: 'assets', label: 'Assets' },
        { id: 'settings', label: <GearSix size={16} /> },
    ]

    // Auto-scan all data + load page data on mount
    useEffect(() => {
        initializeExtension()
    }, [])

    const initializeExtension = async () => {
        // Store original tab ID for tab switch detection
        const [tab] = await chrome.tabs.query({ active: true, currentWindow: true })
        if (tab?.id) {
            setOriginalTabId(tab.id)
        }

        // Load page data + scan all extraction data in parallel
        await Promise.all([
            loadPageData(),
            scanAllData(),
        ])
    }

    const scanAllData = async () => {
        setScanning(true)
        try {
            const [colorsRes, typographyRes, assetsRes] = await Promise.all([
                sendToContentScript<ColorPaletteData>({ action: 'EXTRACT_COLORS' }),
                sendToContentScript<TypographyData>({ action: 'EXTRACT_TYPOGRAPHY' }),
                sendToContentScript<AssetData>({ action: 'EXTRACT_ASSETS' }),
            ])

            if (colorsRes.success && colorsRes.data) setColorData(colorsRes.data)
            if (typographyRes.success && typographyRes.data) setTypographyData(typographyRes.data)
            if (assetsRes.success && assetsRes.data) setAssetData(assetsRes.data)
        } catch (err) {
            console.error('[Popup] Auto-scan failed:', err)
        }
        setScanning(false)
    }

    // Listen for messages from content script (via background)
    useEffect(() => {
        const listener = (message: ExtensionMessage) => {
            if (message.action === 'ELEMENT_SELECTED') {
                setSelectedElement(message.data as InspectedElement)
                setActiveTab('overview')
            }
            if (message.action === 'TOGGLE_INSPECT' && message.data) {
                const data = message.data as { isActive: boolean; source?: string }
                if (data.source === 'esc') {
                    setInspectMode(false)
                }
            }
            // Tab switch detection
            if (message.action === 'TAB_CHANGED' && message.data) {
                const { tabId } = message.data as { tabId: number }
                if (originalTabId !== null && tabId !== originalTabId) {
                    setIsPaused(true)
                    // Disable inspect mode if active (per CONTEXT decision)
                    if (inspectMode) {
                        setInspectMode(false)
                    }
                } else if (tabId === originalTabId) {
                    setIsPaused(false)
                }
            }
        }

        chrome.runtime.onMessage.addListener(listener)
        return () => chrome.runtime.onMessage.removeListener(listener)
    }, [originalTabId, inspectMode])

    // Connect port for cleanup detection
    useEffect(() => {
        const port = chrome.runtime.connect({ name: 'panel' })

        // Port disconnect cleanup is handled by service-worker + content script
        return () => {
            port.disconnect()
        }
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

    const handleRescan = async () => {
        // Reset all data for new tab
        setPageData(null)
        setColorData(null)
        setTypographyData(null)
        setAssetData(null)
        setSelectedElement(null)
        setInspectMode(false)
        setError(null)
        setIsPaused(false)

        // Clear content script cache so it re-pings the new tab
        clearContentScriptCache()

        // Update original tab to current active tab
        const [tab] = await chrome.tabs.query({ active: true, currentWindow: true })
        if (tab?.id) {
            setOriginalTabId(tab.id)
        }

        // Re-scan on new tab
        await Promise.all([
            loadPageData(),
            scanAllData(),
        ])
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
        <div className={`app ${isPanelMode ? 'app--side-panel' : 'app--popup'}`}>
            {/* Paused overlay */}
            {isPaused && (
                <div className="paused-overlay">
                    <div className="paused-content">
                        <p className="paused-title">Tab Changed</p>
                        <p className="paused-message">You've switched to a different tab</p>
                        <button className="btn-rescan" onClick={handleRescan}>
                            <ArrowsClockwise size={16} />
                            Scan Style
                        </button>
                    </div>
                </div>
            )}

            <header className="header">
                <div className="header-title">
                    <span className="logo">Style Extractor</span>
                </div>
                <div className="header-actions">
                    <button
                        className={`btn-icon ${inspectMode ? 'active' : ''}`}
                        onClick={handleInspectToggle}
                        title="Toggle Inspect Mode"
                        disabled={isPaused}
                    >
                        <Code size={16} weight={inspectMode ? 'fill' : 'regular'} />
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
                            <PropertiesPanel element={selectedElement} colorFormat={preferences.colorFormat} />
                        )}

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
                                    : 'Click the inspect icon to start inspecting'}
                            </p>
                        )}
                    </div>
                )}

                {activeTab === 'colors' && (
                    <ColorPalette data={colorData} loading={scanning} colorFormat={preferences.colorFormat} />
                )}

                {activeTab === 'typography' && (
                    <TypographyPanel data={typographyData} loading={scanning} />
                )}

                {activeTab === 'assets' && (
                    <AssetsPanel data={assetData} loading={scanning} />
                )}

                {activeTab === 'settings' && (
                    <SettingsPanel
                        preferences={preferences}
                        onUpdate={updatePreference}
                        themePreference={themePreference}
                        onThemeChange={changeTheme}
                        onThemeReset={resetToSystem}
                    />
                )}
            </main>
            {DevAgentation && <Suspense fallback={null}><DevAgentation /></Suspense>}
        </div>
    )
}
