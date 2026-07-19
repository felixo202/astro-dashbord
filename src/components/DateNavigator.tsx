import { formatDateLong, toDateInputValue } from '../lib/format'

interface DateNavigatorProps {
  date: Date
  isLive: boolean
  onShiftDays: (delta: number) => void
  onGoToNow: () => void
  onSetCalendarDate: (y: number, m: number, d: number) => void
}

export function DateNavigator({ date, isLive, onShiftDays, onGoToNow, onSetCalendarDate }: DateNavigatorProps) {
  const handleDateInput = (e: React.ChangeEvent<HTMLInputElement>) => {
    const [y, m, d] = e.target.value.split('-').map(Number)
    if (y && m && d) onSetCalendarDate(y, m - 1, d)
  }

  return (
    <div className="flex items-center gap-1.5">
      <button
        type="button"
        onClick={() => onShiftDays(-7)}
        className="tabular text-xs px-1.5 py-1 rounded text-dusk hover:text-cyan transition-colors"
        aria-label="Eine Woche zurück"
        title="Eine Woche zurück"
      >
        «
      </button>
      <button
        type="button"
        onClick={() => onShiftDays(-1)}
        className="tabular text-xs px-1.5 py-1 rounded text-dusk hover:text-cyan transition-colors"
        aria-label="Ein Tag zurück"
        title="Ein Tag zurück"
      >
        ‹
      </button>

      <label className="relative">
        <span className="sr-only">Beobachtungsdatum wählen</span>
        <input
          type="date"
          value={toDateInputValue(date)}
          onChange={handleDateInput}
          className="tabular bg-transparent border border-hairline rounded px-2 py-1 text-xs text-starlight focus:border-cyan outline-none [color-scheme:dark]"
        />
      </label>

      <button
        type="button"
        onClick={() => onShiftDays(1)}
        className="tabular text-xs px-1.5 py-1 rounded text-dusk hover:text-cyan transition-colors"
        aria-label="Ein Tag vor"
        title="Ein Tag vor"
      >
        ›
      </button>
      <button
        type="button"
        onClick={() => onShiftDays(7)}
        className="tabular text-xs px-1.5 py-1 rounded text-dusk hover:text-cyan transition-colors"
        aria-label="Eine Woche vor"
        title="Eine Woche vor"
      >
        »
      </button>

      {!isLive && (
        <button
          type="button"
          onClick={onGoToNow}
          className="text-xs px-2.5 py-1 rounded-full border border-cyan text-cyan hover:bg-cyan/10 transition-colors ml-1 whitespace-nowrap"
        >
          Jetzt
        </button>
      )}

      <span className="sr-only">{formatDateLong(date)}</span>
    </div>
  )
}
