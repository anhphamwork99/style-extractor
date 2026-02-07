import type { ColorGroup } from '../../shared/types'
import { ColorSwatch } from './ColorSwatch'

interface ColorGroupPanelProps {
    group: ColorGroup
    colorFormat?: 'hex' | 'rgb' | 'hsl'
}

const ICONS: Record<string, string> = {
    typography: '🔤',
    background: '🎨',
    border: '🔲',
}

export function ColorGroupPanel({ group, colorFormat = 'hex' }: ColorGroupPanelProps) {
    return (
        <div className="color-group">
            <div className="color-group-header">
                <span className="color-group-icon">{ICONS[group.type] || '●'}</span>
                <span className="color-group-title">{group.label}</span>
                <span className="color-group-count">{group.colors.length}</span>
            </div>
            <div className="color-grid">
                {group.colors.map((color) => (
                    <ColorSwatch key={color.hex} color={color} colorFormat={colorFormat} />
                ))}
            </div>
        </div>
    )
}
