import { useMemo, useState } from 'react'
import type { PlanetSnapshot } from '../lib/astronomy'
import { formatAu, formatDateShort, formatKm } from '../lib/format'
import { PlanetGlyph } from './PlanetGlyph'

interface DistanceStripProps {
  snapshots: PlanetSnapshot[]
  sunAu: number
  date: Date
  isLive: boolean
  onSelectPlanet: (id: string) => void
}

const DOMAIN_MIN_AU = 0.3
const DOMAIN_MAX_AU = 31
const TICKS_AU = [0.3, 1, 3, 10, 30]
// Skala wird auf [EDGE_PAD, 100 - EDGE_PAD] gemappt statt [0, 100], damit
// Icons/Labels am Rand (Merkur nahe 0.3 AU, Neptun nahe 31 AU) nicht
// abgeschnitten werden.
const EDGE_PAD_PCT = 6

function logPercent(au: number): number {
  const clamped = Math.min(Math.max(au, DOMAIN_MIN_AU), DOMAIN_MAX_AU)
  const t =
    (Math.log10(clamped) - Math.log10(DOMAIN_MIN_AU)) /
    (Math.log10(DOMAIN_MAX_AU) - Math.log10(DOMAIN_MIN_AU))
  return EDGE_PAD_PCT + t * (100 - 2 * EDGE_PAD_PCT)
}

// Mindestabstand zweier Planeten auf der Skala (in %), unterhalb dessen sich
// Icon/Label überlappen würden - z. B. bei einer scheinbaren Konjunktion.
const MIN_GAP_PCT = 7
const ROW_HEIGHT_PX = 92
const BASE_ROW_TOP_PX = 178

export function DistanceStrip({ snapshots, sunAu, date, isLive, onSelectPlanet }: DistanceStripProps) {
  const [activeId, setActiveId] = useState<string | null>(null)

  const items = useMemo(() => {
    const sorted = snapshots
      .map((s, i) => ({ snapshot: s, percent: logPercent(s.distanceAu), index: i }))
      .sort((a, b) => a.percent - b.percent)

    // Greedy Zeilenzuweisung: liegt ein Planet zu nah am zuletzt in einer
    // Zeile platzierten Nachbarn, wandert er in die nächste freie Zeile
    // darunter, damit sich Namen/Werte auch bei engen Konjunktionen nicht
    // überlappen.
    const rowLastPercent: number[] = []
    return sorted.map((item) => {
      let row = rowLastPercent.findIndex((p) => item.percent - p >= MIN_GAP_PCT)
      if (row === -1) {
        row = rowLastPercent.length
        rowLastPercent.push(item.percent)
      } else {
        rowLastPercent[row] = item.percent
      }
      return { ...item, row }
    })
  }, [snapshots])

  const maxRow = items.reduce((max, item) => Math.max(max, item.row), 0)
  const containerHeightPx = BASE_ROW_TOP_PX + (maxRow + 1) * ROW_HEIGHT_PX + 20

  const sunPercent = logPercent(sunAu)

  return (
    <section aria-labelledby="distance-strip-heading" className="relative">
      <div className="flex items-baseline justify-between gap-4 px-1">
        <h2 id="distance-strip-heading" className="font-display text-2xl md:text-3xl text-starlight">
          {isLive ? 'Aktuelle Distanzen' : `Distanzen am ${formatDateShort(date)}`}
        </h2>
        <span className="tabular text-xs text-dusk shrink-0 border border-hairline rounded-full px-2.5 py-1">
          log-Skala · 0,3–31 AU
        </span>
      </div>
      <p className="md:hidden text-[11px] text-dusk-dim px-1 mt-1" aria-hidden="true">
        ← wischen zum Scrollen →
      </p>

      <div
        className="mt-4 overflow-x-auto overflow-y-visible pb-4 -mx-4 px-4 md:mx-0 md:px-0"
        tabIndex={0}
        role="group"
        aria-label="Distanzstreifen, horizontal scrollbar"
      >
        <div className="relative min-w-[760px]" style={{ height: `${containerHeightPx}px` }}>
          {/* Sonne, oberhalb der Achse - eigene Zeile, damit sie nicht mit Planetenlabels kollidiert */}
          <div
            className="absolute flex flex-col items-center -translate-x-1/2 animate-fade-up"
            style={{ left: `${sunPercent}%`, top: '86px', animationDelay: '0ms' }}
          >
            <span className="font-display text-xs text-amber mb-1">Sonne</span>
            <PlanetGlyph id="sun" colorVar="--color-sun" size={14} />
          </div>

          {/* Achslinie */}
          <div className="absolute left-0 right-0 bg-hairline" style={{ top: '146px', height: '1px' }} />

          {/* Ticks */}
          {TICKS_AU.map((tick) => {
            const p = logPercent(tick)
            return (
              <div key={tick} className="absolute -translate-x-1/2" style={{ left: `${p}%`, top: '140px' }}>
                <div className="w-px h-3 bg-dusk-dim mx-auto" />
                <span className="tabular text-[11px] text-dusk block mt-1 whitespace-nowrap">{tick} AU</span>
              </div>
            )
          })}

          {/* Planeten, unterhalb der Achse - bei engen Konjunktionen gestaffelt in mehreren Zeilen */}
          {items.map(({ snapshot, percent, index, row }) => {
            const isActive = activeId === snapshot.planet.id
            const size = 30
            const rowTop = BASE_ROW_TOP_PX + row * ROW_HEIGHT_PX
            return (
              <button
                key={snapshot.planet.id}
                type="button"
                onFocus={() => setActiveId(snapshot.planet.id)}
                onBlur={() => setActiveId(null)}
                onMouseEnter={() => setActiveId(snapshot.planet.id)}
                onMouseLeave={() => setActiveId(null)}
                onClick={() => onSelectPlanet(snapshot.planet.id)}
                className="absolute -translate-x-1/2 flex flex-col items-center group animate-fade-up cursor-pointer"
                style={{
                  left: `${percent}%`,
                  top: `${rowTop}px`,
                  animationDelay: `${120 + index * 90}ms`,
                }}
                aria-label={`${snapshot.planet.name}: ${formatAu(snapshot.distanceAu)} AU, ${formatKm(snapshot.distanceKm)} km`}
              >
                {row > 0 && (
                  <span
                    className="absolute bg-hairline"
                    style={{
                      width: '1px',
                      height: `${rowTop - 146}px`,
                      top: `${146 - rowTop}px`,
                      left: '50%',
                      transform: 'translateX(-50%)',
                    }}
                    aria-hidden="true"
                  />
                )}
                <span
                  className={`transition-transform duration-300 ${isActive ? 'scale-125' : 'scale-100'}`}
                  style={{ filter: isActive ? 'drop-shadow(0 0 10px var(--color-cyan))' : 'none' }}
                >
                  <PlanetGlyph id={snapshot.planet.id} colorVar={snapshot.planet.colorVar} size={size} />
                </span>
                <span className="font-display text-sm text-starlight mt-2 whitespace-nowrap">
                  {snapshot.planet.name}
                </span>
                <span
                  className={`tabular text-[11px] text-dusk whitespace-nowrap transition-opacity duration-200 ${
                    isActive ? 'opacity-100' : 'opacity-70'
                  }`}
                >
                  {formatAu(snapshot.distanceAu)} AU
                </span>
              </button>
            )
          })}
        </div>
      </div>
      <p className="text-xs text-dusk-dim px-1">
        Geozentrische Distanz (Entfernung von der Erde), logarithmisch aufgetragen – linear wäre die
        Skala bei einer Spanne von 0,3 bis 31 AU unbrauchbar. Zum Vergleich: die Sonne steht bei ≈1 AU.
      </p>
    </section>
  )
}
