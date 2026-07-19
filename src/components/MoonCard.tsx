import type { MoonData } from '../lib/moon'
import { formatAu, formatKm, formatTime } from '../lib/format'
import { MoonPhaseIcon } from './MoonPhaseIcon'

interface MoonCardProps {
  moon: MoonData
}

export function MoonCard({ moon }: MoonCardProps) {
  const { phaseName, illuminatedFraction, waxing, distanceAu, distanceKm, riseTransitSet } = moon

  return (
    <section aria-labelledby="moon-heading">
      <h2 id="moon-heading" className="font-display text-2xl md:text-3xl text-starlight px-1">
        Mond
      </h2>
      <div className="mt-4 md:mt-6 flex flex-col sm:flex-row items-start sm:items-center gap-6 rounded-md border border-hairline px-5 py-5">
        <MoonPhaseIcon size={72} illuminatedFraction={illuminatedFraction} waxing={waxing} className="shrink-0" />

        <div className="flex-1 min-w-0">
          <div className="flex items-baseline gap-2 flex-wrap">
            <span className="font-display text-xl text-starlight">{phaseName}</span>
            <span className="tabular text-sm text-dusk">
              {(illuminatedFraction * 100).toFixed(0)} % beleuchtet · {waxing ? 'zunehmend' : 'abnehmend'}
            </span>
          </div>

          <dl className="mt-3 grid grid-cols-3 gap-x-4 gap-y-1 max-w-md">
            <dt className="text-[11px] uppercase tracking-wider text-dusk-dim">Aufgang</dt>
            <dt className="text-[11px] uppercase tracking-wider text-dusk-dim">Kulmination</dt>
            <dt className="text-[11px] uppercase tracking-wider text-dusk-dim">Untergang</dt>
            <dd className="tabular text-sm text-starlight">{formatTime(riseTransitSet.rise)}</dd>
            <dd className="tabular text-sm text-starlight">{formatTime(riseTransitSet.transit)}</dd>
            <dd className="tabular text-sm text-starlight">{formatTime(riseTransitSet.set)}</dd>
          </dl>

          <p className="tabular text-xs text-dusk-dim mt-3">
            Distanz: {formatAu(distanceAu)} AU · {formatKm(distanceKm)} km
          </p>
        </div>
      </div>
    </section>
  )
}
