import type { PlanetSnapshot } from '../lib/astronomy'
import { formatArcsec, formatAu, formatDeg, formatKm, formatMagnitude } from '../lib/format'
import { PlanetGlyph } from './PlanetGlyph'

interface PlanetTableProps {
  snapshots: PlanetSnapshot[]
  isLive: boolean
  onSelectPlanet: (id: string) => void
}

const VISIBILITY_LABEL: Record<string, string> = {
  morning: 'Morgenhimmel',
  evening: 'Abendhimmel',
}

export function PlanetTable({ snapshots, isLive, onSelectPlanet }: PlanetTableProps) {
  return (
    <section aria-labelledby="table-heading">
      <h2 id="table-heading" className="font-display text-2xl md:text-3xl text-starlight px-1">
        {isLive ? 'Momentaufnahme' : 'Werte zum gewählten Zeitpunkt'}
      </h2>
      <p className="md:hidden text-[11px] text-dusk-dim px-1 mt-1" aria-hidden="true">
        ← wischen zum Scrollen →
      </p>
      <div className="mt-2 md:mt-6 overflow-x-auto -mx-4 px-4 md:mx-0 md:px-0">
        <table className="w-full min-w-[820px] border-collapse">
          <thead>
            <tr className="text-left text-[11px] uppercase tracking-wider text-dusk-dim border-b border-hairline">
              <th scope="col" className="py-3 pr-4 font-body font-medium">
                Planet
              </th>
              <th scope="col" className="py-3 px-4 font-body font-medium text-right">
                Distanz (AU)
              </th>
              <th scope="col" className="py-3 px-4 font-body font-medium text-right">
                Distanz (km)
              </th>
              <th scope="col" className="py-3 px-4 font-body font-medium text-right">
                Durchmesser
              </th>
              <th scope="col" className="py-3 px-4 font-body font-medium text-right">
                Helligkeit
              </th>
              <th scope="col" className="py-3 px-4 font-body font-medium text-right">
                Elongation
              </th>
              <th scope="col" className="py-3 pl-4 font-body font-medium">
                Sternbild
              </th>
            </tr>
          </thead>
          <tbody>
            {snapshots.map((s) => (
              <tr
                key={s.planet.id}
                tabIndex={0}
                role="button"
                aria-label={`Details zu ${s.planet.name} anzeigen`}
                onClick={() => onSelectPlanet(s.planet.id)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' || e.key === ' ') {
                    e.preventDefault()
                    onSelectPlanet(s.planet.id)
                  }
                }}
                className="border-b border-hairline-soft group cursor-pointer hover:bg-hairline-soft/40 focus-visible:bg-hairline-soft/40"
              >
                <th scope="row" className="py-3 pr-4 font-normal">
                  <div className="flex items-center gap-3">
                    <PlanetGlyph id={s.planet.id} colorVar={s.planet.colorVar} size={22} />
                    <span className="font-display text-base text-starlight">{s.planet.name}</span>
                  </div>
                </th>
                <td className="tabular text-sm text-starlight text-right py-3 px-4">{formatAu(s.distanceAu)}</td>
                <td className="tabular text-sm text-dusk text-right py-3 px-4">{formatKm(s.distanceKm)}</td>
                <td className="tabular text-sm text-starlight text-right py-3 px-4">
                  {formatArcsec(s.angularDiameterArcsec)}″
                </td>
                <td className="tabular text-sm text-starlight text-right py-3 px-4">
                  {formatMagnitude(s.magnitude)}
                </td>
                <td className="py-3 px-4 text-right">
                  <span className="tabular text-sm text-starlight">{formatDeg(s.elongationDeg)}°</span>
                  {s.nearSun ? (
                    <span className="block text-[11px] text-amber mt-0.5">sonnennah</span>
                  ) : (
                    <span className="block text-[11px] text-dusk-dim mt-0.5">
                      {VISIBILITY_LABEL[s.elongationVisibility] ?? s.elongationVisibility}
                    </span>
                  )}
                </td>
                <td className="py-3 pl-4">
                  <span className="text-sm text-starlight">{s.constellation}</span>{' '}
                  <span className="tabular text-xs text-dusk-dim">({s.constellationSymbol})</span>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <p className="text-xs text-dusk-dim px-1 mt-3">
        Elongation: Winkelabstand von der Sonne, wie von der Erde aus gesehen. Werte unter ≈8° gelten
        praktisch als unbeobachtbar im Streulicht der Sonne.
      </p>
    </section>
  )
}
