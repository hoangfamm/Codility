import { TRIP_TABS } from './tabs'

interface BottomNavProps {
  activeTab: string
  onTabChange: (tab: string) => void
}

export function BottomNav({ activeTab, onTabChange }: BottomNavProps) {
  return (
    <nav className="bottom-nav" aria-label="Mục chuyến đi">
      {TRIP_TABS.map((tab) => {
        const Icon = tab.icon
        const active = activeTab === tab.id
        return (
          <button
            key={tab.id}
            type="button"
            className={`bottom-nav-item${active ? ' is-active' : ''}`}
            onClick={() => onTabChange(tab.id)}
          >
            <Icon size={18} strokeWidth={active ? 2.4 : 2} />
            <span>{tab.label}</span>
          </button>
        )
      })}
    </nav>
  )
}
