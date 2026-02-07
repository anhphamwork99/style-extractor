export interface UserPreferences {
    colorFormat: 'hex' | 'rgb' | 'hsl'
    typographyUnit: 'px' | 'rem' | 'em'
    darkMode: boolean
}

const DEFAULT_PREFERENCES: UserPreferences = {
    colorFormat: 'hex',
    typographyUnit: 'px',
    darkMode: true,
}

export async function getPreferences(): Promise<UserPreferences> {
    const result = await chrome.storage.sync.get('preferences')
    const stored = (result.preferences ?? {}) as Partial<UserPreferences>
    return { ...DEFAULT_PREFERENCES, ...stored }
}

export async function setPreferences(prefs: Partial<UserPreferences>): Promise<void> {
    const current = await getPreferences()
    await chrome.storage.sync.set({
        preferences: { ...current, ...prefs }
    })
}

export async function getInspectState(): Promise<boolean> {
    const result = await chrome.storage.local.get('inspectActive')
    return (result.inspectActive as boolean) ?? false
}

export async function setInspectState(active: boolean): Promise<void> {
    await chrome.storage.local.set({ inspectActive: active })
}

// ── Theme (persisted in local storage per LOCKED decision) ──

export async function getTheme(): Promise<'dark' | 'light'> {
    const result = await chrome.storage.local.get('theme')
    return (result.theme as 'dark' | 'light') ?? 'dark'
}

export async function setTheme(theme: 'dark' | 'light'): Promise<void> {
    await chrome.storage.local.set({ theme })
}
