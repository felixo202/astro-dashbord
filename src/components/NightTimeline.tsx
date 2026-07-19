import { useMemo, type ReactNode } from 'react'
import type { AltitudeSample, NightData, RiseTransitSet, VisibilityWindow } from '../lib/astronomy'
import type { MoonData } from '../lib/moon'
import { formatTime } from '../lib/format'
import { PlanetGlyph } from './PlanetGlyph'
import { MoonPhaseIcon } from './MoonPhaseIcon'

interface NightTimelineProps {
  nightData: NightData
  moon: MoonData
  liveNow: Date
  isLive: boolean
}

function pct(t: Date, start: number, end: number): number {
  return Math.min(100, Math.max(0, ((t.getTime() - start) / (end - start)) * 100))
}

// Beobachtbarkeit ist real ein stetiger Übergang statt eines Sprungs bei
// einer festen Gradzahl - Extinktion nimmt kontinuierlich mit sinkender Höhe
// zu. ALT_FULL markiert die Höhe, ab der der Balken volle Intensität zeigt;
// MIN_OPACITY sorgt dafür, dass ein Planet knapp über dem Horizont noch
// sichtbar (aber blass) bleibt, statt zu verschwinden.
const ALT_FULL_DEG = 35
const MIN_OPACITY = 0.16

function altitudeOpacity(altitudeDeg: number): number {
  const t = Math.min(1, Math.max(0, altitudeDeg / ALT_FULL_DEG))
  return MIN_OPACITY + t * (1 - MIN_OPACITY)
}

function altitudeGradient(samples: AltitudeSample[], colorVar: string, barStart: number, barEnd: number): string {
  if (samples.length === 0) return 'transparent'
  const stops = samples.map((s) => {
    const localPct = ((s.time.getTime() - barStart) / (barEnd - barStart)) * 100
    const opacityPct = (altitudeOpacity(s.altitudeDeg) * 100).toFixed(0)
    return `color-mix(in srgb, var(${colorVar}) ${opacityPct}%, transparent) ${localPct.toFixed(2)}%`
  })
  if (stops.length === 1) stops.push(stops[0])
  return `linear-gradient(to right, ${stops.join(', ')})`
}

const REASON_NEAR_SUN = 'Sonnennähe – im Streulicht der Sonne'
const REASON_NEVER_RISES = 'geht in dieser Nacht nicht auf'

interface TimelineRowProps {
  glyph: ReactNode
  label: string
  colorVar: string
  horizonWindow: VisibilityWindow | null
  altitudeCurve: AltitudeSample[]
  riseTransitSet: RiseTransitSet
  unavailableReason: string
  start: number
  end: number
}

function TimelineRow({
  glyph,
  label,
  colorVar,
  horizonWindow,
  altitudeCurve,
  riseTransitSet,
  unavailableReason,
  start,
  end,
}: TimelineRowProps) {
  const barStart = horizonWindow ? horizonWindow.start.getTime() : 0
  const barEnd = horizonWindow ? horizonWindow.end.getTime() : 0
  return (
    <div className="relative flex items-center h-12 px-2">
      <div className="flex items-center gap-3 w-28 shrink-0">
        {glyph}
        <span className="font-display text-sm text-starlight whitespace-nowrap">{label}</span>
      </div>
      <div className="relative flex-1 h-full">
        {horizonWindow ? (
          <>
            <div
              className="absolute top-1/2 -translate-y-1/2 h-2.5 rounded-full animate-fade-up"
              style={{
                left: `${pct(horizonWindow.start, start, end)}%`,
                width: `${Math.max(0.6, pct(horizonWindow.end, start, end) - pct(horizonWindow.start, start, end))}%`,
                background: altitudeGradient(altitudeCurve, colorVar, barStart, barEnd),
              }}
              title={`Aufgang ${formatTime(horizonWindow.start)} · max. ${horizonWindow.maxAltitudeDeg.toFixed(0)}° Höhe · Untergang ${formatTime(horizonWindow.end)}`}
            />
            {riseTransitSet.transit &&
              riseTransitSet.transit.getTime() >= start &&
              riseTransitSet.transit.getTime() <= end && (
                <div
                  className="absolute top-1/2 -translate-y-1/2 w-px h-4 bg-starlight/50"
                  style={{ left: `${pct(riseTransitSet.transit, start, end)}%` }}
                  title={`Kulmination ${formatTime(riseTransitSet.transit)} (${horizonWindow.maxAltitudeDeg.toFixed(0)}°)`}
                />
              )}
          </>
        ) : (
          <span className="absolute top-1/2 -translate-y-1/2 text-[11px] text-dusk-dim italic">
            nicht beobachtbar – {unavailableReason}
          </span>
        )}
      </div>
    </div>
  )
}

function nightRangeLabel(sunset: Date, sunrise: Date): string {
  const fmt = (d: Date) => d.toLocaleDateString('de-DE', { day: '2-digit', month: '2-digit' })
  return sunset.toDateString() === sunrise.toDateString()
    ? `Nacht vom ${fmt(sunset)}`
    : `Nacht vom ${fmt(sunset)} auf ${fmt(sunrise)}`
}

export function NightTimeline({ nightData, moon, liveNow, isLive }: NightTimelineProps) {
  const { twilight, planets } = nightData
  const { sunset, sunrise } = twilight

  const gradient = useMemo(() => {
    if (!sunset || !sunrise) return 'var(--color-void)'
    const start = sunset.getTime()
    const end = sunrise.getTime()
    const stops: Array<{ t: Date; color: string }> = []
    stops.push({ t: sunset, color: 'color-mix(in srgb, var(--color-amber-dim) 55%, var(--color-deep))' })
    if (twilight.civilDusk) stops.push({ t: twilight.civilDusk, color: 'var(--color-deep-2)' })
    if (twilight.nauticalDusk) stops.push({ t: twilight.nauticalDusk, color: '#080c17' })
    if (twilight.astronomicalDusk) stops.push({ t: twilight.astronomicalDusk, color: 'var(--color-void)' })
    if (twilight.astronomicalDawn) stops.push({ t: twilight.astronomicalDawn, color: 'var(--color-void)' })
    if (twilight.nauticalDawn) stops.push({ t: twilight.nauticalDawn, color: '#080c17' })
    if (twilight.civilDawn) stops.push({ t: twilight.civilDawn, color: 'var(--color-deep-2)' })
    stops.push({ t: sunrise, color: 'color-mix(in srgb, var(--color-amber-dim) 55%, var(--color-deep))' })

    const parts = stops.map((s) => `${s.color} ${pct(s.t, start, end).toFixed(2)}%`)
    return `linear-gradient(to right, ${parts.join(', ')})`
  }, [sunset, sunrise, twilight])

  const hourTicks = useMemo(() => {
    if (!sunset || !sunrise) return []
    // Mindestabstand zu den Rand-Labels (Sonnenuntergang/-aufgang), damit sich
    // die Uhrzeit-Beschriftungen nicht überlappen.
    const EDGE_BUFFER_MS = 45 * 60_000
    const ticks: Date[] = []
    const first = new Date(sunset)
    first.setMinutes(0, 0, 0)
    if (first.getTime() <= sunset.getTime()) first.setHours(first.getHours() + 1)
    for (let t = first.getTime(); t <= sunrise.getTime() - EDGE_BUFFER_MS; t += 3_600_000) {
      if (t - sunset.getTime() >= EDGE_BUFFER_MS) ticks.push(new Date(t))
    }
    return ticks
  }, [sunset, sunrise])

  if (!sunset || !sunrise) {
    return (
      <section aria-labelledby="timeline-heading">
        <h2 id="timeline-heading" className="font-display text-2xl md:text-3xl text-starlight px-1">
          Sichtbarkeit
        </h2>
        <p className="text-sm text-dusk mt-4 px-1">
          Für diesen Standort und Zeitpunkt konnte kein Sonnenauf-/-untergang berechnet werden
          (z. B. Polartag/Polarnacht in hohen Breiten).
        </p>
      </section>
    )
  }

  const start = sunset.getTime()
  const end = sunrise.getTime()
  const nowPct = isLive && liveNow.getTime() >= start && liveNow.getTime() <= end ? pct(liveNow, start, end) : null

  return (
    <section aria-labelledby="timeline-heading">
      <div className="flex items-baseline justify-between gap-4 px-1">
        <h2 id="timeline-heading" className="font-display text-2xl md:text-3xl text-starlight">
          {isLive ? 'Sichtbarkeit heute Nacht' : 'Sichtbarkeit'}
        </h2>
        <span className="tabular text-xs text-dusk shrink-0">{nightRangeLabel(sunset, sunrise)}</span>
      </div>
      <div className="mt-1 px-1 flex items-center gap-2">
        <span
          className="inline-block w-16 h-2 rounded-full shrink-0"
          style={{ background: 'linear-gradient(to right, color-mix(in srgb, var(--color-cyan) 16%, transparent), var(--color-cyan))' }}
          aria-hidden="true"
        />
        <span className="text-xs text-dusk-dim">
          Horizontnähe → hoch am Himmel. Beobachtbarkeit ist fließend, nicht binär: knapp über dem
          Horizont blass (mehr Extinktion, oft Horizontobjekte im Weg), ab ≈{ALT_FULL_DEG}° Höhe volle
          Intensität.
        </span>
      </div>
      <p className="md:hidden text-[11px] text-dusk-dim px-1 mt-2" aria-hidden="true">
        ← wischen zum Scrollen →
      </p>

      <div className="mt-2 md:mt-6 overflow-x-auto -mx-4 px-4 md:mx-0 md:px-0">
        <div className="min-w-[720px]">
          <div className="relative rounded-md overflow-hidden border border-hairline" style={{ background: gradient }}>
            {nowPct !== null && (
              <div
                className="absolute top-0 bottom-0 w-px bg-cyan z-10"
                style={{ left: `${nowPct}%` }}
                aria-hidden="true"
              >
                <span className="absolute -top-5 -translate-x-1/2 text-[10px] text-cyan tabular whitespace-nowrap">
                  jetzt
                </span>
              </div>
            )}

            <div className="divide-y divide-white/5">
              {planets.map(({ snapshot, horizonWindow, altitudeCurve, riseTransitSet }) => (
                <TimelineRow
                  key={snapshot.planet.id}
                  glyph={<PlanetGlyph id={snapshot.planet.id} colorVar={snapshot.planet.colorVar} size={16} />}
                  label={snapshot.planet.name}
                  colorVar={snapshot.planet.colorVar}
                  horizonWindow={horizonWindow}
                  altitudeCurve={altitudeCurve}
                  riseTransitSet={riseTransitSet}
                  unavailableReason={snapshot.nearSun ? REASON_NEAR_SUN : REASON_NEVER_RISES}
                  start={start}
                  end={end}
                />
              ))}
            </div>
            <div className="border-t border-hairline">
              <TimelineRow
                glyph={
                  <MoonPhaseIcon
                    size={16}
                    illuminatedFraction={moon.illuminatedFraction}
                    waxing={moon.waxing}
                  />
                }
                label="Mond"
                colorVar="--color-moon"
                horizonWindow={moon.horizonWindow}
                altitudeCurve={moon.altitudeCurve}
                riseTransitSet={moon.riseTransitSet}
                unavailableReason={REASON_NEVER_RISES}
                start={start}
                end={end}
              />
            </div>
          </div>

          {/* Zeitachse unten: Sonnenuntergang/-aufgang plus stündliche Ticks */}
          <div className="relative h-6 mt-1">
            <span className="absolute left-0 flex flex-col items-start">
              <span className="w-px h-2 bg-dusk-dim" />
              <span className="tabular text-[11px] text-starlight mt-1">{formatTime(sunset)}</span>
            </span>
            {hourTicks.map((t) => (
              <span
                key={t.toISOString()}
                className="absolute -translate-x-1/2 flex flex-col items-center"
                style={{ left: `${pct(t, start, end)}%` }}
              >
                <span className="w-px h-2 bg-hairline" />
                <span className="tabular text-[11px] text-dusk-dim mt-1 whitespace-nowrap">{formatTime(t)}</span>
              </span>
            ))}
            <span className="absolute right-0 flex flex-col items-end">
              <span className="w-px h-2 bg-dusk-dim" />
              <span className="tabular text-[11px] text-starlight mt-1">{formatTime(sunrise)}</span>
            </span>
          </div>
        </div>
      </div>
    </section>
  )
}
