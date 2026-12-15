import {
  BedDouble,
  Plane,
  Pencil,
  Trash2,
  Ticket,
  UtensilsCrossed,
  Car,
  CircleDollarSign,
  type LucideIcon,
} from 'lucide-react'
import { EXPENSE_CATEGORY_LABELS } from '../data/expenses'
import { formatVnd } from '../data/trip'
import type { ExpenseCategory, ExpenseItem } from '../types'

interface ExpensesProps {
  expenses: ExpenseItem[]
  onEdit: (item: ExpenseItem) => void
  onDelete: (item: ExpenseItem) => void
}

const categoryIcons: Record<ExpenseCategory, LucideIcon> = {
  flight: Plane,
  hotel: BedDouble,
  transport: Car,
  food: UtensilsCrossed,
  ticket: Ticket,
  other: CircleDollarSign,
}

export function Expenses({ expenses, onEdit, onDelete }: ExpensesProps) {
  const total = expenses.reduce((s, e) => s + e.amount, 0)
  const paid = expenses
    .filter((e) => e.paid)
    .reduce((s, e) => s + e.amount, 0)

  return (
    <section className="panel expenses">
      <div className="expense-summary">
        <div>
          <p className="panel-kicker">Tổng</p>
          <p className="expense-total">{formatVnd(total)}</p>
        </div>
        <div className="expense-locked">
          <p className="panel-kicker">Đã chốt</p>
          <p className="expense-locked-value">{formatVnd(paid)}</p>
        </div>
      </div>

      {expenses.length === 0 ? (
        <p className="empty-hint">
          Chưa có khoản chi. Bấm nút + để thêm.
        </p>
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
                  <p className="expense-label">{item.title}</p>
                  <p className="expense-detail">
                    {EXPENSE_CATEGORY_LABELS[item.category]}
                    {item.detail ? ` · ${item.detail}` : ''}
                    {item.paid ? ' · đã thanh toán' : ' · chưa thanh toán'}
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
