import { Body, GeoVector, Illumination, MoonPhase, Observer } from 'astronomy-engine'
import type { GeoLocation } from './astronomy'
import {
  AU_KM,
  computeAltitudeCurve,
  computeRiseTransitSet,
  computeVisibilityWindow,
  toObserver,
  type AltitudeSample,
  type RiseTransitSet,
  type TwilightTimes,
  type VisibilityWindow,
} from './astronomy'

export type MoonPhaseName =
  | 'Neumond'
  | 'zunehmende Sichel'
  | 'erstes Viertel'
  | 'zunehmender Mond'
  | 'Vollmond'
  | 'abnehmender Mond'
  | 'letztes Viertel'
  | 'abnehmende Sichel'

// MoonPhase() liefert die ekliptikale Längendifferenz Sonne-Mond in [0, 360):
// 0 = Neumond, 90 = erstes Viertel, 180 = Vollmond, 270 = letztes Viertel.
// Die acht Standard-Phasennamen teilen den Kreis in 45°-Segmente, zentriert
// auf die jeweilige Haupt-/Zwischenphase.
const PHASE_NAMES: MoonPhaseName[] = [
  'Neumond',
  'zunehmende Sichel',
  'erstes Viertel',
  'zunehmender Mond',
  'Vollmond',
  'abnehmender Mond',
  'letztes Viertel',
  'abnehmende Sichel',
]

function phaseNameForAngle(angleDeg: number): MoonPhaseName {
  const index = Math.round(angleDeg / 45) % 8
  return PHASE_NAMES[index]
}

export interface MoonData {
  /** Ekliptikale Längendifferenz Sonne-Mond in Grad, [0, 360). 0=Neumond, 180=Vollmond. */
  phaseAngleDeg: number
  phaseName: MoonPhaseName
  /** Beleuchteter Flächenanteil, 0..1. */
  illuminatedFraction: number
  /** true = zunehmend (zwischen Neu- und Vollmond). */
  waxing: boolean
  distanceAu: number
  distanceKm: number
  riseTransitSet: RiseTransitSet
  /** Fenster, in dem der Mond während der dargestellten Nacht über dem Horizont steht. */
  horizonWindow: VisibilityWindow | null
  /** Höhenkurve über den horizonWindow-Zeitraum, für einen kontinuierlichen Verlaufsbalken. */
  altitudeCurve: AltitudeSample[]
}

export function computeMoonData(location: GeoLocation, twilight: TwilightTimes, now: Date): MoonData {
  const observer: Observer = toObserver(location)
  const phaseAngleDeg = MoonPhase(now)
  const illum = Illumination(Body.Moon, now)
  const geoVec = GeoVector(Body.Moon, now, true)
  const distanceAu = geoVec.Length()

  const searchFrom = twilight.sunset ?? now
  const riseTransitSet = computeRiseTransitSet(Body.Moon, observer, searchFrom)
  const horizonWindow = computeVisibilityWindow(Body.Moon, observer, twilight.sunset, twilight.sunrise, 0)
  const altitudeCurve = horizonWindow
    ? computeAltitudeCurve(Body.Moon, observer, horizonWindow.start, horizonWindow.end)
    : []

  return {
    phaseAngleDeg,
    phaseName: phaseNameForAngle(phaseAngleDeg),
    illuminatedFraction: illum.phase_fraction,
    waxing: phaseAngleDeg < 180,
    distanceAu,
    distanceKm: distanceAu * AU_KM,
    riseTransitSet,
    horizonWindow,
    altitudeCurve,
  }
}
