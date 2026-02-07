export interface UserPreferences {
    colorFormat: 'hex' | 'rgb' | 'hsl'
}

const DEFAULT_PREFERENCES: UserPreferences = {
    colorFormat: 'hex',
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

// ── Theme (3-state: system | light | dark) ──

export type ThemePreference = 'system' | 'light' | 'dark'

export async function getTheme(): Promise<ThemePreference> {
    const result = await chrome.storage.local.get('theme')
    return (result.theme as ThemePreference) ?? 'system'
}

export async function setTheme(theme: ThemePreference): Promise<void> {
    await chrome.storage.local.set({ theme })
}

export async function resetTheme(): Promise<void> {
    await chrome.storage.local.remove('theme')
}
