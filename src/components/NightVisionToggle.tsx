interface NightVisionToggleProps {
  active: boolean
  onToggle: () => void
}

export function NightVisionToggle({ active, onToggle }: NightVisionToggleProps) {
  return (
    <button
      type="button"
      onClick={onToggle}
      aria-pressed={active}
      className={`flex items-center gap-2 text-xs px-3 py-1.5 rounded-full border transition-colors shrink-0 ${
        active
          ? 'border-amber text-amber'
          : 'border-hairline text-dusk hover:text-starlight hover:border-dusk-dim'
      }`}
      title="Nachtsicht-Modus umschalten (dämpft Bildschirmlicht in Rot, erhält die Dunkeladaption der Augen)"
    >
      <span
        className="w-2 h-2 rounded-full transition-colors"
        style={{ background: active ? 'var(--color-amber)' : 'var(--color-dusk-dim)' }}
        aria-hidden="true"
      />
      Nachtsicht
    </button>
  )
}
