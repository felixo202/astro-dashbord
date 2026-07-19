import { useMemo } from 'react'
import type { TwilightTimes } from '../lib/astronomy'
import type { HourlyWeather } from '../lib/weather'
import type { SeeingPoint } from '../lib/seeing'
import { useNightWeather } from '../lib/useWeather'
import { formatTime } from '../lib/format'
import type { GeoLocation } from '../lib/astronomy'

interface WeatherStripProps {
  location: GeoLocation
  twilight: TwilightTimes
  referenceDate: Date
}

function nearestSeeing(points: SeeingPoint[], time: Date, toleranceMs = 2 * 3_600_000): SeeingPoint | null {
  let best: SeeingPoint | null = null
  let bestDiff = Infinity
  for (const p of points) {
    const diff = Math.abs(p.time.getTime() - time.getTime())
    if (diff < bestDiff) {
      bestDiff = diff
      best = p
    }
  }
  return best && bestDiff <= toleranceMs ? best : null
}

function seeingColor(index: number): string {
  if (index <= 2) return 'var(--color-cyan)'
  if (index <= 5) return 'var(--color-dusk)'
  return 'var(--color-amber)'
}

export function WeatherStrip({ location, twilight, referenceDate }: WeatherStripProps) {
  const { weather, seeing } = useNightWeather(location, referenceDate)
  const { sunset, sunrise } = twilight

  const nightHours: HourlyWeather[] = useMemo(() => {
    if (!weather.data || !sunset || !sunrise) return []
    return weather.data.filter((h) => h.time.getTime() >= sunset.getTime() && h.time.getTime() <= sunrise.getTime())
  }, [weather.data, sunset, sunrise])

  if (!sunset || !sunrise) return null

  return (
    <section aria-labelledby="weather-heading">
      <div className="flex items-baseline justify-between gap-4 px-1">
        <h2 id="weather-heading" className="font-display text-2xl md:text-3xl text-starlight">
          Wetter &amp; Seeing
        </h2>
      </div>

      {(weather.status === 'error' || weather.status === 'out-of-range') && (
        <p className="text-sm text-amber mt-3 px-1">⚠ {weather.error}</p>
      )}
      {weather.status === 'loading' && <p className="text-sm text-dusk mt-3 px-1">Lade Wettervorhersage…</p>}

      {weather.status === 'success' && nightHours.length > 0 && (
        <p className="md:hidden text-[11px] text-dusk-dim px-1 mt-3" aria-hidden="true">
          ← wischen zum Scrollen →
        </p>
      )}
      {weather.status === 'success' && nightHours.length > 0 && (
        <div className="mt-2 md:mt-6 overflow-x-auto -mx-4 px-4 md:mx-0 md:px-0">
          <div className="min-w-[720px] space-y-1">
            {/* Wolkenbedeckung gesamt */}
            <div className="flex items-center h-16">
              <div className="w-28 shrink-0 text-[11px] text-dusk-dim uppercase tracking-wider">Bedeckung</div>
              <div className="relative flex-1 h-full flex items-end gap-px border-b border-hairline">
                {nightHours.map((h) => (
                  <div
                    key={h.time.toISOString()}
                    className="flex-1 rounded-t-sm bg-starlight/70"
                    style={{ height: `${Math.max(2, h.cloudCoverTotal)}%`, opacity: 0.25 + h.cloudCoverTotal / 150 }}
                    title={`${formatTime(h.time)} · gesamt ${h.cloudCoverTotal.toFixed(0)}% · tief ${h.cloudCoverLow.toFixed(0)}% · mittel ${h.cloudCoverMid.toFixed(0)}% · hoch ${h.cloudCoverHigh.toFixed(0)}%`}
                  />
                ))}
              </div>
            </div>

            {/* Seeing */}
            <div className="flex items-center h-8">
              <div className="w-28 shrink-0 text-[11px] text-dusk-dim uppercase tracking-wider">Seeing</div>
              <div className="relative flex-1 h-full">
                {seeing.status === 'success' && seeing.data ? (
                  <div className="flex h-full gap-px">
                    {nightHours.map((h) => {
                      const p = nearestSeeing(seeing.data!, h.time)
                      return (
                        <div
                          key={h.time.toISOString()}
                          className="flex-1 rounded-sm"
                          style={{ background: p ? seeingColor(p.seeingIndex) : 'var(--color-hairline)' }}
                          title={p ? `${formatTime(h.time)} · Seeing: ${p.seeingLabel} (${p.seeingRangeArcsec})` : 'keine Daten'}
                        />
                      )
                    })}
                  </div>
                ) : (
                  <span className="text-xs text-dusk-dim italic">
                    {seeing.status === 'error' || seeing.status === 'out-of-range' ? seeing.error : 'lädt…'}
                  </span>
                )}
              </div>
            </div>

            {/* Transparenz */}
            <div className="flex items-center h-8">
              <div className="w-28 shrink-0 text-[11px] text-dusk-dim uppercase tracking-wider">Transparenz</div>
              <div className="relative flex-1 h-full">
                {seeing.status === 'success' && seeing.data ? (
                  <div className="flex h-full gap-px">
                    {nightHours.map((h) => {
                      const p = nearestSeeing(seeing.data!, h.time)
                      return (
                        <div
                          key={h.time.toISOString()}
                          className="flex-1 rounded-sm"
                          style={{ background: p ? seeingColor(p.transparencyIndex) : 'var(--color-hairline)' }}
                          title={
                            p
                              ? `${formatTime(h.time)} · Transparenz: ${p.transparencyLabel} (${p.transparencyRangeMag})`
                              : 'keine Daten'
                          }
                        />
                      )
                    })}
                  </div>
                ) : (
                  <span className="text-xs text-dusk-dim italic">
                    {seeing.status === 'error' || seeing.status === 'out-of-range' ? 'nicht verfügbar' : 'lädt…'}
                  </span>
                )}
              </div>
            </div>

            {/* Zeitachse */}
            <div className="relative h-5">
              <span className="absolute left-0 tabular text-[11px] text-dusk">{formatTime(sunset)}</span>
              <span className="absolute right-0 tabular text-[11px] text-dusk">{formatTime(sunrise)}</span>
            </div>
          </div>
        </div>
      )}

      {/* Kompakte stündliche Werte */}
      {weather.status === 'success' && nightHours.length > 0 && (
        <div className="mt-6 overflow-x-auto -mx-4 px-4 md:mx-0 md:px-0">
          <table className="w-full min-w-[720px] border-collapse">
            <thead>
              <tr className="text-left text-[11px] uppercase tracking-wider text-dusk-dim border-b border-hairline">
                <th scope="col" className="py-2 pr-4 font-body font-medium">
                  Zeit
                </th>
                <th scope="col" className="py-2 px-4 font-body font-medium text-right">
                  Temp.
                </th>
                <th scope="col" className="py-2 px-4 font-body font-medium text-right">
                  Taupunkt
                </th>
                <th scope="col" className="py-2 px-4 font-body font-medium text-right">
                  Feuchte
                </th>
                <th scope="col" className="py-2 pl-4 font-body font-medium text-right">
                  Wind
                </th>
              </tr>
            </thead>
            <tbody>
              {nightHours
                .filter((_, i) => i % 2 === 0)
                .map((h) => (
                  <tr key={h.time.toISOString()} className="border-b border-hairline-soft">
                    <td className="tabular text-sm text-starlight py-2 pr-4">{formatTime(h.time)}</td>
                    <td className="tabular text-sm text-starlight text-right py-2 px-4">
                      {h.temperatureC.toFixed(1)} °C
                    </td>
                    <td className="tabular text-sm text-dusk text-right py-2 px-4">{h.dewPointC.toFixed(1)} °C</td>
                    <td className="tabular text-sm text-dusk text-right py-2 px-4">{h.humidityPct.toFixed(0)} %</td>
                    <td className="tabular text-sm text-dusk text-right py-2 pl-4">
                      {h.windSpeedKmh.toFixed(0)} km/h
                    </td>
                  </tr>
                ))}
            </tbody>
          </table>
        </div>
      )}

      <p className="text-xs text-dusk-dim px-1 mt-3">
        Wolkenbedeckung, Temperatur, Taupunkt, Feuchte und Wind: Open-Meteo. Seeing/Transparenz: 7Timer!
        ASTRO. Balkenfarbe Seeing/Transparenz: Cyan = gut, Grau = mäßig, Amber = schlecht.
      </p>
    </section>
  )
}
