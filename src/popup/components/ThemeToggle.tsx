interface ThemeToggleProps {
    theme: 'dark' | 'light'
    onToggle: () => void
}

export function ThemeToggle({ theme, onToggle }: ThemeToggleProps) {
    return (
        <button
            className="btn-icon theme-toggle"
            onClick={onToggle}
            title={`Switch to ${theme === 'dark' ? 'light' : 'dark'} mode`}
        >
            {theme === 'dark' ? '☀️' : '🌙'}
        </button>
    )
}
