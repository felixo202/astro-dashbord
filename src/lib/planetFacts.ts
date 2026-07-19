import type { PlanetId } from './planets'

export interface PlanetFacts {
  /** Siderische Umlaufzeit um die Sonne, in Jahren */
  orbitalPeriodYears: number
  /** Rotationsdauer um die eigene Achse, in Erdtagen (negativ = retrograd) */
  rotationDays: number
  /** Anzahl bekannter Monde (Stand grob, ändert sich bei Neuentdeckungen) */
  moonCount: number
  description: string
}

export const PLANET_FACTS: Record<PlanetId, PlanetFacts> = {
  mercury: {
    orbitalPeriodYears: 0.241,
    rotationDays: 58.6,
    moonCount: 0,
    description:
      'Der sonnennächste und kleinste Planet. Ohne nennenswerte Atmosphäre schwanken die ' +
      'Temperaturen zwischen Tag- und Nachtseite um mehrere hundert Grad. Wegen der Sonnennähe ' +
      'nur kurz nach Sonnenuntergang oder vor Sonnenaufgang tief am Horizont zu sehen.',
  },
  venus: {
    orbitalPeriodYears: 0.615,
    rotationDays: -243,
    moonCount: 0,
    description:
      'Ähnlich groß wie die Erde, aber durch einen extremen Treibhauseffekt mit ~465 °C ' +
      'Oberflächentemperatur der heißeste Planet. Als "Morgen-" oder "Abendstern" oft das ' +
      'hellste Objekt am Nachthimmel nach Sonne und Mond.',
  },
  mars: {
    orbitalPeriodYears: 1.881,
    rotationDays: 1.026,
    moonCount: 2,
    description:
      'Der "Rote Planet", benannt nach seiner eisenoxidreichen Oberfläche. Rotationsdauer und ' +
      'Achsneigung sind der Erde erstaunlich ähnlich, wodurch er Jahreszeiten hat. Zwei kleine ' +
      'Monde: Phobos und Deimos.',
  },
  jupiter: {
    orbitalPeriodYears: 11.86,
    rotationDays: 0.414,
    moonCount: 95,
    description:
      'Der größte Planet des Sonnensystems, ein Gasriese mit markanten Wolkenbändern und dem ' +
      'Großen Roten Fleck – einem Sturm, größer als die Erde. Schon im kleinen Fernglas sind die ' +
      'vier großen Monde (Io, Europa, Ganymed, Kallisto) als Lichtpunkte erkennbar.',
  },
  saturn: {
    orbitalPeriodYears: 29.46,
    rotationDays: 0.444,
    moonCount: 146,
    description:
      'Bekannt für sein ausgedehntes Ringsystem aus Eis- und Gesteinsbrocken. Der am wenigsten ' +
      'dichte Planet – er würde in einem ausreichend großen Wasserbecken schwimmen. Die Ringe ' +
      'sind bereits in kleinen Teleskopen sichtbar.',
  },
  uranus: {
    orbitalPeriodYears: 84.01,
    rotationDays: -0.718,
    moonCount: 28,
    description:
      'Ein Eisriese, dessen Rotationsachse mit ~98° fast in der Bahnebene liegt – er "rollt" ' +
      'quasi um die Sonne. Mit bloßem Auge nur unter sehr dunklem Himmel gerade eben als ' +
      'schwacher Punkt erkennbar.',
  },
  neptune: {
    orbitalPeriodYears: 164.8,
    rotationDays: 0.671,
    moonCount: 16,
    description:
      'Der äußerste und am weitesten von der Sonne entfernte Planet, ein tiefblauer Eisriese mit ' +
      'den stärksten Winden im Sonnensystem (bis über 2000 km/h). Für bloßes Auge zu lichtschwach ' +
      '– erst im Fernglas/Teleskop als winziges Scheibchen zu erkennen.',
  },
}
