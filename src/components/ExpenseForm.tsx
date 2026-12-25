import { useEffect, useState } from 'react'
import { X } from 'lucide-react'
import {
  APPLIES_TO_LABELS,
  EXPENSE_CATEGORY_LABELS,
  estimateOf,
  isPaid,
} from '../data/expenses'
import type {
  ExpenseAppliesTo,
  ExpenseCategory,
  ExpenseDraft,
  ExpenseItem,
} from '../types'
import { PayToggle } from './PayToggle'

interface ExpenseFormProps {
  open: boolean
  mode: 'create' | 'edit'
  initial?: ExpenseItem | null
  onClose: () => void
  onSubmit: (draft: ExpenseDraft) => void
}

const emptyDraft = (): ExpenseDraft => ({
  title: '',
  detail: '',
  amount: 0,
  estimateAmount: 0,
  category: 'other',
  paid: false,
  appliesTo: 'group',
})

export function ExpenseForm({
  open,
  mode,
  initial,
  onClose,
  onSubmit,
}: ExpenseFormProps) {
  const [draft, setDraft] = useState<ExpenseDraft>(emptyDraft)

  useEffect(() => {
    if (!open) return
    setDraft(
      initial
        ? {
            ...initial,
            estimateAmount: estimateOf(initial),
            paid: isPaid(initial),
          }
        : emptyDraft(),
    )
  }, [open, initial])

  if (!open) return null

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    if (!draft.title.trim()) return
    onSubmit({
      ...draft,
      title: draft.title.trim(),
      detail: draft.detail.trim(),
      amount: Number(draft.amount) || 0,
      estimateAmount: Number(draft.estimateAmount) || 0,
      paid: draft.paid === true,
      activityId: draft.activityId ?? initial?.activityId,
      dayId: draft.dayId ?? initial?.dayId,
    })
  }

  return (
    <div className="modal-backdrop" role="presentation" onClick={onClose}>
      <div
        className="modal-sheet"
        role="dialog"
        aria-modal="true"
        aria-label={mode === 'create' ? 'Thêm chi phí' : 'Sửa chi phí'}
        onClick={(e) => e.stopPropagation()}
      >
        <div className="modal-head">
          <h2>{mode === 'create' ? 'Thêm chi phí' : 'Sửa chi phí'}</h2>
          <button
            type="button"
            className="icon-btn dark"
            onClick={onClose}
            aria-label="Đóng"
          >
            <X size={18} />
          </button>
        </div>

        <form className="modal-form" onSubmit={handleSubmit}>
          <label>
            Tên khoản chi
            <input
              required
              value={draft.title}
              onChange={(e) => setDraft((d) => ({ ...d, title: e.target.value }))}
              placeholder="Ví dụ: Grab Nội Bài"
            />
          </label>

          <label>
            Chi tiết
            <input
              value={draft.detail}
              onChange={(e) =>
                setDraft((d) => ({ ...d, detail: e.target.value }))
              }
              placeholder="Ghi chú, mã đặt chỗ, người trả…"
            />
          </label>

          <div className="form-row">
            <label>
              Dự tính (VND)
              <input
                type="number"
                min={0}
                step={1000}
                value={draft.estimateAmount ?? 0}
                onChange={(e) =>
                  setDraft((d) => ({
                    ...d,
                    estimateAmount: Number(e.target.value),
                  }))
                }
              />
            </label>
            <label>
              Thực tế (VND)
              <input
                type="number"
                min={0}
                step={1000}
                value={draft.amount}
                onChange={(e) =>
                  setDraft((d) => ({ ...d, amount: Number(e.target.value) }))
                }
              />
            </label>
          </div>

          <label>
            Loại
            <select
              value={draft.category}
              onChange={(e) =>
                setDraft((d) => ({
                  ...d,
                  category: e.target.value as ExpenseCategory,
                }))
              }
            >
              {Object.entries(EXPENSE_CATEGORY_LABELS).map(([value, label]) => (
                <option key={value} value={value}>
                  {label}
                </option>
              ))}
            </select>
          </label>

          <label>
            Áp dụng cho
            <select
              value={draft.appliesTo ?? 'group'}
              onChange={(e) =>
                setDraft((d) => ({
                  ...d,
                  appliesTo: e.target.value as ExpenseAppliesTo,
                }))
              }
            >
              {Object.entries(APPLIES_TO_LABELS).map(([value, label]) => (
                <option key={value} value={value}>
                  {label}
                </option>
              ))}
            </select>
          </label>
          <p className="form-hint">
            Dự tính là số ban đầu để sau này so với thực tế. Thực tế là số đã
            chi hoặc sẽ chi. Chọn “1 người” nếu chỉ của một thành viên; “Cả
            đoàn” nếu chia chung.
          </p>

          <div>
            <p className="form-hint">Thanh toán</p>
            <PayToggle
              paid={draft.paid === true}
              onChange={(paid) => setDraft((d) => ({ ...d, paid }))}
            />
          </div>

          {initial?.activityId && (
            <p className="form-hint">
              Khoản này đang gắn lịch trình — sửa số tiền sẽ cập nhật card
              tương ứng.
            </p>
          )}

          <div className="modal-actions">
            <button type="button" className="btn-ghost" onClick={onClose}>
              Hủy
            </button>
            <button type="submit" className="btn-primary">
              {mode === 'create' ? 'Thêm' : 'Lưu'}
            </button>
          </div>
        </form>
      </div>
    </div>
  )
}
