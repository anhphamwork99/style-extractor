import { useState, useEffect, useCallback } from 'react'
import type { UserPreferences } from '../../shared/storage'
import { getPreferences, setPreferences } from '../../shared/storage'

export function usePreferences() {
    const [preferences, setPrefsState] = useState<UserPreferences>({
        colorFormat: 'hex',
        typographyUnit: 'px',
        darkMode: true,
    })
    const [isLoaded, setIsLoaded] = useState(false)

    useEffect(() => {
        getPreferences().then((prefs) => {
            setPrefsState(prefs)
            setIsLoaded(true)
        })
    }, [])

    const updatePreference = useCallback(async <K extends keyof UserPreferences>(
        key: K,
        value: UserPreferences[K]
    ) => {
        const updated = { ...preferences, [key]: value }
        setPrefsState(updated)
        await setPreferences({ [key]: value })
    }, [preferences])

    return { preferences, updatePreference, isLoaded }
}
