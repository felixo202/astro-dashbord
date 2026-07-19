export interface GeocodingResult {
  name: string
  country?: string
  admin1?: string
  latitude: number
  longitude: number
  elevation?: number
}

interface OpenMeteoGeocodingApiResult {
  name: string
  country?: string
  admin1?: string
  latitude: number
  longitude: number
  elevation?: number
}

/** Ortssuche über die kostenlose Open-Meteo Geocoding-API (kein API-Key nötig). */
export async function searchPlaces(query: string): Promise<GeocodingResult[]> {
  const trimmed = query.trim()
  if (trimmed.length < 2) return []
  const url = `https://geocoding-api.open-meteo.com/v1/search?name=${encodeURIComponent(trimmed)}&count=6&language=de&format=json`
  const res = await fetch(url)
  if (!res.ok) throw new Error('Ortssuche fehlgeschlagen')
  const data: { results?: OpenMeteoGeocodingApiResult[] } = await res.json()
  return (data.results ?? []).map((r) => ({
    name: r.name,
    country: r.country,
    admin1: r.admin1,
    latitude: r.latitude,
    longitude: r.longitude,
    elevation: r.elevation,
  }))
}
