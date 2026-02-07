import { useState, useEffect } from 'react'
import { getTheme, setTheme as persistTheme } from '../../shared/storage'

export function useTheme() {
    const [theme, setThemeState] = useState<'dark' | 'light'>('dark')
    const [isLoaded, setIsLoaded] = useState(false)

    // Load theme from storage on mount
    useEffect(() => {
        getTheme().then((stored) => {
            setThemeState(stored)
            document.documentElement.setAttribute('data-theme', stored)
            setIsLoaded(true)
        })
    }, [])

    // Apply theme to DOM when state changes
    const setTheme = (newTheme: 'dark' | 'light') => {
        setThemeState(newTheme)
        document.documentElement.setAttribute('data-theme', newTheme)
        persistTheme(newTheme)
    }

    const toggleTheme = () => {
        setTheme(theme === 'dark' ? 'light' : 'dark')
    }

    return { theme, toggleTheme, isLoaded }
}
