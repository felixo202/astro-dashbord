/**
 * Deutsche Namen der ekliptiknahen Sternbilder, durch die Sonne, Mond und
 * Planeten laufen können. astronomy-engine liefert englische/lateinische
 * Namen über Constellation(); unbekannte Namen werden unübersetzt durchgereicht.
 */
export const CONSTELLATION_NAMES_DE: Record<string, string> = {
  Pisces: 'Fische',
  Aries: 'Widder',
  Taurus: 'Stier',
  Gemini: 'Zwillinge',
  Cancer: 'Krebs',
  Leo: 'Löwe',
  Virgo: 'Jungfrau',
  Libra: 'Waage',
  Scorpius: 'Skorpion',
  Ophiuchus: 'Schlangenträger',
  Sagittarius: 'Schütze',
  Capricornus: 'Steinbock',
  Aquarius: 'Wassermann',
  Cetus: 'Walfisch',
  Orion: 'Orion',
  Sextans: 'Sextant',
  Corvus: 'Rabe',
  Crater: 'Becher',
}

export function constellationNameDe(englishName: string): string {
  return CONSTELLATION_NAMES_DE[englishName] ?? englishName
}
