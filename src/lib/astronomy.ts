import {
  Body,
  Observer,
  Equator,
  EquatorFromVector,
  Horizon,
  GeoVector,
  Illumination,
  Elongation,
  SearchRiseSet,
  SearchAltitude,
  SearchHourAngle,
  Constellation,
} from 'astronomy-engine'
import { PLANETS, type PlanetInfo } from './planets'
import { constellationNameDe } from './constellations'

export const AU_KM = 149_597_870.7

export interface GeoLocation {
  latitude: number
  longitude: number
  /** Höhe über dem Meeresspiegel in Metern, Standard 0 */
  elevation?: number
  label?: string
}

export function toObserver(loc: GeoLocation): Observer {
  return new Observer(loc.latitude, loc.longitude, loc.elevation ?? 0)
}

export interface PlanetSnapshot {
  planet: PlanetInfo
  distanceAu: number
  distanceKm: number
  angularDiameterArcsec: number
  magnitude: number
  elongationDeg: number
  /** 'morning' = Morgenhimmel (Osten vor Sonnenaufgang), 'evening' = Abendhimmel */
  elongationVisibility: string
  constellation: string
  constellationSymbol: string
  nearSun: boolean
}

/** Berechnet die aktuellen, momentanen Kenngrößen eines Planeten (Distanz, Helligkeit etc.). */
export function computePlanetSnapshot(planet: PlanetInfo, date: Date): PlanetSnapshot {
  const geoVec = GeoVector(planet.body, date, true)
  const distanceAu = geoVec.Length()
  const illum = Illumination(planet.body, date)
  const elong = Elongation(planet.body, date)

  const diameterRad = 2 * Math.atan(planet.radiusKm / (distanceAu * AU_KM))
  const angularDiameterArcsec = diameterRad * (180 / Math.PI) * 3600

  // Geozentrische J2000-Äquatorialkoordinaten aus dem bereits berechneten
  // Vektor - vermeidet einen künstlichen Beobachterstandort für die reine
  // Sternbildbestimmung, deren Parallaxen-Effekt ohnehin vernachlässigbar wäre.
  const eqJ2000 = EquatorFromVector(geoVec)
  const constInfo = Constellation(eqJ2000.ra, eqJ2000.dec)

  return {
    planet,
    distanceAu,
    distanceKm: distanceAu * AU_KM,
    angularDiameterArcsec,
    magnitude: illum.mag,
    elongationDeg: elong.elongation,
    elongationVisibility: elong.visibility,
    constellation: constellationNameDe(constInfo.name),
    constellationSymbol: constInfo.symbol,
    // Heuristik: unterhalb ~8° Elongation verschwindet ein Planet praktisch
    // im Streulicht der Sonne, unabhängig von seiner geometrischen Horizonthöhe.
    nearSun: elong.elongation < 8,
  }
}

export function computeAllSnapshots(date: Date): PlanetSnapshot[] {
  return PLANETS.map((p) => computePlanetSnapshot(p, date))
}

/** Geozentrische Distanz der Sonne in AU (schwankt ca. 0,983–1,017 AU durch die Erdbahn-Exzentrizität). */
export function computeSunDistanceAu(date: Date): number {
  return GeoVector(Body.Sun, date, true).Length()
}

export interface TwilightTimes {
  sunset: Date | null
  sunrise: Date | null
  civilDusk: Date | null
  civilDawn: Date | null
  nauticalDusk: Date | null
  nauticalDawn: Date | null
  astronomicalDusk: Date | null
  astronomicalDawn: Date | null
}

/**
 * Ermittelt die "kommende Nacht": falls jetzt schon Nacht ist (zwischen dem
 * letzten Sonnenuntergang und dem nächsten Sonnenaufgang), wird diese laufende
 * Nacht verwendet; tagsüber wird die nächste Nacht gesucht.
 */
function findNightBounds(observer: Observer, now: Date): { sunset: Date; sunrise: Date } | null {
  const prevSunset = SearchRiseSet(Body.Sun, observer, -1, now, -2)
  if (prevSunset) {
    const sunriseAfter = SearchRiseSet(Body.Sun, observer, +1, prevSunset, 2)
    if (sunriseAfter && sunriseAfter.date.getTime() > now.getTime()) {
      return { sunset: prevSunset.date, sunrise: sunriseAfter.date }
    }
  }
  const nextSunset = SearchRiseSet(Body.Sun, observer, -1, now, 2)
  if (!nextSunset) return null
  const nextSunrise = SearchRiseSet(Body.Sun, observer, +1, nextSunset, 2)
  if (!nextSunrise) return null
  return { sunset: nextSunset.date, sunrise: nextSunrise.date }
}

export function computeTwilight(observer: Observer, now: Date): TwilightTimes {
  const bounds = findNightBounds(observer, now)
  if (!bounds) {
    return {
      sunset: null,
      sunrise: null,
      civilDusk: null,
      civilDawn: null,
      nauticalDusk: null,
      nauticalDawn: null,
      astronomicalDusk: null,
      astronomicalDawn: null,
    }
  }
  const { sunset, sunrise } = bounds

  const civilDusk = SearchAltitude(Body.Sun, observer, -1, sunset, 1, -6)
  const nauticalDusk = SearchAltitude(Body.Sun, observer, -1, sunset, 1, -12)
  const astronomicalDusk = SearchAltitude(Body.Sun, observer, -1, sunset, 1, -18)

  const astronomicalDawn = SearchAltitude(
    Body.Sun,
    observer,
    +1,
    astronomicalDusk ?? nauticalDusk ?? civilDusk ?? sunset,
    1,
    -18,
  )
  const nauticalDawn = SearchAltitude(
    Body.Sun,
    observer,
    +1,
    astronomicalDawn ?? astronomicalDusk ?? nauticalDusk ?? sunset,
    1,
    -12,
  )
  const civilDawn = SearchAltitude(Body.Sun, observer, +1, nauticalDawn ?? nauticalDusk ?? sunset, 1, -6)

  return {
    sunset,
    sunrise,
    civilDusk: civilDusk?.date ?? null,
    civilDawn: civilDawn?.date ?? null,
    nauticalDusk: nauticalDusk?.date ?? null,
    nauticalDawn: nauticalDawn?.date ?? null,
    astronomicalDusk: astronomicalDusk?.date ?? null,
    astronomicalDawn: astronomicalDawn?.date ?? null,
  }
}

export interface RiseTransitSet {
  rise: Date | null
  transit: Date | null
  transitAltitudeDeg: number | null
  set: Date | null
}

/** Auf- und Untergang sowie Kulmination eines Körpers im Fenster [from, from+windowDays]. */
export function computeRiseTransitSet(
  body: Body,
  observer: Observer,
  from: Date,
  windowDays = 1.2,
): RiseTransitSet {
  const rise = SearchRiseSet(body, observer, +1, from, windowDays)
  const set = SearchRiseSet(body, observer, -1, from, windowDays)
  const hourAngleEvent = SearchHourAngle(body, observer, 0, from)
  const transitInWindow =
    hourAngleEvent.time.date.getTime() - from.getTime() <= windowDays * 86_400_000
      ? hourAngleEvent
      : null

  return {
    rise: rise?.date ?? null,
    set: set?.date ?? null,
    transit: transitInWindow?.time.date ?? null,
    transitAltitudeDeg: transitInWindow?.hor.altitude ?? null,
  }
}

export interface VisibilityWindow {
  start: Date
  end: Date
  /** maximale während des Fensters erreichte Höhe in Grad */
  maxAltitudeDeg: number
}

/**
 * Tastet den Zeitraum [boundStart, boundEnd] in 5-Minuten-Schritten ab und
 * liefert das längste zusammenhängende Fenster, in dem der Planet mindestens
 * `minAltitudeDeg` über dem Horizont steht. Abtastung statt reiner
 * Search*-Grenzwertsuche, damit auch zirkumpolare/mehrfach querende Fälle
 * robust erfasst werden - alle Werte stammen aus Horizon()/astronomy-engine.
 */
export function computeVisibilityWindow(
  body: Body,
  observer: Observer,
  boundStart: Date | null,
  boundEnd: Date | null,
  minAltitudeDeg: number,
  stepMinutes = 5,
): VisibilityWindow | null {
  if (!boundStart || !boundEnd) return null
  const start = boundStart.getTime()
  const end = boundEnd.getTime()
  if (end <= start) return null
  const stepMs = stepMinutes * 60_000

  let bestStart: number | null = null
  let bestEnd: number | null = null
  let bestMaxAlt = -90
  let curStart: number | null = null
  let curMaxAlt = -90

  const commit = (curEnd: number) => {
    if (curStart === null) return
    if (bestStart === null || curEnd - curStart > bestEnd! - bestStart) {
      bestStart = curStart
      bestEnd = curEnd
      bestMaxAlt = curMaxAlt
    }
  }

  for (let t = start; t <= end; t += stepMs) {
    const d = new Date(t)
    const eq = Equator(body, d, observer, true, true)
    const hor = Horizon(d, observer, eq.ra, eq.dec, 'normal')
    const above = hor.altitude >= minAltitudeDeg
    if (above) {
      if (curStart === null) {
        curStart = t
        curMaxAlt = hor.altitude
      } else {
        curMaxAlt = Math.max(curMaxAlt, hor.altitude)
      }
    } else if (curStart !== null) {
      commit(t)
      curStart = null
    }
  }
  if (curStart !== null) commit(end)

  if (bestStart === null || bestEnd === null) return null
  return { start: new Date(bestStart), end: new Date(bestEnd), maxAltitudeDeg: bestMaxAlt }
}

export interface AltitudeSample {
  time: Date
  altitudeDeg: number
}

/**
 * Tastet die Horizonthöhe eines Körpers zwischen `start` und `end` ab.
 * Grundlage für eine kontinuierliche Beobachtbarkeits-Darstellung: die
 * Sichtbarkeit ist real kein Sprung bei 20°, sondern eine stetige Funktion
 * der Höhe (Extinktion steigt kontinuierlich mit sinkender Höhe).
 */
export function computeAltitudeCurve(
  body: Body,
  observer: Observer,
  start: Date,
  end: Date,
  stepMinutes = 6,
): AltitudeSample[] {
  const startMs = start.getTime()
  const endMs = end.getTime()
  if (endMs <= startMs) return []
  const stepMs = stepMinutes * 60_000
  const samples: AltitudeSample[] = []
  for (let t = startMs; t <= endMs; t += stepMs) {
    const d = new Date(t)
    const eq = Equator(body, d, observer, true, true)
    const hor = Horizon(d, observer, eq.ra, eq.dec, 'normal')
    samples.push({ time: d, altitudeDeg: hor.altitude })
  }
  return samples
}

export interface PlanetNightData {
  snapshot: PlanetSnapshot
  riseTransitSet: RiseTransitSet
  /**
   * Fenster, in dem der Planet über dem Horizont steht (Höhe ≥ 0°), begrenzt
   * auf die dargestellte Nacht (Sonnenuntergang–Sonnenaufgang). Wie gut er
   * darin tatsächlich zu beobachten ist, zeigt die kontinuierliche
   * `altitudeCurve` (Beobachtbarkeit ist fließend, kein Sprung bei fester Gradzahl).
   */
  horizonWindow: VisibilityWindow | null
  /** Höhenkurve über den horizonWindow-Zeitraum, für einen kontinuierlichen Verlaufsbalken. */
  altitudeCurve: AltitudeSample[]
}

export interface NightData {
  observer: Observer
  now: Date
  twilight: TwilightTimes
  planets: PlanetNightData[]
}

export type TwilightPhase = 'day' | 'civil' | 'nautical' | 'astronomical' | 'night'

export const TWILIGHT_PHASE_LABEL: Record<TwilightPhase, string> = {
  day: 'Taglicht',
  civil: 'Bürgerliche Dämmerung',
  nautical: 'Nautische Dämmerung',
  astronomical: 'Astronomische Dämmerung',
  night: 'Astronomische Nacht',
}

/**
 * Bestimmt die aktuell herrschende Dämmerungsphase anhand der Sonnenhöhe.
 * Läuft die Boundary-Liste in zeitlicher Reihenfolge ab (Sonnenuntergang →
 * bürgerliche → nautische → astronomische Dämmerung → Nacht → symmetrisch
 * zurück) und gibt die Phase vor der ersten noch nicht erreichten Grenze zurück.
 */
export function classifyTwilightPhase(now: Date, twilight: TwilightTimes): TwilightPhase {
  const boundaries: Array<[Date | null, TwilightPhase]> = [
    [twilight.sunset, 'day'],
    [twilight.civilDusk, 'civil'],
    [twilight.nauticalDusk, 'nautical'],
    [twilight.astronomicalDusk, 'astronomical'],
    [twilight.astronomicalDawn, 'night'],
    [twilight.nauticalDawn, 'astronomical'],
    [twilight.civilDawn, 'nautical'],
    [twilight.sunrise, 'civil'],
  ]
  for (const [t, phase] of boundaries) {
    if (t && now.getTime() < t.getTime()) return phase
  }
  return 'day'
}

export function computeNightData(location: GeoLocation, now: Date = new Date()): NightData {
  const observer = toObserver(location)
  const twilight = computeTwilight(observer, now)

  const planets: PlanetNightData[] = PLANETS.map((p) => {
    const snapshot = computePlanetSnapshot(p, now)
    const searchFrom = twilight.sunset ?? now
    const riseTransitSet = computeRiseTransitSet(p.body, observer, searchFrom)
    const horizonWindow = computeVisibilityWindow(p.body, observer, twilight.sunset, twilight.sunrise, 0)
    const altitudeCurve = horizonWindow
      ? computeAltitudeCurve(p.body, observer, horizonWindow.start, horizonWindow.end)
      : []
    return { snapshot, riseTransitSet, horizonWindow, altitudeCurve }
  })

  return { observer, now, twilight, planets }
}
