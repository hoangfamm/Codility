import type { TripDay } from '../types'

interface DayPickerProps {
  days: TripDay[]
  selectedId: string
  onSelect: (id: string) => void
}

export function DayPicker({ days, selectedId, onSelect }: DayPickerProps) {
  return (
    <div className="day-picker" role="tablist" aria-label="Trip days">
      {days.map((day) => (
        <button
          key={day.id}
          type="button"
          role="tab"
          aria-selected={selectedId === day.id}
          className={`day-pill${selectedId === day.id ? ' is-active' : ''}`}
          onClick={() => onSelect(day.id)}
        >
          {day.label}
        </button>
      ))}
    </div>
  )
}
