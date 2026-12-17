import { Pencil, Share } from 'lucide-react'
import type { Trip } from '../types'

interface HeaderProps {
  trip: Trip
  activityCount: number
  activeTab: string
  onTabChange: (tab: string) => void
  onEditMeta: () => void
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
  onEditMeta,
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

      <div className="hero-body">
        <div className="hero-title-row">
          <h1 className="hero-title">{trip.title}</h1>
          <button
            type="button"
            className="icon-btn share-btn"
            aria-label="Chỉnh tên tour và số người"
            title="Chỉnh tour"
            onClick={onEditMeta}
          >
            <Pencil size={15} />
          </button>
        </div>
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
        {trip.travelerNames?.length > 0 && (
          <p className="hero-travelers">{trip.travelerNames.join(' · ')}</p>
        )}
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
