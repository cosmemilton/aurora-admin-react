import { Moon, Sparkles, Sun } from '@cosmemilton/ui/icons'
import { appStorageKey } from '../deployment'

export const themeStorageKey = appStorageKey('aurora-ops-theme')
export const themes = [
  { id: 'cm-v4-aurora', label: 'Aurora', icon: Sparkles },
  { id: 'cm-v4-light', label: 'Claro', icon: Sun },
  { id: 'cm-v4-dark', label: 'Escuro', icon: Moon },
]

export function initialThemeName() {
  const defaultTheme = themes[0].id
  try {
    const saved = localStorage.getItem(themeStorageKey)
    return themes.find(theme => theme.id === saved)?.id ?? defaultTheme
  } catch {
    return defaultTheme
  }
}
