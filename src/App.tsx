import { useState } from 'react'
import { ActivityForm } from './components/ActivityForm'
import { DayPicker } from './components/DayPicker'
import { Expenses } from './components/Expenses'
import { Fab } from './components/Fab'
import { Header } from './components/Header'
import { Memory } from './components/Memory'
import { Notes } from './components/Notes'
import { Timeline } from './components/Timeline'
import { useTripStore } from './hooks/useTripStore'
import type { Activity, ActivityDraft } from './types'
import './App.css'

function App() {
  const {
    tripData,
    activityCount,
    photos,
    addActivity,
    updateActivity,
    deleteActivity,
    addPhoto,
    updatePhoto,
    deletePhoto,
  } = useTripStore()

  const [activeTab, setActiveTab] = useState('itinerary')
  const [selectedDayId, setSelectedDayId] = useState(tripData.days[0].id)
  const [formOpen, setFormOpen] = useState(false)
  const [editing, setEditing] = useState<Activity | null>(null)

  const selectedDay =
    tripData.days.find((d) => d.id === selectedDayId) ?? tripData.days[0]

  const openCreate = () => {
    setEditing(null)
    setFormOpen(true)
  }

  const openEdit = (activity: Activity) => {
    setEditing(activity)
    setFormOpen(true)
  }

  const handleSubmit = (draft: ActivityDraft) => {
    if (editing) {
      updateActivity(selectedDay.id, editing.id, draft)
    } else {
      addActivity(selectedDay.id, draft)
    }
    setFormOpen(false)
    setEditing(null)
  }

  const handleDelete = (activity: Activity) => {
    if (confirm(`Xóa “${activity.title}”?`)) {
      deleteActivity(selectedDay.id, activity.id)
    }
  }

  return (
    <div className="app-shell">
      <div className="phone-frame">
        <Header
          trip={tripData}
          activityCount={activityCount}
          activeTab={activeTab}
          onTabChange={setActiveTab}
        />

        <main className="main-panel">
          {activeTab === 'itinerary' && (
            <>
              <p className="trip-blurb">{tripData.subtitle}</p>
              <DayPicker
                days={tripData.days}
                selectedId={selectedDayId}
                onSelect={setSelectedDayId}
              />
              <p className="day-theme">{selectedDay.theme}</p>
              <Timeline
                day={selectedDay}
                onEdit={openEdit}
                onDelete={handleDelete}
              />
            </>
          )}
          {activeTab === 'expenses' && <Expenses tripData={tripData} />}
          {activeTab === 'memory' && (
            <Memory
              photos={photos}
              onAdd={addPhoto}
              onUpdate={updatePhoto}
              onDelete={deletePhoto}
            />
          )}
          {activeTab === 'notes' && <Notes />}
        </main>

        {activeTab === 'itinerary' && <Fab onAdd={openCreate} />}

        <ActivityForm
          open={formOpen}
          mode={editing ? 'edit' : 'create'}
          initial={editing}
          onClose={() => {
            setFormOpen(false)
            setEditing(null)
          }}
          onSubmit={handleSubmit}
        />
      </div>
    </div>
  )
}

export default App
