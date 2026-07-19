import type { GeoLocation } from './astronomy'

export interface HourlyWeather {
  time: Date
  cloudCoverTotal: number
  cloudCoverLow: number
  cloudCoverMid: number
  cloudCoverHigh: number
  temperatureC: number
  dewPointC: number
  humidityPct: number
  windSpeedKmh: number
}

interface OpenMeteoHourlyResponse {
  hourly: {
    time: string[]
    cloud_cover: number[]
    cloud_cover_low: number[]
    cloud_cover_mid: number[]
    cloud_cover_high: number[]
    temperature_2m: number[]
    dew_point_2m: number[]
    relative_humidity_2m: number[]
    wind_speed_10m: number[]
  }
}

/** Open-Meteo-Limits für das Forecast-Endpoint (past_days/forecast_days). */
export const WEATHER_MAX_PAST_DAYS = 92
export const WEATHER_MAX_FUTURE_DAYS = 15

/** Prüft, ob für den gegebenen Zeitpunkt überhaupt Wetterdaten abrufbar sind. */
export function isWithinWeatherRange(referenceDate: Date): boolean {
  const diffDays = (referenceDate.getTime() - Date.now()) / 86_400_000
  return diffDays >= -WEATHER_MAX_PAST_DAYS && diffDays <= WEATHER_MAX_FUTURE_DAYS
}

/**
 * Stündliche Wettervorhersage/-rückschau über die kostenlose Open-Meteo API
 * (kein API-Key nötig). `referenceDate` bestimmt, wie weit in Vergangenheit
 * (past_days) oder Zukunft (forecast_days) abgefragt wird, damit auch beim
 * Durchblättern anderer Nächte passende Daten kommen.
 */
export async function fetchHourlyWeather(location: GeoLocation, referenceDate: Date): Promise<HourlyWeather[]> {
  const diffDays = (referenceDate.getTime() - Date.now()) / 86_400_000
  const pastDays = diffDays < 0 ? Math.min(WEATHER_MAX_PAST_DAYS, Math.ceil(-diffDays) + 1) : 0
  const forecastDays = Math.min(WEATHER_MAX_FUTURE_DAYS, Math.max(2, Math.ceil(diffDays) + 2))

  const params = new URLSearchParams({
    latitude: String(location.latitude),
    longitude: String(location.longitude),
    hourly:
      'cloud_cover,cloud_cover_low,cloud_cover_mid,cloud_cover_high,temperature_2m,dew_point_2m,relative_humidity_2m,wind_speed_10m',
    timezone: 'UTC',
    forecast_days: String(forecastDays),
  })
  if (pastDays > 0) params.set('past_days', String(pastDays))

  const res = await fetch(`https://api.open-meteo.com/v1/forecast?${params.toString()}`)
  if (!res.ok) throw new Error(`Open-Meteo antwortete mit Status ${res.status}`)
  const data: OpenMeteoHourlyResponse = await res.json()

  return data.hourly.time.map((t, i) => ({
    time: new Date(`${t}:00Z`),
    cloudCoverTotal: data.hourly.cloud_cover[i],
    cloudCoverLow: data.hourly.cloud_cover_low[i],
    cloudCoverMid: data.hourly.cloud_cover_mid[i],
    cloudCoverHigh: data.hourly.cloud_cover_high[i],
    temperatureC: data.hourly.temperature_2m[i],
    dewPointC: data.hourly.dew_point_2m[i],
    humidityPct: data.hourly.relative_humidity_2m[i],
    windSpeedKmh: data.hourly.wind_speed_10m[i],
  }))
}
