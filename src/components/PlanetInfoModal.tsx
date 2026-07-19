import { useEffect, useRef } from 'react'
import type { PlanetNightData } from '../lib/astronomy'
import { formatArcsec, formatAu, formatDeg, formatKm, formatMagnitude, formatTime } from '../lib/format'
import { PLANET_FACTS } from '../lib/planetFacts'
import { PlanetGlyph } from './PlanetGlyph'

interface PlanetInfoModalProps {
  data: PlanetNightData
  onClose: () => void
}

const VISIBILITY_LABEL: Record<string, string> = {
  morning: 'Morgenhimmel',
  evening: 'Abendhimmel',
}

export function PlanetInfoModal({ data, onClose }: PlanetInfoModalProps) {
  const { snapshot, riseTransitSet, horizonWindow } = data
  const facts = PLANET_FACTS[snapshot.planet.id]
  const closeRef = useRef<HTMLButtonElement>(null)

  useEffect(() => {
    closeRef.current?.focus()
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose()
    }
    document.addEventListener('keydown', onKeyDown)
    return () => document.removeEventListener('keydown', onKeyDown)
  }, [onClose])

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-void/80 backdrop-blur-sm px-4"
      onClick={onClose}
      role="presentation"
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="planet-modal-heading"
        className="w-full max-w-md max-h-[85vh] overflow-y-auto rounded-md border border-hairline bg-deep p-6"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-start justify-between gap-4">
          <div className="flex items-center gap-3">
            <PlanetGlyph id={snapshot.planet.id} colorVar={snapshot.planet.colorVar} size={36} />
            <h2 id="planet-modal-heading" className="font-display text-2xl text-starlight">
              {snapshot.planet.name}
            </h2>
          </div>
          <button
            ref={closeRef}
            type="button"
            onClick={onClose}
            className="shrink-0 text-dusk hover:text-starlight text-xl leading-none px-1"
            aria-label="Schließen"
          >
            ✕
          </button>
        </div>

        <p className="text-sm text-dusk mt-4 leading-relaxed">{facts.description}</p>

        <dl className="mt-5 grid grid-cols-2 gap-x-4 gap-y-3">
          <div>
            <dt className="text-[11px] uppercase tracking-wider text-dusk-dim">Distanz</dt>
            <dd className="tabular text-sm text-starlight mt-0.5">
              {formatAu(snapshot.distanceAu)} AU ({formatKm(snapshot.distanceKm)} km)
            </dd>
          </div>
          <div>
            <dt className="text-[11px] uppercase tracking-wider text-dusk-dim">Scheinb. Durchmesser</dt>
            <dd className="tabular text-sm text-starlight mt-0.5">{formatArcsec(snapshot.angularDiameterArcsec)}″</dd>
          </div>
          <div>
            <dt className="text-[11px] uppercase tracking-wider text-dusk-dim">Helligkeit</dt>
            <dd className="tabular text-sm text-starlight mt-0.5">{formatMagnitude(snapshot.magnitude)} mag</dd>
          </div>
          <div>
            <dt className="text-[11px] uppercase tracking-wider text-dusk-dim">Elongation</dt>
            <dd className="tabular text-sm text-starlight mt-0.5">
              {formatDeg(snapshot.elongationDeg)}°
              {!snapshot.nearSun && ` · ${VISIBILITY_LABEL[snapshot.elongationVisibility] ?? snapshot.elongationVisibility}`}
            </dd>
          </div>
          <div>
            <dt className="text-[11px] uppercase tracking-wider text-dusk-dim">Sternbild</dt>
            <dd className="text-sm text-starlight mt-0.5">
              {snapshot.constellation} ({snapshot.constellationSymbol})
            </dd>
          </div>
          <div>
            <dt className="text-[11px] uppercase tracking-wider text-dusk-dim">Umlaufzeit</dt>
            <dd className="tabular text-sm text-starlight mt-0.5">{facts.orbitalPeriodYears} Jahre</dd>
          </div>
          <div>
            <dt className="text-[11px] uppercase tracking-wider text-dusk-dim">Rotation</dt>
            <dd className="tabular text-sm text-starlight mt-0.5">
              {Math.abs(facts.rotationDays).toFixed(facts.rotationDays < 10 ? 2 : 0)} Tage
              {facts.rotationDays < 0 && ' (retrograd)'}
            </dd>
          </div>
          <div>
            <dt className="text-[11px] uppercase tracking-wider text-dusk-dim">Monde</dt>
            <dd className="tabular text-sm text-starlight mt-0.5">{facts.moonCount}</dd>
          </div>
        </dl>

        <div className="mt-5 pt-4 border-t border-hairline-soft">
          <p className="text-[11px] uppercase tracking-wider text-dusk-dim mb-1.5">Diese Nacht</p>
          {horizonWindow ? (
            <dl className="grid grid-cols-3 gap-x-4 gap-y-1">
              <dt className="text-[11px] uppercase tracking-wider text-dusk-dim">Aufgang</dt>
              <dt className="text-[11px] uppercase tracking-wider text-dusk-dim">Kulmination</dt>
              <dt className="text-[11px] uppercase tracking-wider text-dusk-dim">Untergang</dt>
              <dd className="tabular text-sm text-starlight">{formatTime(riseTransitSet.rise)}</dd>
              <dd className="tabular text-sm text-starlight">
                {formatTime(riseTransitSet.transit)}
                {riseTransitSet.transitAltitudeDeg !== null && (
                  <span className="text-dusk"> ({riseTransitSet.transitAltitudeDeg.toFixed(0)}°)</span>
                )}
              </dd>
              <dd className="tabular text-sm text-starlight">{formatTime(riseTransitSet.set)}</dd>
            </dl>
          ) : (
            <p className="text-sm text-dusk-dim italic">
              nicht beobachtbar –{' '}
              {snapshot.nearSun ? 'Sonnennähe (im Streulicht der Sonne)' : 'geht in dieser Nacht nicht auf'}
            </p>
          )}
        </div>
      </div>
    </div>
  )
}
