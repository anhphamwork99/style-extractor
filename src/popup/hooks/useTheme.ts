import { useState, useEffect } from 'react'
import { getTheme, setTheme as persistTheme, type ThemePreference } from '../../shared/storage'

type ResolvedTheme = 'dark' | 'light'

function resolveTheme(pref: ThemePreference): ResolvedTheme {
    if (pref === 'system') {
        return window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light'
    }
    return pref
}

export function useTheme() {
    const [preference, setPreference] = useState<ThemePreference>('system')
    const [resolvedTheme, setResolvedTheme] = useState<ResolvedTheme>(() => resolveTheme('system'))

    // Load persisted preference on mount
    useEffect(() => {
        getTheme().then((pref) => {
            setPreference(pref)
            const resolved = resolveTheme(pref)
            setResolvedTheme(resolved)
            applyTheme(resolved)
        })
    }, [])

    // Apply theme to DOM
    const applyTheme = (theme: ResolvedTheme) => {
        document.documentElement.setAttribute('data-theme', theme)
    }

    // Change the preference (from Settings panel)
    const changeTheme = (pref: ThemePreference) => {
        setPreference(pref)
        const resolved = resolveTheme(pref)
        setResolvedTheme(resolved)
        applyTheme(resolved)
        persistTheme(pref)
    }

    // Toggle between dark/light (legacy compat — cycles light → dark → light)
    const toggleTheme = () => {
        const next: ResolvedTheme = resolvedTheme === 'dark' ? 'light' : 'dark'
        changeTheme(next)
    }

    // Reset to system default
    const resetToSystem = () => {
        changeTheme('system')
    }

    return {
        theme: resolvedTheme,
        preference,
        changeTheme,
        toggleTheme,
        resetToSystem,
    }
}
