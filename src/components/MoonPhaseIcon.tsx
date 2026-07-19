interface MoonPhaseIconProps {
  size: number
  /** Beleuchteter Flächenanteil, 0..1 */
  illuminatedFraction: number
  waxing: boolean
  className?: string
}

/**
 * Zeichnet die beleuchtete Mondsichel/-gibbous-Form als SVG-Pfad: zwei
 * Halbkreisbögen (Außenlimb + Terminator-Ellipse), deren Sweep-Flags und
 * Ellipsen-Halbachse (rx) aus dem beleuchteten Flächenanteil abgeleitet
 * werden. Bei f=0/0.5/1 entartet der Terminator zu Vollkreis/Gerade/Vollkreis
 * - Standardtrick für Mondphasen-SVGs, ohne Sonnen-/Erdgeometrie neu zu lösen.
 */
export function MoonPhaseIcon({ size, illuminatedFraction, waxing, className }: MoonPhaseIconProps) {
  const r = size / 2
  const f = Math.min(1, Math.max(0, illuminatedFraction))
  const rx = r * Math.abs(1 - 2 * f)
  const outerSweep = waxing ? 1 : 0
  const terminatorSweep = f < 0.5 ? (waxing ? 0 : 1) : waxing ? 1 : 0

  const litPath = `M ${r},0 A ${r},${r} 0 0,${outerSweep} ${r},${size} A ${rx},${r} 0 0,${terminatorSweep} ${r},0 Z`

  return (
    <svg width={size} height={size} viewBox={`0 0 ${size} ${size}`} className={className} aria-hidden="true">
      <circle cx={r} cy={r} r={r} fill="color-mix(in srgb, var(--color-dusk-dim) 45%, var(--color-void))" />
      <path d={litPath} fill="var(--color-starlight)" />
      <circle cx={r} cy={r} r={r - 0.5} fill="none" stroke="var(--color-hairline)" />
    </svg>
  )
}
