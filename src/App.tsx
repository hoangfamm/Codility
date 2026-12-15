import { useState } from 'react'
import { DayPicker } from './components/DayPicker'
import { Expenses } from './components/Expenses'
import { Fab } from './components/Fab'
import { Header } from './components/Header'
import { Memory } from './components/Memory'
import { Notes } from './components/Notes'
import { Timeline } from './components/Timeline'
import { getTripStats, trip } from './data/trip'
import './App.css'

function App() {
  const [activeTab, setActiveTab] = useState('itinerary')
  const [selectedDayId, setSelectedDayId] = useState(trip.days[0].id)
  const selectedDay =
    trip.days.find((d) => d.id === selectedDayId) ?? trip.days[0]
  const { activities } = getTripStats(trip)

  return (
    <div className="app-shell">
      <div className="phone-frame">
        <Header
          trip={trip}
          activityCount={activities}
          activeTab={activeTab}
          onTabChange={setActiveTab}
        />

        <main className="main-panel">
          {activeTab === 'itinerary' && (
            <>
              <p className="trip-blurb">{trip.subtitle}</p>
              <DayPicker
                days={trip.days}
                selectedId={selectedDayId}
                onSelect={setSelectedDayId}
              />
              <p className="day-theme">{selectedDay.theme}</p>
              <Timeline day={selectedDay} />
            </>
          )}
          {activeTab === 'expenses' && <Expenses />}
          {activeTab === 'memory' && <Memory />}
          {activeTab === 'notes' && <Notes />}
        </main>

        <Fab />
      </div>
    </div>
  )
}

export default App
