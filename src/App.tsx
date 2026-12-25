import { useEffect, useRef, useState } from 'react'
import { ActivityForm } from './components/ActivityForm'
import { BottomNav } from './components/BottomNav'
import { DayPicker } from './components/DayPicker'
import { ExpenseForm } from './components/ExpenseForm'
import { Expenses } from './components/Expenses'
import { Fab } from './components/Fab'
import { Header } from './components/Header'
import { Notes } from './components/Notes'
import { RouteForm } from './components/RouteForm'
import { Timeline } from './components/Timeline'
import { TripMetaForm } from './components/TripMetaForm'
import { TripOverview } from './components/TripOverview'
import { useTripStore } from './hooks/useTripStore'
import type {
  Activity,
  ActivityDraft,
  ExpenseDraft,
  ExpenseItem,
  TripMetaDraft,
  TripRouteDraft,
} from './types'
import './App.css'

function App() {
  const {
    tripData,
    activityCount,
    expenses,
    notes,
    money,
    syncStatus,
    addActivity,
    updateActivity,
    deleteActivity,
    addExpense,
    updateExpense,
    deleteExpense,
    setExpensePaid,
    setActivityPaid,
    addNote,
    updateNote,
    deleteNote,
    resyncMoney,
    updateTripMeta,
    updateTripRoute,
  } = useTripStore()

  const [activeTab, setActiveTab] = useState('itinerary')
  const [selectedDayId, setSelectedDayId] = useState(tripData.days[0].id)

  const [activityFormOpen, setActivityFormOpen] = useState(false)
  const [editingActivity, setEditingActivity] = useState<Activity | null>(null)

  const [expenseFormOpen, setExpenseFormOpen] = useState(false)
  const [editingExpense, setEditingExpense] = useState<ExpenseItem | null>(null)
  const [metaFormOpen, setMetaFormOpen] = useState(false)
  const [routeFormOpen, setRouteFormOpen] = useState(false)
  const mainRef = useRef<HTMLElement>(null)

  useEffect(() => {
    mainRef.current?.scrollTo({ top: 0 })
  }, [activeTab, selectedDayId])

  const selectedDay =
    tripData.days.find((d) => d.id === selectedDayId) ?? tripData.days[0]

  const openCreateActivity = () => {
    setEditingActivity(null)
    setActivityFormOpen(true)
  }

  const openEditActivity = (activity: Activity) => {
    setEditingActivity(activity)
    setActivityFormOpen(true)
  }

  const handleActivitySubmit = (draft: ActivityDraft) => {
    if (editingActivity) {
      updateActivity(selectedDay.id, editingActivity.id, draft)
    } else {
      addActivity(selectedDay.id, draft)
    }
    setActivityFormOpen(false)
    setEditingActivity(null)
  }

  const handleActivityDelete = (activity: Activity) => {
    if (confirm(`Xóa “${activity.title}”?`)) {
      deleteActivity(selectedDay.id, activity.id)
    }
  }

  const openCreateExpense = () => {
    setEditingExpense(null)
    setExpenseFormOpen(true)
  }

  const openEditExpense = (item: ExpenseItem) => {
    setEditingExpense(item)
    setExpenseFormOpen(true)
  }

  const handleExpenseSubmit = (draft: ExpenseDraft) => {
    if (editingExpense) {
      updateExpense(editingExpense.id, draft)
    } else {
      addExpense(draft)
    }
    setExpenseFormOpen(false)
    setEditingExpense(null)
  }

  const handleExpenseDelete = (item: ExpenseItem) => {
    if (confirm(`Xóa khoản “${item.title}”?`)) {
      deleteExpense(item.id)
    }
  }

  const handleMetaSubmit = (draft: TripMetaDraft) => {
    updateTripMeta(draft)
    setMetaFormOpen(false)
  }

  const handleRouteSubmit = (draft: TripRouteDraft) => {
    updateTripRoute(draft)
    setRouteFormOpen(false)
  }

  const showFab = activeTab === 'itinerary' || activeTab === 'expenses'

  return (
    <div className="app-shell">
      <div className="phone-frame">
        <Header
          trip={tripData}
          activityCount={activityCount}
          activeTab={activeTab}
          syncStatus={syncStatus}
          onTabChange={setActiveTab}
          onEditMeta={() => setMetaFormOpen(true)}
        />

        <main className="main-panel" ref={mainRef}>
          {activeTab === 'itinerary' && (
            <>
              <TripOverview
                trip={tripData}
                paid={money.paid}
                actual={money.actual}
                estimate={money.estimate}
                unpaid={money.unpaid}
                onEdit={() => setRouteFormOpen(true)}
              />
              <DayPicker
                days={tripData.days}
                selectedId={selectedDayId}
                onSelect={setSelectedDayId}
              />
              <p className="day-theme">{selectedDay.theme}</p>
              <Timeline
                day={selectedDay}
                onEdit={openEditActivity}
                onDelete={handleActivityDelete}
                onTogglePaid={(activity, paid) => setActivityPaid(activity.id, paid)}
              />
            </>
          )}
          {activeTab === 'expenses' && (
            <Expenses
              expenses={expenses}
              money={money}
              onEdit={openEditExpense}
              onDelete={handleExpenseDelete}
              onTogglePaid={(item, paid) => setExpensePaid(item.id, paid)}
              onReset={resyncMoney}
            />
          )}
          {activeTab === 'notes' && (
            <Notes
              notes={notes}
              onAdd={addNote}
              onUpdate={updateNote}
              onDelete={deleteNote}
            />
          )}
        </main>

        {showFab && (
          <Fab
            onAdd={
              activeTab === 'expenses' ? openCreateExpense : openCreateActivity
            }
          />
        )}

        <ActivityForm
          open={activityFormOpen}
          mode={editingActivity ? 'edit' : 'create'}
          initial={editingActivity}
          linkedExpenseCount={
            editingActivity
              ? expenses.filter((item) => item.activityId === editingActivity.id)
                  .length
              : 0
          }
          onClose={() => {
            setActivityFormOpen(false)
            setEditingActivity(null)
          }}
          onSubmit={handleActivitySubmit}
        />

        <ExpenseForm
          open={expenseFormOpen}
          mode={editingExpense ? 'edit' : 'create'}
          initial={editingExpense}
          onClose={() => {
            setExpenseFormOpen(false)
            setEditingExpense(null)
          }}
          onSubmit={handleExpenseSubmit}
        />

        <TripMetaForm
          open={metaFormOpen}
          trip={tripData}
          onClose={() => setMetaFormOpen(false)}
          onSubmit={handleMetaSubmit}
        />

        <RouteForm
          open={routeFormOpen}
          trip={tripData}
          onClose={() => setRouteFormOpen(false)}
          onSubmit={handleRouteSubmit}
        />

        <BottomNav activeTab={activeTab} onTabChange={setActiveTab} />
      </div>
    </div>
  )
}

export default App
