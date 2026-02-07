import type { UserPreferences } from '../../shared/storage'
import type { ThemePreference } from '../../shared/storage'

interface SettingsPanelProps {
    preferences: UserPreferences
    onUpdate: <K extends keyof UserPreferences>(key: K, value: UserPreferences[K]) => void
    themePreference: ThemePreference
    onThemeChange: (pref: ThemePreference) => void
    onThemeReset: () => void
}

const colorFormats: { value: UserPreferences['colorFormat']; label: string; example: string }[] = [
    { value: 'hex', label: 'HEX', example: '#FF6B6B' },
    { value: 'rgb', label: 'RGB', example: 'rgb(255, 107, 107)' },
    { value: 'hsl', label: 'HSL', example: 'hsl(0, 100%, 71%)' },
]

const themeOptions: { value: ThemePreference; label: string }[] = [
    { value: 'system', label: 'System' },
    { value: 'light', label: 'Light' },
    { value: 'dark', label: 'Dark' },
]

export function SettingsPanel({ preferences, onUpdate, themePreference, onThemeChange, onThemeReset }: SettingsPanelProps) {
    return (
        <div className="panel settings-panel">
            {/* Theme Section */}
            <div className="settings-section">
                <div className="settings-section-header">
                    <span className="settings-section-title">Appearance</span>
                </div>
                <div className="settings-theme-options">
                    {themeOptions.map(opt => (
                        <button
                            key={opt.value}
                            className={`settings-theme-btn ${themePreference === opt.value ? 'active' : ''}`}
                            onClick={() => onThemeChange(opt.value)}
                        >
                            {opt.label}
                        </button>
                    ))}
                </div>
                {themePreference !== 'system' && (
                    <button
                        className="settings-reset-btn"
                        onClick={onThemeReset}
                    >
                        Reset to system default
                    </button>
                )}
            </div>

            {/* Color Format Section */}
            <div className="settings-section">
                <div className="settings-section-header">
                    <span className="settings-section-title">Color Format</span>
                </div>
                <div className="settings-format-options">
                    {colorFormats.map(fmt => (
                        <button
                            key={fmt.value}
                            className={`settings-format-btn ${preferences.colorFormat === fmt.value ? 'active' : ''}`}
                            onClick={() => onUpdate('colorFormat', fmt.value)}
                        >
                            <span className="settings-format-label">{fmt.label}</span>
                            <span className="settings-format-example">{fmt.example}</span>
                        </button>
                    ))}
                </div>
            </div>
        </div>
    )
}
