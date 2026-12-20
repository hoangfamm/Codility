import type { TripDay } from '../types'

interface DayPickerProps {
  days: TripDay[]
  selectedId: string
  onSelect: (id: string) => void
}

export function DayPicker({ days, selectedId, onSelect }: DayPickerProps) {
  return (
    <div className="day-picker" role="tablist" aria-label="Chọn ngày">
      {days.map((day, index) => {
        const active = selectedId === day.id
        return (
          <button
            key={day.id}
            type="button"
            role="tab"
            aria-selected={active}
            className={`day-card${active ? ' is-active' : ''}`}
            onClick={() => onSelect(day.id)}
          >
            <span className="day-card-index">Ngày {index + 1}</span>
            <strong>{day.label}</strong>
            <em>
              {day.weekday} · {day.activities.length} điểm
            </em>
          </button>
        )
      })}
    </div>
  )
}
