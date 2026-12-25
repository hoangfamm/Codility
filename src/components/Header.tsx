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
          <div className="hero-title-row">
            <span className="trip-logo" aria-hidden>
              <svg viewBox="0 0 32 32" width="28" height="28">
                <rect x="1.5" y="1.5" width="29" height="29" rx="10" fill="#1b365d" />
                <path
                  d="M8 21.5c3.2-6.4 5.2-9.2 8-9.2 2.4 0 3.4 2.2 5.2 2.2 1.6 0 2.6-1.4 3.8-3.5"
                  fill="none"
                  stroke="#f4f7fb"
                  strokeWidth="2.2"
                  strokeLinecap="round"
                />
                <circle cx="8" cy="21.5" r="1.7" fill="#7ddea8" />
                <circle cx="25" cy="11" r="1.7" fill="#f0b27a" />
              </svg>
            </span>
            <h1 className="hero-title">{trip.title}</h1>
          </div>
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
