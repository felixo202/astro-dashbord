const numberDe = (options: Intl.NumberFormatOptions) => new Intl.NumberFormat('de-DE', options)

const auFormat = numberDe({ minimumFractionDigits: 3, maximumFractionDigits: 3 })
const kmFormat = numberDe({ maximumFractionDigits: 0 })
const arcsecFormat = numberDe({ minimumFractionDigits: 2, maximumFractionDigits: 2 })
const magFormat = numberDe({ minimumFractionDigits: 2, maximumFractionDigits: 2, signDisplay: 'always' })
const degFormat = numberDe({ minimumFractionDigits: 1, maximumFractionDigits: 1 })

export function formatAu(au: number): string {
  return auFormat.format(au)
}

export function formatKm(km: number): string {
  return kmFormat.format(km)
}

export function formatArcsec(arcsec: number): string {
  return arcsecFormat.format(arcsec)
}

export function formatMagnitude(mag: number): string {
  return magFormat.format(mag)
}

export function formatDeg(deg: number): string {
  return degFormat.format(deg)
}

export function formatTime(date: Date | null): string {
  if (!date) return '—'
  return date.toLocaleTimeString('de-DE', { hour: '2-digit', minute: '2-digit' })
}

export function formatDateTime(date: Date | null): string {
  if (!date) return '—'
  return date.toLocaleString('de-DE', {
    weekday: 'short',
    hour: '2-digit',
    minute: '2-digit',
  })
}

export function formatDateLong(date: Date): string {
  return date.toLocaleDateString('de-DE', { weekday: 'long', day: '2-digit', month: 'long', year: 'numeric' })
}

export function formatDateShort(date: Date): string {
  return date.toLocaleDateString('de-DE', { day: '2-digit', month: '2-digit', year: 'numeric' })
}

/** Datum im Format YYYY-MM-DD (lokale Zeitzone), passend für <input type="date">. */
export function toDateInputValue(date: Date): string {
  const y = date.getFullYear()
  const m = String(date.getMonth() + 1).padStart(2, '0')
  const d = String(date.getDate()).padStart(2, '0')
  return `${y}-${m}-${d}`
}
