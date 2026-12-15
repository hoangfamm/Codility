import { Plane, BedDouble, UtensilsCrossed, Ticket } from 'lucide-react'
import { formatVnd } from '../data/trip'
import type { Trip } from '../types'

interface ExpensesProps {
  tripData: Trip
}

export function Expenses({ tripData }: ExpensesProps) {
  const flights = tripData.days.flatMap((d) =>
    d.activities.filter((a) => a.transportMode === 'flight'),
  )
  const hotels = tripData.days.flatMap((d) =>
    d.activities.filter((a) => a.type === 'hotel' && (a.cost ?? 0) > 0),
  )
  const transfers = tripData.days.flatMap((d) =>
    d.activities.filter(
      (a) =>
        a.type === 'transport' &&
        a.transportMode === 'car' &&
        (a.cost ?? 0) > 0 &&
        !a.flightNumber,
    ),
  )
  const others = tripData.days.flatMap((d) =>
    d.activities.filter(
      (a) =>
        a.type !== 'hotel' &&
        a.transportMode !== 'flight' &&
        !(
          a.type === 'transport' &&
          a.transportMode === 'car' &&
          (a.cost ?? 0) > 0
        ) &&
        (a.cost ?? 0) > 0,
    ),
  )

  const flightTotal = flights.reduce((s, a) => s + (a.cost ?? 0), 0)
  const hotelTotal = hotels.reduce((s, a) => s + (a.cost ?? 0), 0)
  const transferTotal = transfers.reduce((s, a) => s + (a.cost ?? 0), 0)
  const otherTotal = others.reduce((s, a) => s + (a.cost ?? 0), 0)

  const rows = [
    ...flights.map((f) => ({
      icon: Plane,
      label: f.flightNumber
        ? `${f.airline ?? 'Vé máy bay'} ${f.flightNumber}`
        : f.title,
      detail: [
        f.bookingCode ? `Mã ${f.bookingCode}` : null,
        f.passengers?.join(', '),
        'đã thanh toán',
      ]
        .filter(Boolean)
        .join(' · '),
      amount: f.cost ?? 0,
      tone: 'locked' as const,
    })),
    ...hotels.map((h) => ({
      icon: BedDouble,
      label: h.title,
      detail: `${h.address} · đã thanh toán`,
      amount: h.cost ?? 0,
      tone: 'locked' as const,
    })),
    {
      icon: Ticket,
      label: 'Xe đưa đón HAN ↔ Ninh Bình',
      detail: 'Ước tính theo lịch',
      amount: transferTotal,
      tone: 'estimate' as const,
    },
    {
      icon: UtensilsCrossed,
      label: 'Ăn uống · vé tham quan · khác',
      detail: 'Theo lịch trình',
      amount: otherTotal,
      tone: 'estimate' as const,
    },
  ]

  const total = flightTotal + hotelTotal + transferTotal + otherTotal
  const locked = flightTotal + hotelTotal

  return (
    <section className="panel expenses">
      <div className="expense-summary">
        <div>
          <p className="panel-kicker">Tổng dự kiến</p>
          <p className="expense-total">{formatVnd(total)}</p>
        </div>
        <div className="expense-locked">
          <p className="panel-kicker">Đã chốt</p>
          <p className="expense-locked-value">{formatVnd(locked)}</p>
        </div>
      </div>

      <ul className="expense-list">
        {rows
          .filter((r) => r.amount > 0 || r.tone === 'locked')
          .map((row) => {
            const Icon = row.icon
            return (
              <li key={row.label + row.amount} className="expense-row">
                <div className="expense-icon">
                  <Icon size={18} />
                </div>
                <div className="expense-info">
                  <p className="expense-label">{row.label}</p>
                  <p className="expense-detail">
                    {row.detail}
                    {row.tone === 'estimate' ? ' · ước tính' : ''}
                  </p>
                </div>
                <p className="expense-amount">{formatVnd(row.amount)}</p>
              </li>
            )
          })}
      </ul>
    </section>
  )
}
