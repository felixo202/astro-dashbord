import { useEffect, useState } from 'react'
import type { GeoLocation } from './astronomy'
import { fetchHourlyWeather, isWithinWeatherRange, type HourlyWeather } from './weather'
import { fetch7TimerAstro, type SeeingPoint } from './seeing'

interface AsyncState<T> {
  data: T | null
  status: 'idle' | 'loading' | 'success' | 'error' | 'out-of-range'
  error: string | null
}

const idleState = <T,>(): AsyncState<T> => ({ data: null, status: 'idle', error: null })

const SEEING_MAX_DIFF_DAYS = 4

export function useNightWeather(location: GeoLocation, referenceDate: Date) {
  const [weather, setWeather] = useState<AsyncState<HourlyWeather[]>>(idleState)
  const [seeing, setSeeing] = useState<AsyncState<SeeingPoint[]>>(idleState)

  const refTime = referenceDate.getTime()

  useEffect(() => {
    let cancelled = false

    if (!isWithinWeatherRange(referenceDate)) {
      setWeather({
        data: null,
        status: 'out-of-range',
        error:
          'Open-Meteo liefert Wetterdaten nur für die letzten 92 bzw. kommenden 15 Tage – dieser Zeitpunkt liegt außerhalb.',
      })
      return
    }

    setWeather({ data: null, status: 'loading', error: null })
    fetchHourlyWeather(location, referenceDate)
      .then((data) => {
        if (!cancelled) setWeather({ data, status: 'success', error: null })
      })
      .catch(() => {
        if (!cancelled)
          setWeather({
            data: null,
            status: 'error',
            error: 'Wettervorhersage (Open-Meteo) derzeit nicht erreichbar.',
          })
      })
    return () => {
      cancelled = true
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [location.latitude, location.longitude, refTime])

  useEffect(() => {
    let cancelled = false
    const diffDays = Math.abs(refTime - Date.now()) / 86_400_000

    if (diffDays > SEEING_MAX_DIFF_DAYS) {
      setSeeing({
        data: null,
        status: 'out-of-range',
        error: '7Timer! liefert Seeing/Transparenz nur für die kommenden Tage ab heute.',
      })
      return
    }

    setSeeing({ data: null, status: 'loading', error: null })
    fetch7TimerAstro(location)
      .then((data) => {
        if (!cancelled) setSeeing({ data, status: 'success', error: null })
      })
      .catch(() => {
        if (!cancelled)
          setSeeing({
            data: null,
            status: 'error',
            error:
              'Seeing/Transparenz (7Timer!) derzeit nicht erreichbar – der Dienst blockiert teils Cross-Origin-Anfragen direkt aus dem Browser.',
          })
      })
    return () => {
      cancelled = true
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [location.latitude, location.longitude, refTime])

  return { weather, seeing }
}
