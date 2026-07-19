import { useId } from 'react'
import type { PlanetId } from '../lib/planets'

interface PlanetGlyphProps {
  id: PlanetId | 'sun'
  colorVar: string
  size: number
  className?: string
}

/**
 * Handgezeichnete SVG-Darstellung eines Planeten mit angedeuteten
 * charakteristischen Merkmalen (Ringe, Bänder, Oberflächenfarbe).
 * Alle Verläufe basieren auf der Themenfarbe des Planeten via color-mix(),
 * damit Nachtsicht-Filter (Grayscale/Hue-Rotate) konsistent greifen.
 */
export function PlanetGlyph({ id, colorVar, size, className }: PlanetGlyphProps) {
  const uid = useId()
  const gradId = `g-${uid}`
  const base = `var(${colorVar})`
  const light = `color-mix(in srgb, ${base} 72%, white)`
  const mid = base
  const dark = `color-mix(in srgb, ${base} 55%, black)`
  const r = size / 2

  if (id === 'sun') {
    const glowId = `glow-${uid}`
    return (
      <svg width={size * 1.9} height={size * 1.9} viewBox={`0 0 ${size * 1.9} ${size * 1.9}`} className={className} aria-hidden="true">
        <defs>
          <radialGradient id={gradId} cx="38%" cy="35%" r="65%">
            <stop offset="0%" stopColor="color-mix(in srgb, var(--color-sun) 85%, white)" />
            <stop offset="55%" stopColor="var(--color-sun)" />
            <stop offset="100%" stopColor="color-mix(in srgb, var(--color-sun) 60%, #a3651f)" />
          </radialGradient>
          <radialGradient id={glowId} cx="50%" cy="50%" r="50%">
            <stop offset="0%" stopColor="var(--color-sun)" stopOpacity="0.35" />
            <stop offset="100%" stopColor="var(--color-sun)" stopOpacity="0" />
          </radialGradient>
        </defs>
        <circle cx={size * 0.95} cy={size * 0.95} r={size * 0.95} fill={`url(#${glowId})`} />
        <circle cx={size * 0.95} cy={size * 0.95} r={r * 0.72} fill={`url(#${gradId})`} />
      </svg>
    )
  }

  const clipId = `clip-${uid}`

  return (
    <svg width={size} height={size} viewBox={`0 0 ${size} ${size}`} className={className} aria-hidden="true" overflow="visible">
      <defs>
        <radialGradient id={gradId} cx="36%" cy="32%" r="70%">
          <stop offset="0%" stopColor={light} />
          <stop offset="60%" stopColor={mid} />
          <stop offset="100%" stopColor={dark} />
        </radialGradient>
        <clipPath id={clipId}>
          <circle cx={r} cy={r} r={r} />
        </clipPath>
      </defs>

      {id === 'saturn' && (
        <ellipse
          cx={r}
          cy={r}
          rx={r * 2.05}
          ry={r * 0.62}
          fill="none"
          stroke="var(--color-saturn-ring)"
          strokeOpacity="0.55"
          strokeWidth={r * 0.16}
        />
      )}

      <circle cx={r} cy={r} r={r} fill={`url(#${gradId})`} />

      {id === 'jupiter' && (
        <g clipPath={`url(#${clipId})`} opacity="0.55">
          <rect x="0" y={r * 0.35} width={size} height={r * 0.22} fill={dark} />
          <rect x="0" y={r * 0.78} width={size} height={r * 0.3} fill={dark} />
          <rect x="0" y={r * 1.3} width={size} height={r * 0.18} fill={dark} />
          <ellipse cx={r * 1.25} cy={r * 1.15} rx={r * 0.28} ry={r * 0.14} fill="color-mix(in srgb, var(--color-mars) 70%, var(--color-jupiter))" opacity="0.8" />
        </g>
      )}

      {id === 'mars' && (
        <g clipPath={`url(#${clipId})`} opacity="0.45">
          <ellipse cx={r * 0.7} cy={r * 1.1} rx={r * 0.4} ry={r * 0.24} fill={dark} />
          <ellipse cx={r * 1.35} cy={r * 0.65} rx={r * 0.28} ry={r * 0.18} fill={dark} />
        </g>
      )}

      {id === 'mercury' && (
        <g clipPath={`url(#${clipId})`} opacity="0.4">
          <circle cx={r * 0.6} cy={r * 1.25} r={r * 0.16} fill={dark} />
          <circle cx={r * 1.4} cy={r * 0.7} r={r * 0.1} fill={dark} />
          <circle cx={r * 1.15} cy={r * 1.4} r={r * 0.08} fill={dark} />
        </g>
      )}

      {id === 'saturn' && (
        <path
          d={`M ${r - r * 2.05} ${r} A ${r * 2.05} ${r * 0.62} 0 0 0 ${r + r * 2.05} ${r}`}
          fill="none"
          stroke="var(--color-saturn-ring)"
          strokeWidth={r * 0.16}
        />
      )}
    </svg>
  )
}
