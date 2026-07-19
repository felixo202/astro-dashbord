import { useEffect, useRef, useState } from 'react'
import type { GeoLocation } from '../lib/astronomy'
import type { GeolocationStatus, LocationSource } from '../lib/useLocation'
import { searchPlaces, type GeocodingResult } from '../lib/geocoding'

interface LocationPanelProps {
  location: GeoLocation
  source: LocationSource
  geoStatus: GeolocationStatus
  geoError: string | null
  onRequestGeolocation: () => void
  onSetLocation: (loc: GeoLocation, source: LocationSource) => void
}

function formatCoord(loc: GeoLocation): string {
  const lat = Math.abs(loc.latitude).toFixed(3)
  const lon = Math.abs(loc.longitude).toFixed(3)
  const ns = loc.latitude >= 0 ? 'N' : 'S'
  const ew = loc.longitude >= 0 ? 'O' : 'W'
  return `${lat}° ${ns}  ${lon}° ${ew}`
}

export function LocationPanel({
  location,
  source,
  geoStatus,
  geoError,
  onRequestGeolocation,
  onSetLocation,
}: LocationPanelProps) {
  const [open, setOpen] = useState(false)
  const [query, setQuery] = useState('')
  const [results, setResults] = useState<GeocodingResult[]>([])
  const [searchStatus, setSearchStatus] = useState<'idle' | 'pending' | 'error'>('idle')
  const [manualLat, setManualLat] = useState(String(location.latitude))
  const [manualLon, setManualLon] = useState(String(location.longitude))
  const panelRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    if (!open) return
    function onClickOutside(e: MouseEvent) {
      if (panelRef.current && !panelRef.current.contains(e.target as Node)) setOpen(false)
    }
    function onEscape(e: KeyboardEvent) {
      if (e.key === 'Escape') setOpen(false)
    }
    document.addEventListener('mousedown', onClickOutside)
    document.addEventListener('keydown', onEscape)
    return () => {
      document.removeEventListener('mousedown', onClickOutside)
      document.removeEventListener('keydown', onEscape)
    }
  }, [open])

  useEffect(() => {
    if (query.trim().length < 2) {
      setResults([])
      setSearchStatus('idle')
      return
    }
    setSearchStatus('pending')
    const handle = setTimeout(() => {
      searchPlaces(query)
        .then((r) => {
          setResults(r)
          setSearchStatus('idle')
        })
        .catch(() => setSearchStatus('error'))
    }, 350)
    return () => clearTimeout(handle)
  }, [query])

  const selectResult = (r: GeocodingResult) => {
    onSetLocation(
      {
        latitude: r.latitude,
        longitude: r.longitude,
        elevation: r.elevation,
        label: [r.name, r.admin1, r.country].filter(Boolean).join(', '),
      },
      'manual',
    )
    setOpen(false)
    setQuery('')
    setResults([])
  }

  const applyManual = () => {
    const lat = Number.parseFloat(manualLat.replace(',', '.'))
    const lon = Number.parseFloat(manualLon.replace(',', '.'))
    if (!Number.isFinite(lat) || !Number.isFinite(lon) || lat < -90 || lat > 90 || lon < -180 || lon > 180) {
      return
    }
    onSetLocation({ latitude: lat, longitude: lon, label: 'Manuelle Koordinaten' }, 'manual')
    setOpen(false)
  }

  return (
    <div className="relative" ref={panelRef}>
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        className="flex flex-col items-end text-right group"
        aria-expanded={open}
        aria-haspopup="dialog"
      >
        <span className="text-xs text-dusk group-hover:text-cyan transition-colors">
          {location.label ?? 'Standort'}
          {source === 'default' && ' · Beispiel'}
        </span>
        <span className="tabular text-sm text-starlight group-hover:text-cyan transition-colors">
          {formatCoord(location)}
        </span>
      </button>

      {open && (
        <div
          role="dialog"
          aria-label="Standort einstellen"
          className="absolute right-0 top-full mt-3 w-80 max-w-[90vw] bg-deep border border-hairline rounded-lg shadow-2xl shadow-black/50 p-4 z-50"
        >
          <button
            type="button"
            onClick={onRequestGeolocation}
            disabled={geoStatus === 'pending'}
            className="w-full text-sm text-left px-3 py-2 rounded border border-hairline hover:border-cyan hover:text-cyan transition-colors disabled:opacity-50"
          >
            {geoStatus === 'pending' ? 'Ermittle Standort…' : '📍 Aktuellen Standort verwenden'}
          </button>
          {geoError && <p className="text-xs text-amber mt-2">{geoError}</p>}

          <div className="mt-4">
            <label htmlFor="place-search" className="text-[11px] uppercase tracking-wider text-dusk-dim">
              Ort suchen
            </label>
            <input
              id="place-search"
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="z. B. München"
              className="mt-1 w-full bg-void border border-hairline rounded px-3 py-2 text-sm text-starlight placeholder:text-dusk-dim focus:border-cyan outline-none"
              autoComplete="off"
            />
            {searchStatus === 'pending' && <p className="text-xs text-dusk-dim mt-1">Suche…</p>}
            {searchStatus === 'error' && <p className="text-xs text-amber mt-1">Ortssuche nicht erreichbar.</p>}
            {results.length > 0 && (
              <ul className="mt-2 divide-y divide-hairline-soft border border-hairline-soft rounded overflow-hidden">
                {results.map((r, i) => (
                  <li key={i}>
                    <button
                      type="button"
                      onClick={() => selectResult(r)}
                      className="w-full text-left px-3 py-2 text-sm text-starlight hover:bg-hairline-soft transition-colors"
                    >
                      {r.name}
                      <span className="text-dusk-dim">
                        {[r.admin1, r.country].filter(Boolean).length > 0
                          ? `, ${[r.admin1, r.country].filter(Boolean).join(', ')}`
                          : ''}
                      </span>
                    </button>
                  </li>
                ))}
              </ul>
            )}
          </div>

          <div className="mt-4 pt-4 border-t border-hairline-soft">
            <label className="text-[11px] uppercase tracking-wider text-dusk-dim">Koordinaten manuell</label>
            <div className="mt-1 flex gap-2">
              <input
                type="text"
                inputMode="decimal"
                value={manualLat}
                onChange={(e) => setManualLat(e.target.value)}
                placeholder="Breite"
                aria-label="Geografische Breite"
                className="tabular w-1/2 bg-void border border-hairline rounded px-2 py-1.5 text-sm text-starlight focus:border-cyan outline-none"
              />
              <input
                type="text"
                inputMode="decimal"
                value={manualLon}
                onChange={(e) => setManualLon(e.target.value)}
                placeholder="Länge"
                aria-label="Geografische Länge"
                className="tabular w-1/2 bg-void border border-hairline rounded px-2 py-1.5 text-sm text-starlight focus:border-cyan outline-none"
              />
            </div>
            <button
              type="button"
              onClick={applyManual}
              className="mt-2 w-full text-sm px-3 py-1.5 rounded border border-hairline hover:border-cyan hover:text-cyan transition-colors"
            >
              Übernehmen
            </button>
          </div>
        </div>
      )}
    </div>
  )
}
