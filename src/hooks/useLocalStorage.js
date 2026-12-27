import { useCallback, useEffect, useState } from 'react'

/**
 * Safe localStorage-backed state hook with JSON serialization.
 */
export function useLocalStorage(key, initialValue) {
  const [storedValue, setStoredValue] = useState(() => {
    try {
      const item = window.localStorage.getItem(key)
      return item !== null ? JSON.parse(item) : initialValue
    } catch {
      return initialValue
    }
  })

  const setValue = useCallback(
    (value) => {
      try {
        setStoredValue((prev) => {
          const nextValue = typeof value === 'function' ? value(prev) : value
          window.localStorage.setItem(key, JSON.stringify(nextValue))
          return nextValue
        })
      } catch {
        // Ignore quota / privacy mode storage errors gracefully
      }
    },
    [key]
  )

  useEffect(() => {
    const handleStorage = (event) => {
      if (event.key !== key) return
      try {
        setStoredValue(event.newValue !== null ? JSON.parse(event.newValue) : initialValue)
      } catch {
        // Ignore malformed external storage payloads
      }
    }
    window.addEventListener('storage', handleStorage)
    return () => window.removeEventListener('storage', handleStorage)
  }, [key, initialValue])

  return [storedValue, setValue]
}
