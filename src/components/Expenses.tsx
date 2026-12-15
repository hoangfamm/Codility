import {
  BedDouble,
  Plane,
  Pencil,
  Trash2,
  Ticket,
  UtensilsCrossed,
  Car,
  CircleDollarSign,
  Link2,
  type LucideIcon,
} from 'lucide-react'
import { EXPENSE_CATEGORY_LABELS } from '../data/expenses'
import { formatVnd } from '../data/trip'
import type { ExpenseCategory, ExpenseItem } from '../types'

interface MoneySummary {
  total: number
  paid: number
  unpaid: number
  perPerson: number
  perPersonPaid: number
  travelers: number
  inSync: boolean
  itineraryTotal: number
  linkedTotal: number
}

interface ExpensesProps {
  expenses: ExpenseItem[]
  money: MoneySummary
  onEdit: (item: ExpenseItem) => void
  onDelete: (item: ExpenseItem) => void
  onReset?: () => void
}

const categoryIcons: Record<ExpenseCategory, LucideIcon> = {
  flight: Plane,
  hotel: BedDouble,
  transport: Car,
  food: UtensilsCrossed,
  ticket: Ticket,
  other: CircleDollarSign,
}

export function Expenses({
  expenses,
  money,
  onEdit,
  onDelete,
  onReset,
}: ExpensesProps) {
  return (
    <section className="panel expenses">
      <p className="panel-kicker">
        Đoàn {money.travelers} người · chi phí gắn lịch trình
      </p>

      <div className="expense-summary three">
        <div>
          <p className="panel-kicker">Tổng</p>
          <p className="expense-total">{formatVnd(money.total)}</p>
        </div>
        <div className="expense-locked">
          <p className="panel-kicker">Tiền đã thanh toán</p>
          <p className="expense-locked-value">{formatVnd(money.paid)}</p>
        </div>
        <div>
          <p className="panel-kicker">Còn lại</p>
          <p className="expense-total sm">{formatVnd(money.unpaid)}</p>
        </div>
      </div>

      <div className="expense-split">
        <p>
          Mỗi người (tổng): <strong>{formatVnd(money.perPerson)}</strong>
        </p>
        <p>
          Mỗi người (đã trả): <strong>{formatVnd(money.perPersonPaid)}</strong>
        </p>
      </div>

      <div className={`sync-banner${money.inSync ? ' ok' : ' bad'}`}>
        {money.inSync ? (
          <span>
            Lịch trình ↔ Chi phí khớp · {formatVnd(money.itineraryTotal)}
          </span>
        ) : (
          <span>
            Lệch số liệu: lịch {formatVnd(money.itineraryTotal)} / gắn lịch{' '}
            {formatVnd(money.linkedTotal)}
            {onReset && (
              <>
                {' · '}
                <button type="button" className="text-btn" onClick={onReset}>
                  Đồng bộ lại từ lịch
                </button>
              </>
            )}
          </span>
        )}
      </div>

      {expenses.length === 0 ? (
        <p className="empty-hint">Chưa có khoản chi. Bấm nút + để thêm.</p>
      ) : (
        <ul className="expense-list">
          {expenses.map((item) => {
            const Icon = categoryIcons[item.category]
            return (
              <li key={item.id} className="expense-row editable">
                <div className="expense-icon" data-cat={item.category}>
                  <Icon size={18} />
                </div>
                <div className="expense-info">
                  <p className="expense-label">
                    {item.title}
                    {item.activityId && (
                      <span className="link-badge" title="Gắn lịch trình">
                        <Link2 size={12} />
                      </span>
                    )}
                  </p>
                  <p className="expense-detail">
                    {EXPENSE_CATEGORY_LABELS[item.category]}
                    {item.detail ? ` · ${item.detail}` : ''}
                    {item.paid
                      ? ' · đã thanh toán'
                      : ' · chưa thanh toán'}
                  </p>
                </div>
                <div className="expense-side">
                  <p className="expense-amount">{formatVnd(item.amount)}</p>
                  <div className="card-actions">
                    <button
                      type="button"
                      className="card-action"
                      aria-label="Sửa chi phí"
                      onClick={() => onEdit(item)}
                    >
                      <Pencil size={15} />
                    </button>
                    <button
                      type="button"
                      className="card-action danger"
                      aria-label="Xóa chi phí"
                      onClick={() => onDelete(item)}
                    >
                      <Trash2 size={15} />
                    </button>
                  </div>
                </div>
              </li>
            )
          })}
        </ul>
      )}
    </section>
  )
}
