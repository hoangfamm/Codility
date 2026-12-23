import { useCallback, useEffect, useMemo, useState } from 'react'
import {
  appliesToFromActivity,
  buildExpensesFromTrip,
  categoryFromActivity,
  normalizeExpenses,
  syncActivityCostsFromExpenses,
} from '../data/expenses'
import { seedNotes } from '../data/notes'
import { trip as seedTrip } from '../data/trip'
import type {
  Activity,
  ActivityDraft,
  ExpenseDraft,
  ExpenseItem,
  MemoryPhoto,
  NoteItem,
  Trip,
  TripMetaDraft,
  TripRouteDraft,
} from '../types'

/** Keys ổn định — không bump khi deploy để giữ data người dùng */
const TRIP_KEY = 'ninh-binh-trip'
const MEMORY_KEY = 'ninh-binh-memory'
const EXPENSE_KEY = 'ninh-binh-expenses'
const NOTES_KEY = 'ninh-binh-notes'

const TRIP_LEGACY = ['ninh-binh-trip:v6', 'ninh-binh-trip:v5', 'ninh-binh-trip:v4']
const EXPENSE_LEGACY = [
  'ninh-binh-expenses:v3',
  'ninh-binh-expenses:v2',
  'ninh-binh-expenses:v1',
]
const MEMORY_LEGACY = ['ninh-binh-memory:v1']

function uid(prefix: string) {
  return `${prefix}-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 7)}`
}

function readJson<T>(key: string): T | null {
  try {
    const raw = localStorage.getItem(key)
    if (!raw) return null
    return JSON.parse(raw) as T
  } catch {
    return null
  }
}

function loadFirst<T>(primary: string, legacy: string[]): T | null {
  const current = readJson<T>(primary)
  if (current) return current
  for (const key of legacy) {
    const found = readJson<T>(key)
    if (found) {
      // Migrate sang key ổn định, không đụng seed
      try {
        localStorage.setItem(primary, JSON.stringify(found))
      } catch {
        /* ignore */
      }
      return found
    }
  }
  return null
}

function loadTrip(): Trip {
  const parsed = loadFirst<Trip>(TRIP_KEY, TRIP_LEGACY)
  if (parsed) {
    if (!parsed.travelers) {
      parsed.travelers = 2
      parsed.travelerNames = seedTrip.travelerNames
    }
    if (!parsed.route?.length) parsed.route = structuredClone(seedTrip.route)
    if (!parsed.flightSummary) parsed.flightSummary = seedTrip.flightSummary
    if (!parsed.staySummary) parsed.staySummary = seedTrip.staySummary
    return parsed
  }
  return structuredClone(seedTrip)
}

function loadPhotos(): MemoryPhoto[] {
  return loadFirst<MemoryPhoto[]>(MEMORY_KEY, MEMORY_LEGACY) ?? []
}

function loadExpenses(tripData: Trip): ExpenseItem[] {
  const loaded =
    loadFirst<ExpenseItem[]>(EXPENSE_KEY, EXPENSE_LEGACY) ??
    buildExpensesFromTrip(tripData)
  return normalizeExpenses(loaded)
}

function loadNotes(): NoteItem[] {
  return loadFirst<NoteItem[]>(NOTES_KEY, []) ?? structuredClone(seedNotes)
}

function applyExpenseSumToTrip(
  tripData: Trip,
  expenses: ExpenseItem[],
): Trip {
  return syncActivityCostsFromExpenses(tripData, expenses)
}

export function useTripStore() {
  const [tripData, setTripData] = useState<Trip>(() => {
    const t = loadTrip()
    const ex = loadExpenses(t)
    return applyExpenseSumToTrip(t, ex)
  })
  const [photos, setPhotos] = useState<MemoryPhoto[]>(() => loadPhotos())
  const [expenses, setExpenses] = useState<ExpenseItem[]>(() =>
    loadExpenses(loadTrip()),
  )
  const [notes, setNotes] = useState<NoteItem[]>(() => loadNotes())

  useEffect(() => {
    localStorage.setItem(TRIP_KEY, JSON.stringify(tripData))
  }, [tripData])

  useEffect(() => {
    localStorage.setItem(MEMORY_KEY, JSON.stringify(photos))
  }, [photos])

  useEffect(() => {
    localStorage.setItem(EXPENSE_KEY, JSON.stringify(expenses))
  }, [expenses])

  useEffect(() => {
    localStorage.setItem(NOTES_KEY, JSON.stringify(notes))
  }, [notes])

  const activityCount = tripData.days.reduce(
    (sum, d) => sum + d.activities.length,
    0,
  )

  const money = useMemo(() => {
    const total = expenses.reduce((s, e) => s + e.amount, 0)
    const paid = expenses.filter((e) => e.paid).reduce((s, e) => s + e.amount, 0)
    const itineraryTotal = tripData.days.reduce(
      (sum, d) => sum + d.activities.reduce((s, a) => s + (a.cost ?? 0), 0),
      0,
    )
    const linkedTotal = expenses
      .filter((e) => e.activityId)
      .reduce((s, e) => s + e.amount, 0)
    const travelers = tripData.travelers || 2
    return {
      total,
      paid,
      unpaid: total - paid,
      itineraryTotal,
      linkedTotal,
      inSync: itineraryTotal === linkedTotal,
      perPerson: Math.round(total / travelers),
      perPersonPaid: Math.round(paid / travelers),
      travelers,
    }
  }, [expenses, tripData])

  const setExpensesAndSyncTrip = useCallback(
    (updater: (prev: ExpenseItem[]) => ExpenseItem[]) => {
      setExpenses((prev) => {
        const next = updater(prev)
        setTripData((trip) => applyExpenseSumToTrip(trip, next))
        return next
      })
    },
    [],
  )

  const addActivity = useCallback((dayId: string, draft: ActivityDraft) => {
    const activityId = uid('act')
    const amount = Number(draft.cost) || 0
    const activity: Activity = {
      ...draft,
      id: activityId,
      cost: amount,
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

    if (amount > 0) {
      const expense: ExpenseItem = {
        id: uid('exp'),
        title: activity.title,
        detail: [dayId, activity.address].filter(Boolean).join(' · '),
        amount,
        category: categoryFromActivity(activity),
        paid:
          activity.transportMode === 'flight' || activity.type === 'hotel',
        appliesTo: appliesToFromActivity(activity),
        activityId,
        dayId,
      }
      setExpenses((prev) => [...prev, expense])
    }
  }, [])

  const updateActivity = useCallback(
    (dayId: string, activityId: string, draft: ActivityDraft) => {
      const amount = Number(draft.cost) || 0

      setExpenses((prev) => {
        const linked = prev.filter((e) => e.activityId === activityId)
        const others = prev.filter((e) => e.activityId !== activityId)
        let next = prev

        if (linked.length === 0) {
          if (amount > 0) {
            const activityLike = { ...draft, id: activityId } as Activity
            next = [
              ...others,
              {
                id: uid('exp'),
                title: draft.title,
                detail: draft.address || '',
                amount,
                category: categoryFromActivity(activityLike),
                paid:
                  draft.transportMode === 'flight' || draft.type === 'hotel',
                appliesTo: appliesToFromActivity(activityLike),
                activityId,
                dayId,
              },
            ]
          }
        } else if (linked.length === 1) {
          next =
            amount <= 0
              ? others
              : [
                  ...others,
                  {
                    ...linked[0],
                    title: draft.title || linked[0].title,
                    detail: draft.address || linked[0].detail,
                    amount,
                  },
                ]
        }
        // linked.length > 1 (2 vé cùng chuyến): giữ nguyên từng khoản tiền,
        // chỉ sync lại total lên activity bên dưới.

        const sum = next
          .filter((e) => e.activityId === activityId)
          .reduce((s, e) => s + e.amount, 0)

        setTripData((prevTrip) => ({
          ...prevTrip,
          days: prevTrip.days.map((day) =>
            day.id === dayId
              ? {
                  ...day,
                  activities: day.activities
                    .map((a) =>
                      a.id === activityId
                        ? {
                            ...draft,
                            id: activityId,
                            cost: linked.length > 1 ? sum : amount,
                          }
                      : a,
                    )
                    .sort((a, b) => a.startTime.localeCompare(b.startTime)),
                }
              : day,
          ),
        }))

        return next
      })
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
    setExpenses((prev) => prev.filter((e) => e.activityId !== activityId))
  }, [])

  const addExpense = useCallback((draft: ExpenseDraft) => {
    const item: ExpenseItem = {
      ...draft,
      id: uid('exp'),
      title: draft.title.trim(),
      detail: draft.detail.trim(),
      amount: Number(draft.amount) || 0,
      appliesTo: draft.appliesTo ?? 'group',
    }
    setExpensesAndSyncTrip((prev) => [...prev, item])
  }, [setExpensesAndSyncTrip])

  const updateExpense = useCallback(
    (id: string, draft: ExpenseDraft) => {
      setExpensesAndSyncTrip((prev) =>
        prev.map((item) =>
          item.id === id
            ? {
                ...item,
                ...draft,
                id,
                title: draft.title.trim(),
                detail: draft.detail.trim(),
                amount: Number(draft.amount) || 0,
                // giữ liên kết activity trừ khi form xoá
                activityId: draft.activityId ?? item.activityId,
                dayId: draft.dayId ?? item.dayId,
              }
            : item,
        ),
      )
    },
    [setExpensesAndSyncTrip],
  )

  const deleteExpense = useCallback(
    (id: string) => {
      setExpensesAndSyncTrip((prev) => prev.filter((item) => item.id !== id))
    },
    [setExpensesAndSyncTrip],
  )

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

  const addNote = useCallback((title: string, body: string) => {
    setNotes((prev) => [
      ...prev,
      { id: uid('note'), title, body },
    ])
  }, [])

  const updateNote = useCallback((id: string, title: string, body: string) => {
    setNotes((prev) =>
      prev.map((n) => (n.id === id ? { ...n, title, body } : n)),
    )
  }, [])

  const deleteNote = useCallback((id: string) => {
    setNotes((prev) => prev.filter((n) => n.id !== id))
  }, [])

  /** Chỉ sync số tiền lịch ↔ expense hiện có — không ghi đè data bằng seed */
  const resyncMoney = useCallback(() => {
    setTripData((trip) => applyExpenseSumToTrip(trip, expenses))
  }, [expenses])

  const updateTripMeta = useCallback((draft: TripMetaDraft) => {
    setTripData((prev) => ({
      ...prev,
      title: draft.title,
      subtitle: draft.subtitle,
      travelers: draft.travelers,
      travelerNames: draft.travelerNames,
    }))
  }, [])

  const updateTripRoute = useCallback((draft: TripRouteDraft) => {
    setTripData((prev) => ({
      ...prev,
      route: draft.route,
      flightSummary: draft.flightSummary,
      staySummary: draft.staySummary,
      subtitle: draft.route.map((s) => s.label).join(' → '),
    }))
  }, [])

  return {
    tripData,
    activityCount,
    photos,
    expenses,
    notes,
    money,
    addActivity,
    updateActivity,
    deleteActivity,
    addExpense,
    updateExpense,
    deleteExpense,
    addPhoto,
    updatePhoto,
    deletePhoto,
    addNote,
    updateNote,
    deleteNote,
    resyncMoney,
    updateTripMeta,
    updateTripRoute,
  }
}
