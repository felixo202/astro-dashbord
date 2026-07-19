import { useEffect, useState } from 'react'

const STORAGE_KEY = 'planet-dashboard:night-vision'

export function useNightVision() {
  const [active, setActive] = useState(() => {
    try {
      return localStorage.getItem(STORAGE_KEY) === '1'
    } catch {
      return false
    }
  })

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, active ? '1' : '0')
    } catch {
      // Sitzung bleibt bestehen, Persistenz ist ein Bonus.
    }
  }, [active])

  return { active, toggle: () => setActive((v) => !v) }
}
