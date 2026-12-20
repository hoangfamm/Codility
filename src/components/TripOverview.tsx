import { BedDouble, Plane, Users, Wallet } from 'lucide-react'
import { formatVnd } from '../data/trip'
import type { Trip } from '../types'

interface TripOverviewProps {
  trip: Trip
  paid: number
  total: number
}

const ROUTE = [
  { label: 'SGN', hint: 'Bay đi' },
  { label: 'Hà Nội', hint: '1–2/1' },
  { label: 'Emerald', hint: '3/1' },
  { label: 'SGN', hint: 'Bay về' },
]

export function TripOverview({ trip, paid, total }: TripOverviewProps) {
  return (
    <section className="trip-overview" aria-label="Tóm tắt chuyến đi">
      <div className="trip-overview-head">
        <div>
          <p className="panel-kicker">Hành trình</p>
          <h2>SGN → Hà Nội → Emerald → SGN</h2>
        </div>
        <span className="overview-badge">
          <Users size={13} />
          {trip.travelers} người
        </span>
      </div>

      <ol className="route-track">
        {ROUTE.map((stop, index) => (
          <li key={`${stop.label}-${index}`}>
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
            <strong>VJ1138 · VJ171</strong>
          </div>
        </article>
        <article>
          <BedDouble size={16} />
          <div>
            <p>Lưu trú</p>
            <strong>Aroma 1–2/1 · Emerald 3/1</strong>
          </div>
        </article>
        <article>
          <Wallet size={16} />
          <div>
            <p>Đã thanh toán</p>
            <strong>
              {formatVnd(paid)} / {formatVnd(total)}
            </strong>
          </div>
        </article>
      </div>
    </section>
  )
}
