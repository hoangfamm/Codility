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
import {
  APPLIES_TO_LABELS,
  EXPENSE_CATEGORY_LABELS,
  estimateOf,
  isPaid,
} from '../data/expenses'
import { formatVnd } from '../data/trip'
import type { ExpenseCategory, ExpenseItem } from '../types'
import { PayToggle } from './PayToggle'

interface MoneySummary {
  total: number
  actual: number
  paid: number
  unpaid: number
  estimate: number
  diff: number
  perPerson: number
  perPersonPaid: number
  travelers: number
  inSync: boolean
  itineraryTotal: number
  linkedTotal: number
  issues: string[]
}

interface ExpensesProps {
  expenses: ExpenseItem[]
  money: MoneySummary
  onEdit: (item: ExpenseItem) => void
  onDelete: (item: ExpenseItem) => void
  onTogglePaid: (item: ExpenseItem, paid: boolean) => void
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
  onTogglePaid,
  onReset,
}: ExpensesProps) {
  return (
    <section className="panel expenses">
      <p className="panel-kicker">
        Đoàn {money.travelers} người · mỗi khoản ghi rõ 1 người / cả đoàn
      </p>

      <div className="expense-summary four">
        <div>
          <p className="panel-kicker">Dự tính</p>
          <p className="expense-total">{formatVnd(money.estimate)}</p>
        </div>
        <div>
          <p className="panel-kicker">Thực tế</p>
          <p className="expense-total sm">{formatVnd(money.actual)}</p>
        </div>
        <div>
          <p className="panel-kicker">Thực tế − dự tính</p>
          <p className="expense-total sm">{formatVnd(money.diff)}</p>
        </div>
        <div>
          <p className="panel-kicker">Chưa trả</p>
          <p className="expense-total sm">{formatVnd(money.unpaid)}</p>
        </div>
        <div className="expense-locked">
          <p className="panel-kicker">Đã trả</p>
          <p className="expense-locked-value">{formatVnd(money.paid)}</p>
        </div>
      </div>

      <div className={`sync-banner${money.inSync ? ' ok' : ' bad'}`}>
        {money.inSync ? (
          <span>
            Lịch trình ↔ Chi phí khớp · {formatVnd(money.itineraryTotal)}
          </span>
        ) : (
          <div>
            <span>
              Lịch và chi phí chưa khớp
              {onReset && (
                <>
                  {' · '}
                  <button type="button" className="text-btn" onClick={onReset}>
                    Đồng bộ lịch ↔ chi phí
                  </button>
                </>
              )}
            </span>
            {money.issues.length > 0 && (
              <ul className="sync-issues">
                {money.issues.map((issue) => (
                  <li key={issue}>{issue}</li>
                ))}
              </ul>
            )}
          </div>
        )}
      </div>

      {expenses.length === 0 ? (
        <p className="empty-hint">Chưa có khoản chi. Bấm nút + để thêm.</p>
      ) : (
        <ul className="expense-list">
          {expenses.map((item) => {
            const Icon = categoryIcons[item.category]
            const paid = isPaid(item)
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
                    {' · '}
                    {APPLIES_TO_LABELS[item.appliesTo ?? 'group']}
                    {item.detail ? ` · ${item.detail}` : ''}
                  </p>
                  <p className="expense-estimate">
                    Dự tính {formatVnd(estimateOf(item))}
                  </p>
                  <PayToggle
                    paid={paid}
                    onChange={(next) => onTogglePaid(item, next)}
                  />
                </div>
                <div className="expense-side">
                  <p className="expense-amount">{formatVnd(item.amount)}</p>
                  <p className="expense-estimate">Thực tế</p>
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
