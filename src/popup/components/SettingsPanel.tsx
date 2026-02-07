import type { UserPreferences } from '../../shared/storage'

interface SettingsPanelProps {
    preferences: UserPreferences
    onUpdate: <K extends keyof UserPreferences>(key: K, value: UserPreferences[K]) => void
}

const COLOR_FORMATS: { value: UserPreferences['colorFormat']; label: string; example: string }[] = [
    { value: 'hex', label: 'HEX', example: '#FF6B6B' },
    { value: 'rgb', label: 'RGB', example: 'rgb(255, 107, 107)' },
    { value: 'hsl', label: 'HSL', example: 'hsl(0, 100%, 71%)' },
]

export function SettingsPanel({ preferences, onUpdate }: SettingsPanelProps) {
    return (
        <div className="settings-panel">
            <div className="settings-section">
                <div className="settings-section-title">Color Format</div>
                <p className="settings-section-desc">
                    Default format when copying color values
                </p>
                <div className="settings-format-options">
                    {COLOR_FORMATS.map(fmt => (
                        <button
                            key={fmt.value}
                            className={`settings-format-btn ${preferences.colorFormat === fmt.value ? 'active' : ''
                                }`}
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
