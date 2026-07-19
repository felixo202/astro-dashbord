import { useCallback, useState } from 'react'
import type { GeoLocation } from './astronomy'

const STORAGE_KEY = 'planet-dashboard:location'

export const DEFAULT_LOCATION: GeoLocation = {
  latitude: 52.52,
  longitude: 13.405,
  elevation: 34,
  label: 'Berlin (Standardwert)',
}

export type LocationSource = 'stored' | 'default' | 'geolocation' | 'manual'

function loadStored(): GeoLocation | null {
  try {
    const raw = localStorage.getItem(STORAGE_KEY)
    if (!raw) return null
    const parsed = JSON.parse(raw)
    if (typeof parsed?.latitude === 'number' && typeof parsed?.longitude === 'number') {
      return parsed as GeoLocation
    }
    return null
  } catch {
    return null
  }
}

function persist(loc: GeoLocation) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(loc))
  } catch {
    // localStorage kann in privaten/eingeschränkten Kontexten fehlschlagen -
    // Standort bleibt dann nur für die laufende Sitzung erhalten.
  }
}

export type GeolocationStatus = 'idle' | 'pending' | 'error'

export function useLocation() {
  const [location, setLocationState] = useState<GeoLocation>(() => loadStored() ?? DEFAULT_LOCATION)
  const [source, setSource] = useState<LocationSource>(() => (loadStored() ? 'stored' : 'default'))
  const [geoStatus, setGeoStatus] = useState<GeolocationStatus>('idle')
  const [geoError, setGeoError] = useState<string | null>(null)

  const setLocation = useCallback((loc: GeoLocation, src: LocationSource) => {
    setLocationState(loc)
    setSource(src)
    persist(loc)
  }, [])

  const requestGeolocation = useCallback(() => {
    if (!('geolocation' in navigator)) {
      setGeoStatus('error')
      setGeoError('Geolocation wird von diesem Browser nicht unterstützt.')
      return
    }
    setGeoStatus('pending')
    setGeoError(null)
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        setGeoStatus('idle')
        setLocation(
          {
            latitude: pos.coords.latitude,
            longitude: pos.coords.longitude,
            elevation: pos.coords.altitude ?? undefined,
            label: 'Aktueller Standort',
          },
          'geolocation',
        )
      },
      (err) => {
        setGeoStatus('error')
        setGeoError(
          err.code === err.PERMISSION_DENIED
            ? 'Standortzugriff wurde verweigert. Bitte manuell eingeben.'
            : 'Standort konnte nicht ermittelt werden. Bitte manuell eingeben.',
        )
      },
      { enableHighAccuracy: false, timeout: 10_000, maximumAge: 10 * 60_000 },
    )
  }, [setLocation])

  return {
    location,
    source,
    isDefault: source === 'default',
    geoStatus,
    geoError,
    setLocation,
    requestGeolocation,
  }
}
