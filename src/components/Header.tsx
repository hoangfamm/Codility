import { ArrowLeft, MoreHorizontal, Share } from 'lucide-react'
import type { Trip } from '../types'

interface HeaderProps {
  trip: Trip
  activityCount: number
  activeTab: string
  onTabChange: (tab: string) => void
}

const TABS = [
  { id: 'itinerary', label: 'Lịch trình' },
  { id: 'expenses', label: 'Chi phí' },
  { id: 'memory', label: 'Kỉ niệm' },
  { id: 'notes', label: 'Ghi chú' },
] as const

export function Header({
  trip,
  activityCount,
  activeTab,
  onTabChange,
}: HeaderProps) {
  return (
    <header className="hero">
      <div
        className="hero-bg"
        style={{ backgroundImage: `url(${trip.heroImage})` }}
        role="img"
        aria-label={trip.heroCredit}
      />
      <div className="hero-shade" />

      <div className="hero-top">
        <button type="button" className="icon-btn" aria-label="Quay lại">
          <ArrowLeft size={20} />
        </button>
        <button type="button" className="icon-btn" aria-label="Thêm">
          <MoreHorizontal size={20} />
        </button>
      </div>

      <div className="hero-body">
        <h1 className="hero-title">{trip.title}</h1>
        <div className="hero-meta-row">
          <p className="hero-meta">
            {trip.dateRange} · {trip.durationLabel} · {trip.travelers} người ·{' '}
            {activityCount} hoạt động
          </p>
          <button
            type="button"
            className="icon-btn share-btn"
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

      <nav className="tab-rail" aria-label="Mục chuyến đi">
        {TABS.map((tab) => (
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
