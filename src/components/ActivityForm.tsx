import { useEffect, useState } from 'react'
import { X } from 'lucide-react'
import {
  catalogForType,
  findPlace,
  matchPlace,
} from '../data/places'
import {
  ACTIVITY_TYPE_LABELS,
  TRANSPORT_LABELS,
} from '../data/trip'
import { defaultPaidForActivity } from '../data/expenses'
import type {
  Activity,
  ActivityDraft,
  ActivityType,
  TransportMode,
} from '../types'
import { PayToggle } from './PayToggle'

interface ActivityFormProps {
  open: boolean
  mode: 'create' | 'edit'
  initial?: Activity | null
  linkedExpenseCount?: number
  onClose: () => void
  onSubmit: (draft: ActivityDraft) => void
}

const emptyDraft = (): ActivityDraft => ({
  startTime: '09:00',
  endTime: '10:00',
  type: 'sight',
  title: '',
  address: '',
  placeId: undefined,
  note: '',
  cost: 0,
  estimateCost: 0,
  paid: false,
  distanceFromPrevious: '',
  transportMode: 'none',
  airline: '',
  flightNumber: '',
  bookingCode: '',
  cabinClass: '',
  passengers: [],
})

export function ActivityForm({
  open,
  mode,
  initial,
  linkedExpenseCount = 0,
  onClose,
  onSubmit,
}: ActivityFormProps) {
  const [draft, setDraft] = useState<ActivityDraft>(emptyDraft)
  const [passengerText, setPassengerText] = useState('')

  useEffect(() => {
    if (!open) return
    if (initial) {
      const matched =
        findPlace(initial.placeId) ??
        matchPlace(initial.type, initial.title, initial.address)
      setDraft({
        ...initial,
        placeId: matched?.id,
        estimateCost: initial.estimateCost ?? 0,
        paid: initial.paid ?? defaultPaidForActivity(initial),
      })
      setPassengerText((initial.passengers ?? []).join('\n'))
    } else {
      setDraft(emptyDraft())
      setPassengerText('')
    }
  }, [open, initial])

  if (!open) return null

  const set = <K extends keyof ActivityDraft>(key: K, value: ActivityDraft[K]) => {
    setDraft((prev) => ({ ...prev, [key]: value }))
  }

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    if (!draft.title.trim()) return
    const passengers = passengerText
      .split('\n')
      .map((s) => s.trim())
      .filter(Boolean)
    onSubmit({
      ...draft,
      title: draft.title.trim(),
      address: draft.address.trim(),
      placeId: draft.placeId || undefined,
      note: draft.note?.trim() || undefined,
      cost: Number(draft.cost) || 0,
      estimateCost: Number(draft.estimateCost) || 0,
      paid: draft.paid === true,
      distanceFromPrevious: draft.distanceFromPrevious?.trim() || undefined,
      airline: draft.airline?.trim() || undefined,
      flightNumber: draft.flightNumber?.trim() || undefined,
      bookingCode: draft.bookingCode?.trim() || undefined,
      cabinClass: draft.cabinClass?.trim() || undefined,
      passengers: passengers.length ? passengers : undefined,
    })
  }

  const showFlight = draft.transportMode === 'flight' || draft.type === 'transport'
  const catalog = catalogForType(draft.type)
  const selectedPlace = findPlace(draft.placeId)

  const changeType = (type: ActivityType) => {
    setDraft((prev) => {
      const nextCatalog = catalogForType(type)
      const stillValid =
        prev.placeId && nextCatalog?.some((place) => place.id === prev.placeId)
      const previousPlace = findPlace(prev.placeId)
      const titleWasCatalog = previousPlace?.name === prev.title
      return {
        ...prev,
        type,
        paid:
          mode === 'create'
            ? defaultPaidForActivity({ type, transportMode: prev.transportMode })
            : prev.paid,
        placeId: stillValid ? prev.placeId : undefined,
        title: stillValid || !titleWasCatalog ? prev.title : '',
        address:
          stillValid || previousPlace?.address !== prev.address
            ? prev.address
            : '',
      }
    })
  }

  const changePlace = (placeId: string) => {
    if (!placeId) {
      setDraft((prev) => ({ ...prev, placeId: undefined }))
      return
    }
    const place = findPlace(placeId)
    if (!place) return
    setDraft((prev) => ({
      ...prev,
      placeId: place.id,
      title: place.name,
      address: place.address,
    }))
  }

  return (
    <div className="modal-backdrop" role="presentation" onClick={onClose}>
      <div
        className="modal-sheet"
        role="dialog"
        aria-modal="true"
        aria-label={mode === 'create' ? 'Thêm địa điểm' : 'Sửa địa điểm'}
        onClick={(e) => e.stopPropagation()}
      >
        <div className="modal-head">
          <h2>{mode === 'create' ? 'Thêm địa điểm' : 'Sửa địa điểm'}</h2>
          <button type="button" className="icon-btn dark" onClick={onClose} aria-label="Đóng">
            <X size={18} />
          </button>
        </div>

        <form className="modal-form" onSubmit={handleSubmit}>
          <div className="form-row">
            <label>
              Loại
              <select
                value={draft.type}
                onChange={(e) => changeType(e.target.value as ActivityType)}
              >
                {Object.entries(ACTIVITY_TYPE_LABELS).map(([value, label]) => (
                  <option key={value} value={value}>
                    {label}
                  </option>
                ))}
              </select>
            </label>
            <label>
              Phương tiện
              <select
                value={draft.transportMode ?? 'none'}
                onChange={(e) => {
                  const transportMode = e.target.value as TransportMode
                  setDraft((prev) => ({
                    ...prev,
                    transportMode,
                    paid:
                      mode === 'create'
                        ? defaultPaidForActivity({
                            type: prev.type,
                            transportMode,
                          })
                        : prev.paid,
                  }))
                }}
              >
                {Object.entries(TRANSPORT_LABELS).map(([value, label]) => (
                  <option key={value} value={value}>
                    {label}
                  </option>
                ))}
              </select>
            </label>
          </div>

          {catalog && (
            <label className="place-picker">
              {draft.type === 'food' ? 'Chọn quán ăn' : 'Chọn điểm đi chơi'}
              <select
                value={draft.placeId ?? ''}
                onChange={(e) => changePlace(e.target.value)}
              >
                <option value="">Tự nhập</option>
                {catalog.map((place) => (
                  <option key={place.id} value={place.id}>
                    {place.name}
                  </option>
                ))}
              </select>
              <span className="place-picker-hint">
                {selectedPlace && !selectedPlace.address
                  ? 'Quán này chưa có địa chỉ chắc chắn — nhập bên dưới nếu bạn biết.'
                  : 'Muốn đổi quán hoặc điểm: mở lại mục này và chọn lại từ danh sách.'}
              </span>
            </label>
          )}

          <label>
            Tiêu đề
            <input
              required
              value={draft.title}
              onChange={(e) => set('title', e.target.value)}
              placeholder="Ví dụ: Chùa Bái Đính"
            />
          </label>

          <label>
            Địa chỉ / tuyến
            <input
              value={draft.address}
              onChange={(e) => set('address', e.target.value)}
              placeholder="Địa chỉ hoặc điểm đi → đến"
            />
          </label>

          <div className="form-row">
            <label>
              Bắt đầu
              <input
                type="time"
                value={draft.startTime}
                onChange={(e) => set('startTime', e.target.value)}
                required
              />
            </label>
            <label>
              Kết thúc
              <input
                type="time"
                value={draft.endTime}
                onChange={(e) => set('endTime', e.target.value)}
                required
              />
            </label>
          </div>

          <div className="form-row">
            <label>
              Dự tính (VND)
              <input
                type="number"
                min={0}
                step={1000}
                value={draft.estimateCost ?? 0}
                disabled={linkedExpenseCount > 1}
                onChange={(e) => set('estimateCost', Number(e.target.value))}
              />
            </label>
            <label>
              Thực tế (VND)
              <input
                type="number"
                min={0}
                step={1000}
                value={draft.cost ?? 0}
                disabled={linkedExpenseCount > 1}
                onChange={(e) => set('cost', Number(e.target.value))}
              />
            </label>
          </div>
          <div>
            <p className="form-hint">Thanh toán</p>
            <PayToggle
              paid={draft.paid === true}
              onChange={(paid) => set('paid', paid)}
            />
          </div>
          <p className="form-hint">
            Dự tính giữ số ban đầu. Thực tế là số dùng để tổng kết sau này.
          </p>
          {linkedExpenseCount > 1 && (
            <p className="form-hint">
              Điểm này gắn {linkedExpenseCount} khoản chi. Sửa từng số tiền ở tab
              Chi phí. Nút đã trả ở đây ghi xuống tất cả khoản gắn với điểm này.
            </p>
          )}

          <label>
            Khoảng cách
            <input
              value={draft.distanceFromPrevious ?? ''}
              onChange={(e) => set('distanceFromPrevious', e.target.value)}
              placeholder="vd: 12 km"
            />
          </label>

          <label>
            Ghi chú
            <textarea
              rows={2}
              value={draft.note ?? ''}
              onChange={(e) => set('note', e.target.value)}
              placeholder="Mẹo, nhắc nhở…"
            />
          </label>

          {showFlight && (
            <fieldset className="flight-fields">
              <legend>Thông tin chuyến bay</legend>
              <div className="form-row">
                <label>
                  Hãng
                  <input
                    value={draft.airline ?? ''}
                    onChange={(e) => set('airline', e.target.value)}
                    placeholder="VietJet Air"
                  />
                </label>
                <label>
                  Số hiệu
                  <input
                    value={draft.flightNumber ?? ''}
                    onChange={(e) => set('flightNumber', e.target.value)}
                    placeholder="VJ1138"
                  />
                </label>
              </div>
              <div className="form-row">
                <label>
                  Mã đặt chỗ
                  <input
                    value={draft.bookingCode ?? ''}
                    onChange={(e) => set('bookingCode', e.target.value)}
                    placeholder="8SAZR3"
                  />
                </label>
                <label>
                  Hạng vé
                  <input
                    value={draft.cabinClass ?? ''}
                    onChange={(e) => set('cabinClass', e.target.value)}
                    placeholder="Deluxe / Eco"
                  />
                </label>
              </div>
              <label>
                Hành khách (mỗi người 1 dòng)
                <textarea
                  rows={3}
                  value={passengerText}
                  onChange={(e) => setPassengerText(e.target.value)}
                  placeholder={'PHAM/VIET HOANG MR\nNGUYEN/THI HIEN THAO MRS'}
                />
              </label>
            </fieldset>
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
