import { Body } from 'astronomy-engine'

export type PlanetId =
  | 'mercury'
  | 'venus'
  | 'mars'
  | 'jupiter'
  | 'saturn'
  | 'uranus'
  | 'neptune'

export interface PlanetInfo {
  id: PlanetId
  name: string
  body: Body
  /** Mittlerer Äquatorradius in km (IAU-Referenzwerte) */
  radiusKm: number
  /** CSS-Variablenname (ohne var()) für die Grundfarbe */
  colorVar: string
  /** true = innerer Planet (Bahn innerhalb der Erdbahn), relevant für Elongationsdeutung */
  inferior: boolean
}

export const PLANETS: PlanetInfo[] = [
  { id: 'mercury', name: 'Merkur', body: Body.Mercury, radiusKm: 2439.7, colorVar: '--color-mercury', inferior: true },
  { id: 'venus', name: 'Venus', body: Body.Venus, radiusKm: 6051.8, colorVar: '--color-venus', inferior: true },
  { id: 'mars', name: 'Mars', body: Body.Mars, radiusKm: 3389.5, colorVar: '--color-mars', inferior: false },
  { id: 'jupiter', name: 'Jupiter', body: Body.Jupiter, radiusKm: 69911, colorVar: '--color-jupiter', inferior: false },
  { id: 'saturn', name: 'Saturn', body: Body.Saturn, radiusKm: 58232, colorVar: '--color-saturn', inferior: false },
  { id: 'uranus', name: 'Uranus', body: Body.Uranus, radiusKm: 25362, colorVar: '--color-uranus', inferior: false },
  { id: 'neptune', name: 'Neptun', body: Body.Neptune, radiusKm: 24622, colorVar: '--color-neptune', inferior: false },
]
