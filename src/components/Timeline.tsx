import { Receipt } from 'lucide-react'
import type { Activity, TripDay } from '../types'
import { formatVnd } from '../data/trip'
import { activityIcons, transportIcons } from './icons'

interface TimelineProps {
  day: TripDay
}

export function Timeline({ day }: TimelineProps) {
  return (
    <section className="timeline" aria-label={`Itinerary ${day.label}`}>
      <ol className="timeline-list">
        {day.activities.map((activity, index) => (
          <ActivityRow
            key={activity.id}
            activity={activity}
            isFirst={index === 0}
            isLast={index === day.activities.length - 1}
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
}: {
  activity: Activity
  isFirst: boolean
  isLast: boolean
}) {
  const TypeIcon =
    activity.type === 'transport' && activity.transportMode === 'flight'
      ? transportIcons.flight!
      : activityIcons[activity.type]
  const TransportIcon =
    activity.transportMode && activity.transportMode !== 'none'
      ? transportIcons[activity.transportMode]
      : null
  const showTravel =
    !isFirst &&
    (activity.distanceFromPrevious || TransportIcon)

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

      <article className="activity-card">
        <div className="activity-icon" data-type={activity.type}>
          <TypeIcon size={18} strokeWidth={2} />
        </div>
        <div className="activity-body">
          <h3 className="activity-title">{activity.title}</h3>
          <p className="activity-address">{activity.address}</p>
          {activity.note && <p className="activity-note">{activity.note}</p>}
          {typeof activity.cost === 'number' && activity.cost > 0 && (
            <div className="cost-pill">
              <Receipt size={12} strokeWidth={2.4} />
              <span>{formatVnd(activity.cost)}</span>
            </div>
          )}
        </div>
      </article>
    </li>
  )
}
