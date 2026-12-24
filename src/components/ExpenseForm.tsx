import { useEffect, useState } from 'react'
import { X } from 'lucide-react'
import {
  APPLIES_TO_LABELS,
  EXPENSE_CATEGORY_LABELS,
  PAY_STATUS_LABELS,
  statusOf,
} from '../data/expenses'
import type {
  ExpenseAppliesTo,
  ExpenseCategory,
  ExpenseDraft,
  ExpenseItem,
  PayStatus,
} from '../types'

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
  category: 'other',
  paid: false,
  status: 'unpaid',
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
        ? { ...initial, status: statusOf(initial), paid: statusOf(initial) === 'paid' }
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
      status: draft.status ?? 'unpaid',
      paid: (draft.status ?? 'unpaid') === 'paid',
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
              Số tiền (VND)
              <input
                type="number"
                min={0}
                step={1000}
                required
                value={draft.amount}
                onChange={(e) =>
                  setDraft((d) => ({ ...d, amount: Number(e.target.value) }))
                }
              />
            </label>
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
          </div>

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
            Số tiền là tổng thực chi của dòng này. Chọn “1 người” nếu chỉ của
            một thành viên (vd. vé máy bay riêng); “Cả đoàn” nếu chia chung
            (khách sạn, xe, ăn…).
          </p>

          <label>
            Trạng thái
            <select
              value={draft.status ?? 'unpaid'}
              onChange={(e) => {
                const status = e.target.value as PayStatus
                setDraft((d) => ({ ...d, status, paid: status === 'paid' }))
              }}
            >
              {Object.entries(PAY_STATUS_LABELS).map(([value, label]) => (
                <option key={value} value={value}>
                  {label}
                </option>
              ))}
            </select>
          </label>
          <p className="form-hint">
            Dự tính là số chưa chốt. Chưa trả là đã chốt nhưng chưa thanh toán.
            Đã trả là tiền đã chi.
          </p>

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
