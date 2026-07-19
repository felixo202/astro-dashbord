import { useEffect, useState } from 'react'

function useNow(refreshMs: number): Date {
  const [now, setNow] = useState(() => new Date())
  useEffect(() => {
    const id = setInterval(() => setNow(new Date()), refreshMs)
    return () => clearInterval(id)
  }, [refreshMs])
  return now
}

/**
 * Verwaltet den Beobachtungszeitpunkt, für den die gesamte Seite rechnet.
 * Standardmäßig folgt er der echten, live tickenden Uhrzeit (`isLive`). Sobald
 * der Nutzer navigiert (Tag/Woche vor/zurück, Datum wählen), wird die Uhrzeit
 * eingefroren und relativ zur zuletzt gewählten Zeit weitergerechnet, bis
 * wieder auf "Jetzt" zurückgesprungen wird.
 */
export function useObservationDate() {
  const liveNow = useNow(60_000)
  const [manual, setManual] = useState<Date | null>(null)

  const date = manual ?? liveNow
  const isLive = manual === null

  function shiftDays(deltaDays: number) {
    setManual(new Date((manual ?? liveNow).getTime() + deltaDays * 86_400_000))
  }

  function goToNow() {
    setManual(null)
  }

  function setCalendarDate(y: number, m: number, d: number) {
    const base = new Date(manual ?? liveNow)
    base.setFullYear(y, m, d)
    setManual(base)
  }

  return { date, liveNow, isLive, shiftDays, goToNow, setCalendarDate }
}
