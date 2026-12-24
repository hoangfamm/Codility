import { MapPin, Pencil, Receipt, Trash2, Users, Ticket } from 'lucide-react'
import type { Activity, TripDay } from '../types'
import { PAY_STATUS_LABELS } from '../data/expenses'
import { formatVnd } from '../data/trip'
import { activityIcons, transportIcons } from './icons'

function openGoogleMaps(activity: Activity) {
  const query = [activity.title, activity.address].filter(Boolean).join(' ')
  if (!query.trim()) return
  const url = `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(query)}`
  window.open(url, '_blank', 'noopener,noreferrer')
}

interface TimelineProps {
  day: TripDay
  onEdit: (activity: Activity) => void
  onDelete: (activity: Activity) => void
}

export function Timeline({ day, onEdit, onDelete }: TimelineProps) {
  if (day.activities.length === 0) {
    return (
      <p className="empty-hint">
        Chưa có địa điểm nào. Bấm nút + để thêm.
      </p>
    )
  }

  return (
    <section className="timeline" aria-label={`Lịch trình ${day.label}`}>
      <ol className="timeline-list">
        {day.activities.map((activity, index) => (
          <ActivityRow
            key={activity.id}
            activity={activity}
            isFirst={index === 0}
            isLast={index === day.activities.length - 1}
            onEdit={() => onEdit(activity)}
            onDelete={() => onDelete(activity)}
          />
        ))}
      </ol>
    </section>
  )
}

function ActivityRow({
  activity,
  isFirst,
  isLast,
  onEdit,
  onDelete,
}: {
  activity: Activity
  isFirst: boolean
  isLast: boolean
  onEdit: () => void
  onDelete: () => void
}) {
  const TypeIcon =
    activity.type === 'transport' && activity.transportMode === 'flight'
      ? transportIcons.flight!
      : activityIcons[activity.type]
  const TransportIcon =
    activity.transportMode && activity.transportMode !== 'none'
      ? transportIcons[activity.transportMode]
      : null
  const showTravel = !isFirst && (activity.distanceFromPrevious || TransportIcon)
  const isFlight = Boolean(activity.flightNumber || activity.bookingCode)

  return (
    <li className={`timeline-item${isLast ? ' is-last' : ''}`}>
      <div className="timeline-rail">
        {!isFirst && (
          <div className="travel-block">
            {activity.distanceFromPrevious && (
              <span className="travel-distance">{activity.distanceFromPrevious}</span>
            )}
            {TransportIcon && (
              <span className="travel-mode" aria-hidden>
                <TransportIcon size={14} strokeWidth={2.2} />
              </span>
            )}
            {showTravel && <span className="rail-segment" />}
          </div>
        )}
        <div className="time-stack">
          <span className="time-start">{activity.startTime}</span>
          <span className="rail-dot" />
          <span className="time-end">{activity.endTime}</span>
        </div>
        {!isLast && <span className="rail-line" />}
      </div>

      <article
        className={`activity-card${activity.type === 'transport' ? ' is-transport' : ''}`}
      >
        <div className="activity-top">
          <div className="activity-heading">
            <div className="activity-icon" data-type={activity.type}>
              <TypeIcon size={18} strokeWidth={2} />
            </div>
            <h3 className="activity-title">{activity.title}</h3>
          </div>
          <div className="card-actions">
            <button
              type="button"
              className="card-action maps"
              aria-label="Mở Google Maps"
              title="Google Maps"
              onClick={() => openGoogleMaps(activity)}
            >
              <MapPin size={15} />
            </button>
            <button
              type="button"
              className="card-action"
              aria-label="Sửa"
              onClick={onEdit}
            >
              <Pencil size={15} />
            </button>
            <button
              type="button"
              className="card-action danger"
              aria-label="Xóa"
              onClick={onDelete}
            >
              <Trash2 size={15} />
            </button>
          </div>
        </div>
        <div className="activity-body">
          <p className="activity-address">{activity.address}</p>

          {isFlight && (
            <div className="flight-meta">
              {activity.flightNumber && (
                <span className="flight-chip">
                  <Ticket size={12} />
                  {activity.flightNumber}
                </span>
              )}
              {activity.bookingCode && (
                <span className="flight-chip muted">
                  Mã: {activity.bookingCode}
                </span>
              )}
              {activity.cabinClass && (
                <span className="flight-chip muted">{activity.cabinClass}</span>
              )}
            </div>
          )}

          {activity.passengers && activity.passengers.length > 0 && (
            <ul className="passenger-list">
              {activity.passengers.map((name) => (
                <li key={name}>
                  <Users size={12} />
                  <span>{name}</span>
                </li>
              ))}
            </ul>
          )}

          {activity.note && <p className="activity-note">{activity.note}</p>}
          {typeof activity.cost === 'number' && activity.cost > 0 && (
            <div className="cost-row">
              <div className="cost-pill">
                <Receipt size={12} strokeWidth={2.4} />
                <span>{formatVnd(activity.cost)}</span>
              </div>
              {activity.payStatus && (
                <span className={`pay-pill pay-${activity.payStatus}`}>
                  {PAY_STATUS_LABELS[activity.payStatus]}
                </span>
              )}
            </div>
          )}
        </div>
      </article>
    </li>
  )
}
