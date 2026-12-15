import { useCallback, useEffect, useState } from 'react'
import { seedExpenses } from '../data/expenses'
import { trip as seedTrip } from '../data/trip'
import type {
  Activity,
  ActivityDraft,
  ExpenseDraft,
  ExpenseItem,
  MemoryPhoto,
  Trip,
} from '../types'

const TRIP_KEY = 'ninh-binh-trip:v5'
const MEMORY_KEY = 'ninh-binh-memory:v1'
const EXPENSE_KEY = 'ninh-binh-expenses:v2'

function loadTrip(): Trip {
  try {
    const raw = localStorage.getItem(TRIP_KEY)
    if (raw) return JSON.parse(raw) as Trip
  } catch {
    /* ignore */
  }
  return structuredClone(seedTrip)
}

function loadPhotos(): MemoryPhoto[] {
  try {
    const raw = localStorage.getItem(MEMORY_KEY)
    if (raw) return JSON.parse(raw) as MemoryPhoto[]
  } catch {
    /* ignore */
  }
  return []
}

function loadExpenses(): ExpenseItem[] {
  try {
    const raw = localStorage.getItem(EXPENSE_KEY)
    if (raw) return JSON.parse(raw) as ExpenseItem[]
  } catch {
    /* ignore */
  }
  return structuredClone(seedExpenses)
}

function uid(prefix: string) {
  return `${prefix}-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 7)}`
}

export function useTripStore() {
  const [tripData, setTripData] = useState<Trip>(() => loadTrip())
  const [photos, setPhotos] = useState<MemoryPhoto[]>(() => loadPhotos())
  const [expenses, setExpenses] = useState<ExpenseItem[]>(() => loadExpenses())

  useEffect(() => {
    localStorage.setItem(TRIP_KEY, JSON.stringify(tripData))
  }, [tripData])

  useEffect(() => {
    localStorage.setItem(MEMORY_KEY, JSON.stringify(photos))
  }, [photos])

  useEffect(() => {
    localStorage.setItem(EXPENSE_KEY, JSON.stringify(expenses))
  }, [expenses])

  const activityCount = tripData.days.reduce(
    (sum, d) => sum + d.activities.length,
    0,
  )

  const addActivity = useCallback((dayId: string, draft: ActivityDraft) => {
    const activity: Activity = {
      ...draft,
      id: uid('act'),
    }
    setTripData((prev) => ({
      ...prev,
      days: prev.days.map((day) =>
        day.id === dayId
          ? {
              ...day,
              activities: [...day.activities, activity].sort((a, b) =>
                a.startTime.localeCompare(b.startTime),
              ),
            }
          : day,
      ),
    }))
  }, [])

  const updateActivity = useCallback(
    (dayId: string, activityId: string, draft: ActivityDraft) => {
      setTripData((prev) => ({
        ...prev,
        days: prev.days.map((day) =>
          day.id === dayId
            ? {
                ...day,
                activities: day.activities
                  .map((a) =>
                    a.id === activityId ? { ...draft, id: activityId } : a,
                  )
                  .sort((a, b) => a.startTime.localeCompare(b.startTime)),
              }
            : day,
        ),
      }))
    },
    [],
  )

  const deleteActivity = useCallback((dayId: string, activityId: string) => {
    setTripData((prev) => ({
      ...prev,
      days: prev.days.map((day) =>
        day.id === dayId
          ? {
              ...day,
              activities: day.activities.filter((a) => a.id !== activityId),
            }
          : day,
      ),
    }))
  }, [])

  const addExpense = useCallback((draft: ExpenseDraft) => {
    setExpenses((prev) => [
      ...prev,
      {
        ...draft,
        id: uid('exp'),
        title: draft.title.trim(),
        detail: draft.detail.trim(),
        amount: Number(draft.amount) || 0,
      },
    ])
  }, [])

  const updateExpense = useCallback((id: string, draft: ExpenseDraft) => {
    setExpenses((prev) =>
      prev.map((item) =>
        item.id === id
          ? {
              ...draft,
              id,
              title: draft.title.trim(),
              detail: draft.detail.trim(),
              amount: Number(draft.amount) || 0,
            }
          : item,
      ),
    )
  }, [])

  const deleteExpense = useCallback((id: string) => {
    setExpenses((prev) => prev.filter((item) => item.id !== id))
  }, [])

  const addPhoto = useCallback((dataUrl: string, caption: string) => {
    setPhotos((prev) => [
      {
        id: uid('photo'),
        dataUrl,
        caption,
        createdAt: new Date().toISOString(),
      },
      ...prev,
    ])
  }, [])

  const updatePhoto = useCallback((id: string, caption: string) => {
    setPhotos((prev) =>
      prev.map((p) => (p.id === id ? { ...p, caption } : p)),
    )
  }, [])

  const deletePhoto = useCallback((id: string) => {
    setPhotos((prev) => prev.filter((p) => p.id !== id))
  }, [])

  return {
    tripData,
    activityCount,
    photos,
    expenses,
    addActivity,
    updateActivity,
    deleteActivity,
    addExpense,
    updateExpense,
    deleteExpense,
    addPhoto,
    updatePhoto,
    deletePhoto,
  }
}
