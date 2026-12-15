import { Plane, BedDouble, UtensilsCrossed, Ticket } from 'lucide-react'
import { formatVnd, knownExpenses, trip } from '../data/trip'

export function Expenses() {
  const foodAndTickets = trip.days.reduce((sum, day) => {
    return (
      sum +
      day.activities.reduce((s, a) => {
        if (a.type === 'hotel' || a.id === 'd1-2') return s
        return s + (a.cost ?? 0)
      }, 0)
    )
  }, 0)

  const transfer = trip.days.reduce((sum, day) => {
    return (
      sum +
      day.activities.reduce((s, a) => {
        if (
          a.type === 'transport' &&
          a.transportMode === 'car' &&
          (a.id === 'd1-3' || a.id === 'd4-4')
        ) {
          return s + (a.cost ?? 0)
        }
        return s
      }, 0)
    )
  }, 0)

  const rows = [
    {
      icon: Plane,
      label: 'Vé máy bay (cả đoàn)',
      detail: 'Đã mua · khứ hồi',
      amount: knownExpenses.flights,
      tone: 'locked' as const,
    },
    {
      icon: BedDouble,
      label: 'Saigon Aroma Hotel',
      detail: '1–3/1 · 2 đêm',
      amount: knownExpenses.aromaHotel,
      tone: 'locked' as const,
    },
    {
      icon: BedDouble,
      label: 'Emerald Resort Ninh Bình',
      detail: '3–4/1 · 1 đêm',
      amount: knownExpenses.emeraldHotel,
      tone: 'locked' as const,
    },
    {
      icon: Ticket,
      label: 'Xe đưa đón HAN ↔ Ninh Bình',
      detail: 'Ước tính 2 chiều',
      amount: transfer,
      tone: 'estimate' as const,
    },
    {
      icon: UtensilsCrossed,
      label: 'Ăn uống · vé tham quan · khác',
      detail: 'Theo lịch trình mẫu',
      amount: foodAndTickets - transfer,
      tone: 'estimate' as const,
    },
  ]

  const total = rows.reduce((s, r) => s + r.amount, 0)
  const locked =
    knownExpenses.flights +
    knownExpenses.aromaHotel +
    knownExpenses.emeraldHotel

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
        {rows.map((row) => {
          const Icon = row.icon
          return (
            <li key={row.label} className="expense-row">
              <div className="expense-icon">
                <Icon size={18} />
              </div>
              <div className="expense-info">
                <p className="expense-label">{row.label}</p>
                <p className="expense-detail">
                  {row.detail}
                  {row.tone === 'locked' ? ' · đã thanh toán' : ' · ước tính'}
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
