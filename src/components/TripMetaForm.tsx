import { useEffect, useState } from 'react'
import { X } from 'lucide-react'
import type { Trip, TripMetaDraft } from '../types'

interface TripMetaFormProps {
  open: boolean
  trip: Trip
  onClose: () => void
  onSubmit: (draft: TripMetaDraft) => void
}

export function TripMetaForm({
  open,
  trip,
  onClose,
  onSubmit,
}: TripMetaFormProps) {
  const [title, setTitle] = useState(trip.title)
  const [subtitle, setSubtitle] = useState(trip.subtitle)
  const [travelers, setTravelers] = useState(trip.travelers)
  const [namesText, setNamesText] = useState(trip.travelerNames.join('\n'))

  useEffect(() => {
    if (!open) return
    setTitle(trip.title)
    setSubtitle(trip.subtitle)
    setTravelers(trip.travelers)
    setNamesText(trip.travelerNames.join('\n'))
  }, [open, trip])

  if (!open) return null

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    const names = namesText
      .split('\n')
      .map((s) => s.trim())
      .filter(Boolean)
    const count = Math.max(1, Number(travelers) || 1)
    onSubmit({
      title: title.trim() || trip.title,
      subtitle: subtitle.trim(),
      travelers: count,
      travelerNames: names.length ? names : trip.travelerNames,
    })
  }

  return (
    <div className="modal-backdrop" role="presentation" onClick={onClose}>
      <div
        className="modal-sheet"
        role="dialog"
        aria-modal="true"
        aria-label="Chỉnh thông tin chuyến đi"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="modal-head">
          <h2>Thông tin chuyến đi</h2>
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
            Tên tour
            <input
              required
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="Hà Nội – Ninh Bình 4N3Đ 2027"
            />
          </label>

          <label>
            Mô tả ngắn
            <input
              value={subtitle}
              onChange={(e) => setSubtitle(e.target.value)}
              placeholder="Hà Nội → Emerald · về SGN"
            />
          </label>

          <label>
            Số người đi
            <input
              type="number"
              min={1}
              max={20}
              required
              value={travelers}
              onChange={(e) => setTravelers(Number(e.target.value))}
            />
          </label>

          <label>
            Tên thành viên (mỗi người 1 dòng)
            <textarea
              rows={3}
              value={namesText}
              onChange={(e) => setNamesText(e.target.value)}
              placeholder={'Phạm Việt Hoàng\nNguyễn Thị Hiền Thảo'}
            />
          </label>

          <p className="form-hint">
            Đổi số người không tự nhân lại chi phí cũ — chỉ dùng để hiển thị và
            ghi chú áp dụng 1 người / cả đoàn.
          </p>

          <div className="modal-actions">
            <button type="button" className="btn-ghost" onClick={onClose}>
              Hủy
            </button>
            <button type="submit" className="btn-primary">
              Lưu
            </button>
          </div>
        </form>
      </div>
    </div>
  )
}
