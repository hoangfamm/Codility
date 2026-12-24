import { Pencil, Share } from 'lucide-react'
import type { SyncStatus } from '../data/sync'
import type { Trip } from '../types'
import { TRIP_TABS } from './tabs'

const SYNC_LABEL: Record<SyncStatus, string> = {
  loading: 'Đang đồng bộ',
  saving: 'Đang lưu',
  saved: 'Đã đồng bộ',
  offline: 'Chưa đồng bộ',
}

interface HeaderProps {
  trip: Trip
  activityCount: number
  activeTab: string
  syncStatus: SyncStatus
  onTabChange: (tab: string) => void
  onEditMeta: () => void
}

export function Header({
  trip,
  activityCount,
  activeTab,
  syncStatus,
  onTabChange,
  onEditMeta,
}: HeaderProps) {
  return (
    <header className="hero">
      <div className="trip-topbar">
        <div className="trip-topbar-copy">
          <p className="trip-kicker">
            Chuyến đi nhóm · {SYNC_LABEL[syncStatus]}
          </p>
          <h1 className="hero-title">{trip.title}</h1>
        </div>
        <div className="trip-actions">
          <button
            type="button"
            className="icon-btn light"
            aria-label="Chỉnh tên tour và số người"
            title="Chỉnh tour"
            onClick={onEditMeta}
          >
            <Pencil size={15} />
          </button>
          <button
            type="button"
            className="icon-btn light"
            aria-label="Chia sẻ"
            onClick={() => {
              if (navigator.share) {
                void navigator.share({
                  title: trip.title,
                  url: window.location.href,
                })
              } else {
                void navigator.clipboard.writeText(window.location.href)
              }
            }}
          >
            <Share size={16} />
          </button>
        </div>
      </div>

      <div className="hero-photo">
        <div
          className="hero-bg"
          style={{ backgroundImage: `url(${trip.heroImage})` }}
          role="img"
          aria-label={trip.heroCredit}
        />
        <div className="hero-shade" />
        <div className="hero-photo-meta">
          <p>{trip.dateRange}</p>
          <span>
            {trip.durationLabel} · {trip.travelers} người · {activityCount} hoạt động
          </span>
        </div>
      </div>

      {trip.travelerNames?.length > 0 && (
        <div className="traveler-row" aria-label="Thành viên">
          {trip.travelerNames.map((name) => (
            <span key={name} className="traveler-chip">
              <span className="traveler-avatar">{name.trim().charAt(0)}</span>
              {name}
            </span>
          ))}
        </div>
      )}

      <nav className="tab-rail desktop-tabs" aria-label="Mục chuyến đi">
        {TRIP_TABS.map((tab) => (
          <button
            key={tab.id}
            type="button"
            className={`tab-pill${activeTab === tab.id ? ' is-active' : ''}`}
            onClick={() => onTabChange(tab.id)}
          >
            {tab.label}
          </button>
        ))}
      </nav>
    </header>
  )
}
