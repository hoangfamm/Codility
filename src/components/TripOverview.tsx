import { BedDouble, Pencil, Plane, Users, Wallet } from 'lucide-react'
import { formatVnd } from '../data/trip'
import type { Trip } from '../types'

interface TripOverviewProps {
  trip: Trip
  paid: number
  actual: number
  estimate: number
  unpaid: number
  onEdit: () => void
}

export function TripOverview({
  trip,
  paid,
  actual,
  estimate,
  unpaid,
  onEdit,
}: TripOverviewProps) {
  const route = trip.route?.length ? trip.route : []
  const headline = route.map((s) => s.label).join(' → ') || trip.subtitle

  return (
    <section className="trip-overview" aria-label="Tóm tắt chuyến đi">
      <div className="trip-overview-head">
        <div>
          <p className="panel-kicker">Hành trình</p>
          <h2>{headline}</h2>
        </div>
        <div className="overview-head-actions">
          <span className="overview-badge">
            <Users size={13} />
            {trip.travelers} người
          </span>
          <button
            type="button"
            className="card-action"
            aria-label="Chỉnh hành trình"
            onClick={onEdit}
          >
            <Pencil size={15} />
          </button>
        </div>
      </div>

      <ol
        className="route-track"
        style={{ gridTemplateColumns: `repeat(${Math.max(route.length, 1)}, minmax(0, 1fr))` }}
      >
        {route.map((stop) => (
          <li key={stop.id}>
            <span className="route-dot" />
            <strong>{stop.label}</strong>
            <em>{stop.hint}</em>
          </li>
        ))}
      </ol>

      <div className="overview-facts">
        <article>
          <Plane size={16} />
          <div>
            <p>Bay</p>
            <strong>{trip.flightSummary || '—'}</strong>
          </div>
        </article>
        <article>
          <BedDouble size={16} />
          <div>
            <p>Lưu trú</p>
            <strong>{trip.staySummary || '—'}</strong>
          </div>
        </article>
        <article>
          <Wallet size={16} />
          <div>
            <p>Thực tế / dự tính</p>
            <strong>
              {formatVnd(actual)} / {formatVnd(estimate)}
            </strong>
            <em>
              Chưa trả {formatVnd(unpaid)} · đã trả {formatVnd(paid)}
            </em>
          </div>
        </article>
      </div>
    </section>
  )
}
