import { useEffect, useState } from 'react'
import { appStorageKey } from '../deployment'

// Cada tela usa uma chave fixa. O primeiro acesso começa com os dados de exemplo.
export function useLocalStorage<T>(key: string, initial: T) {
  const storageKey = appStorageKey(key)
  const [value, setValue] = useState<T>(() => {
    try {
      const stored = localStorage.getItem(storageKey)
      if (stored === null) return initial
      const parsed = JSON.parse(stored)
      if (parsed === null || (Array.isArray(initial) && !Array.isArray(parsed))) return initial
      return parsed as T
    } catch {
      return initial
    }
  })

  useEffect(() => {
    try {
      localStorage.setItem(storageKey, JSON.stringify(value))
    } catch {
      // Com armazenamento bloqueado, os dados continuam disponíveis nesta tela.
    }
  }, [storageKey, value])

  return [value, setValue] as const
}
