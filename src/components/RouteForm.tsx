import { useEffect, useState } from 'react'
import { Plus, Trash2, X } from 'lucide-react'
import type { RouteStop, Trip, TripRouteDraft } from '../types'

interface RouteFormProps {
  open: boolean
  trip: Trip
  onClose: () => void
  onSubmit: (draft: TripRouteDraft) => void
}

function uid() {
  return `stop-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 6)}`
}

export function RouteForm({ open, trip, onClose, onSubmit }: RouteFormProps) {
  const [route, setRoute] = useState<RouteStop[]>(trip.route ?? [])
  const [flightSummary, setFlightSummary] = useState(trip.flightSummary ?? '')
  const [staySummary, setStaySummary] = useState(trip.staySummary ?? '')

  useEffect(() => {
    if (!open) return
    setRoute(trip.route?.length ? trip.route.map((s) => ({ ...s })) : [])
    setFlightSummary(trip.flightSummary ?? '')
    setStaySummary(trip.staySummary ?? '')
  }, [open, trip])

  if (!open) return null

  const updateStop = (id: string, patch: Partial<RouteStop>) => {
    setRoute((prev) => prev.map((s) => (s.id === id ? { ...s, ...patch } : s)))
  }

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    const cleaned = route
      .map((s) => ({
        ...s,
        label: s.label.trim(),
        hint: s.hint.trim(),
      }))
      .filter((s) => s.label)
    if (!cleaned.length) return
    onSubmit({
      route: cleaned,
      flightSummary: flightSummary.trim(),
      staySummary: staySummary.trim(),
    })
  }

  return (
    <div className="modal-backdrop" role="presentation" onClick={onClose}>
      <div
        className="modal-sheet"
        role="dialog"
        aria-modal="true"
        aria-label="Chỉnh hành trình"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="modal-head">
          <h2>Chỉnh hành trình</h2>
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
          <div className="route-edit-list">
            {route.map((stop, index) => (
              <div key={stop.id} className="route-edit-row">
                <span className="route-edit-index">{index + 1}</span>
                <input
                  value={stop.label}
                  onChange={(e) => updateStop(stop.id, { label: e.target.value })}
                  placeholder="Điểm dừng"
                  required
                />
                <input
                  value={stop.hint}
                  onChange={(e) => updateStop(stop.id, { hint: e.target.value })}
                  placeholder="Ghi chú"
                />
                <button
                  type="button"
                  className="card-action danger"
                  aria-label="Xóa điểm"
                  onClick={() =>
                    setRoute((prev) => prev.filter((s) => s.id !== stop.id))
                  }
                >
                  <Trash2 size={15} />
                </button>
              </div>
            ))}
          </div>

          <button
            type="button"
            className="btn-ghost route-add-btn"
            onClick={() =>
              setRoute((prev) => [
                ...prev,
                { id: uid(), label: '', hint: '' },
              ])
            }
          >
            <Plus size={16} />
            Thêm điểm dừng
          </button>

          <label>
            Chuyến bay
            <input
              value={flightSummary}
              onChange={(e) => setFlightSummary(e.target.value)}
              placeholder="VJ1138 · VJ171"
            />
          </label>

          <label>
            Lưu trú
            <input
              value={staySummary}
              onChange={(e) => setStaySummary(e.target.value)}
              placeholder="Aroma 1–2/1 · Emerald 3/1"
            />
          </label>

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
