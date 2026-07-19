import type { GeoLocation } from './astronomy'

export interface SeeingPoint {
  time: Date
  /** 7Timer-Rohindex 1 (bestes Seeing) bis 8 (schlechtestes Seeing) */
  seeingIndex: number
  seeingLabel: string
  seeingRangeArcsec: string
  /** 7Timer-Rohindex 1 (klarste Transparenz) bis 8 (schlechteste Transparenz) */
  transparencyIndex: number
  transparencyLabel: string
  transparencyRangeMag: string
}

interface SevenTimerDataPoint {
  timepoint: number
  seeing: number
  transparency: number
}

interface SevenTimerResponse {
  init: string
  dataseries: SevenTimerDataPoint[]
}

// Referenz: https://www.7timer.info/doc.php?lang=en#astro (ASTRO-Produkt)
const SEEING_TABLE: Record<number, { label: string; range: string }> = {
  1: { label: 'Exzellent', range: '< 0,5″' },
  2: { label: 'Sehr gut', range: '0,5–0,75″' },
  3: { label: 'Gut', range: '0,75–1″' },
  4: { label: 'Mäßig', range: '1–1,25″' },
  5: { label: 'Mäßig', range: '1,25–1,5″' },
  6: { label: 'Schlecht', range: '1,5–2″' },
  7: { label: 'Schlecht', range: '2–2,5″' },
  8: { label: 'Sehr schlecht', range: '> 2,5″' },
}

const TRANSPARENCY_TABLE: Record<number, { label: string; range: string }> = {
  1: { label: 'Exzellent', range: '< 0,3 mag' },
  2: { label: 'Sehr gut', range: '0,3–0,4 mag' },
  3: { label: 'Gut', range: '0,4–0,5 mag' },
  4: { label: 'Mäßig', range: '0,5–0,6 mag' },
  5: { label: 'Mäßig', range: '0,6–0,7 mag' },
  6: { label: 'Schlecht', range: '0,7–0,85 mag' },
  7: { label: 'Schlecht', range: '0,85–1 mag' },
  8: { label: 'Sehr schlecht', range: '> 1 mag' },
}

function parseInitTime(init: string): Date {
  const year = Number(init.slice(0, 4))
  const month = Number(init.slice(4, 6))
  const day = Number(init.slice(6, 8))
  const hour = Number(init.slice(8, 10))
  return new Date(Date.UTC(year, month - 1, day, hour))
}

/**
 * Seeing/Transparenz von 7Timer! ASTRO (kostenlos, kein Key). Hinweis: der
 * Dienst sendet keine CORS-Header, ein Browser-Fetch von einer anderen
 * Origin kann daher fehlschlagen - siehe Fehlerbehandlung im aufrufenden Hook.
 */
export async function fetch7TimerAstro(location: GeoLocation): Promise<SeeingPoint[]> {
  const params = new URLSearchParams({
    lon: String(location.longitude),
    lat: String(location.latitude),
    ac: '0',
    unit: 'metric',
    output: 'json',
  })
  const res = await fetch(`https://www.7timer.info/bin/astro.php?${params.toString()}`)
  if (!res.ok) throw new Error(`7Timer antwortete mit Status ${res.status}`)
  const data: SevenTimerResponse = await res.json()
  const initTime = parseInitTime(data.init)

  return data.dataseries.map((d) => {
    const seeing = SEEING_TABLE[d.seeing] ?? { label: 'Unbekannt', range: '—' }
    const transparency = TRANSPARENCY_TABLE[d.transparency] ?? { label: 'Unbekannt', range: '—' }
    return {
      time: new Date(initTime.getTime() + d.timepoint * 3_600_000),
      seeingIndex: d.seeing,
      seeingLabel: seeing.label,
      seeingRangeArcsec: seeing.range,
      transparencyIndex: d.transparency,
      transparencyLabel: transparency.label,
      transparencyRangeMag: transparency.range,
    }
  })
}
