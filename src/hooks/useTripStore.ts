import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import {
  appliesToFromActivity,
  auditMoneyLink,
  buildExpensesFromTrip,
  categoryFromActivity,
  estimateOf,
  isPaid,
  migrateMoney,
  normalizeExpenses,
  syncTripFromExpenses,
} from '../data/expenses'
import { seedNotes } from '../data/notes'
import {
  fetchRemoteState,
  looksLikeSeed,
  pushRemoteState,
  readSyncMeta,
  writeSyncMeta,
  type RemoteState,
  type SyncStatus,
  type TripBundle,
} from '../data/sync'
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
  return (
    loadFirst<ExpenseItem[]>(EXPENSE_KEY, EXPENSE_LEGACY) ??
    buildExpensesFromTrip(tripData)
  )
}

function loadMoney(): { trip: Trip; expenses: ExpenseItem[] } {
  const trip = loadTrip()
  const migrated = migrateMoney(trip, loadExpenses(trip))
  return { trip: migrated.trip, expenses: migrated.expenses }
}

function loadNotes(): NoteItem[] {
  return loadFirst<NoteItem[]>(NOTES_KEY, []) ?? structuredClone(seedNotes)
}

function applyExpenseSumToTrip(tripData: Trip, expenses: ExpenseItem[]): Trip {
  return syncTripFromExpenses(tripData, expenses)
}

function draftPaid(draft: { paid?: boolean }): boolean {
  return draft.paid === true
}

export function useTripStore() {
  const [tripData, setTripData] = useState<Trip>(() => loadMoney().trip)
  const [photos, setPhotos] = useState<MemoryPhoto[]>(() => loadPhotos())
  const [expenses, setExpenses] = useState<ExpenseItem[]>(() => loadMoney().expenses)
  const [notes, setNotes] = useState<NoteItem[]>(() => loadNotes())
  const [syncStatus, setSyncStatus] = useState<SyncStatus>('loading')

  const bundleRef = useRef<TripBundle>({
    trip: tripData,
    expenses,
    notes,
    photos,
  })
  const revisionRef = useRef(readSyncMeta().revision)
  const updatedAtRef = useRef(readSyncMeta().updatedAt)
  const hydratedRef = useRef(false)
  const applyingRemoteRef = useRef(false)
  const saveTimerRef = useRef<number | null>(null)
  const saveChainRef = useRef(Promise.resolve())

  useEffect(() => {
    bundleRef.current = { trip: tripData, expenses, notes, photos }
  }, [tripData, expenses, notes, photos])

  const applyRemote = useCallback((remote: RemoteState) => {
    const migrated = migrateMoney(remote.trip, remote.expenses)
    // Nếu migrate đổi data, để effect lưu đẩy bản đã gắn trạng thái lên server.
    applyingRemoteRef.current = !migrated.changed
    setTripData(migrated.trip)
    setExpenses(migrated.expenses)
    setNotes(remote.notes)
    setPhotos(remote.photos ?? [])
    revisionRef.current = remote.revision
    updatedAtRef.current = remote.updatedAt
    writeSyncMeta({ revision: remote.revision, updatedAt: remote.updatedAt })
  }, [])

  const pushLocal = useCallback(async (updatedAt: number) => {
    const result = await pushRemoteState(
      revisionRef.current,
      updatedAt,
      bundleRef.current,
    )
    if (result.conflict && result.state.updatedAt >= updatedAt) {
      applyRemote(result.state)
      return
    }
    if (result.conflict) {
      revisionRef.current = result.state.revision
      const retry = await pushRemoteState(
        revisionRef.current,
        updatedAt,
        bundleRef.current,
      )
      if (retry.conflict) {
        applyRemote(retry.state)
        return
      }
      revisionRef.current = retry.state.revision
      updatedAtRef.current = retry.state.updatedAt
      writeSyncMeta({
        revision: retry.state.revision,
        updatedAt: retry.state.updatedAt,
      })
      return
    }
    revisionRef.current = result.state.revision
    updatedAtRef.current = result.state.updatedAt
    writeSyncMeta({
      revision: result.state.revision,
      updatedAt: result.state.updatedAt,
    })
  }, [applyRemote])

  useEffect(() => {
    let cancelled = false

    const boot = async () => {
      try {
        const remote = await fetchRemoteState()
        if (cancelled) return
        const local = bundleRef.current
        const localMeta = readSyncMeta()
        const localEdited = !looksLikeSeed(local)
        const localUpdatedAt =
          localMeta.updatedAt || (localEdited ? Date.now() : 0)

        if (!remote) {
          updatedAtRef.current = localUpdatedAt || Date.now()
          await pushLocal(updatedAtRef.current)
        } else if (localUpdatedAt > remote.updatedAt) {
          revisionRef.current = remote.revision
          updatedAtRef.current = localUpdatedAt
          await pushLocal(localUpdatedAt)
        } else {
          applyRemote(remote)
        }
        if (!cancelled) {
          hydratedRef.current = true
          setSyncStatus('saved')
        }
      } catch {
        if (!cancelled) {
          hydratedRef.current = true
          setSyncStatus('offline')
        }
      }
    }

    void boot()

    const pull = async () => {
      if (!hydratedRef.current || applyingRemoteRef.current) return
      if (saveTimerRef.current) return
      try {
        const remote = await fetchRemoteState()
        if (!remote || remote.revision === revisionRef.current) {
          setSyncStatus((prev) => (prev === 'offline' ? 'saved' : prev))
          return
        }
        if (remote.updatedAt >= updatedAtRef.current) applyRemote(remote)
        setSyncStatus('saved')
      } catch {
        setSyncStatus('offline')
      }
    }

    const timer = window.setInterval(() => {
      void pull()
    }, 4000)
    const onVisible = () => {
      if (document.visibilityState === 'visible') void pull()
    }
    document.addEventListener('visibilitychange', onVisible)
    window.addEventListener('focus', onVisible)

    return () => {
      cancelled = true
      window.clearInterval(timer)
      document.removeEventListener('visibilitychange', onVisible)
      window.removeEventListener('focus', onVisible)
    }
  }, [applyRemote, pushLocal])

  useEffect(() => {
    if (!hydratedRef.current) return
    if (applyingRemoteRef.current) {
      applyingRemoteRef.current = false
      return
    }
    setSyncStatus('saving')
    if (saveTimerRef.current) window.clearTimeout(saveTimerRef.current)
    saveTimerRef.current = window.setTimeout(() => {
      saveTimerRef.current = null
      const updatedAt = Date.now()
      updatedAtRef.current = updatedAt
      saveChainRef.current = saveChainRef.current
        .then(() => pushLocal(updatedAt))
        .then(() => setSyncStatus('saved'))
        .catch(() => setSyncStatus('offline'))
    }, 350)
  }, [tripData, expenses, notes, photos, pushLocal])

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
    const audit = auditMoneyLink(tripData, expenses)
    const actual = expenses.reduce((s, e) => s + (e.amount || 0), 0)
    const estimate = expenses.reduce((s, e) => s + estimateOf(e), 0)
    const paid = expenses
      .filter((e) => isPaid(e))
      .reduce((s, e) => s + (e.amount || 0), 0)
    const unpaid = expenses
      .filter((e) => !isPaid(e))
      .reduce((s, e) => s + (e.amount || 0), 0)
    const travelers = tripData.travelers || 2
    return {
      total: actual,
      actual,
      paid,
      unpaid,
      estimate,
      diff: actual - estimate,
      itineraryTotal: audit.itineraryTotal,
      linkedTotal: audit.linkedExpenseTotal,
      inSync: audit.ok,
      issues: audit.issues,
      perPerson: Math.round(actual / travelers),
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
    const estimateAmount = Number(draft.estimateCost) || 0
    const paid = draftPaid(draft)
    const activity: Activity = {
      ...draft,
      id: activityId,
      cost: amount,
      estimateCost: estimateAmount,
      paid: amount > 0 || estimateAmount > 0 ? paid : undefined,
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

    if (amount > 0 || estimateAmount > 0) {
      const expense: ExpenseItem = {
        id: uid('exp'),
        title: activity.title,
        detail: [dayId, activity.address].filter(Boolean).join(' · '),
        amount,
        estimateAmount,
        category: categoryFromActivity(activity),
        paid,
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
      const estimateAmount = Number(draft.estimateCost) || 0
      const paid = draftPaid(draft)

      setExpenses((prev) => {
        const linked = prev.filter((e) => e.activityId === activityId)
        const others = prev.filter((e) => e.activityId !== activityId)
        let next = prev

        if (linked.length === 0) {
          if (amount > 0 || estimateAmount > 0) {
            const activityLike = { ...draft, id: activityId } as Activity
            next = [
              ...others,
              {
                id: uid('exp'),
                title: draft.title,
                detail: draft.address || '',
                amount,
                estimateAmount,
                category: categoryFromActivity(activityLike),
                paid,
                appliesTo: appliesToFromActivity(activityLike),
                activityId,
                dayId,
              },
            ]
          }
        } else if (linked.length === 1) {
          next =
            amount <= 0 && estimateAmount <= 0
              ? others
              : [
                  ...others,
                  {
                    ...linked[0],
                    title: draft.title || linked[0].title,
                    detail: draft.address || linked[0].detail,
                    amount,
                    estimateAmount,
                    paid,
                  },
                ]
        } else {
          // 2 vé cùng chuyến: giữ từng số tiền, ghi nút đã trả xuống cả hai khoản.
          next = [
            ...others,
            ...linked.map((item) => ({
              ...item,
              paid,
            })),
          ]
        }

        const sum = next
          .filter((e) => e.activityId === activityId)
          .reduce((s, e) => s + e.amount, 0)
        const estimateSum = next
          .filter((e) => e.activityId === activityId)
          .reduce((s, e) => s + estimateOf(e), 0)
        const group = next.filter((e) => e.activityId === activityId)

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
                            estimateCost: linked.length > 1 ? estimateSum : estimateAmount,
                            paid: group.length > 0 ? paid : undefined,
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
      estimateAmount: Number(draft.estimateAmount) || 0,
      appliesTo: draft.appliesTo ?? 'group',
      paid: draftPaid(draft),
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
                estimateAmount: Number(draft.estimateAmount) || 0,
                paid: draftPaid(draft),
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

  const setExpensePaid = useCallback(
    (id: string, paid: boolean) => {
      setExpensesAndSyncTrip((prev) =>
        prev.map((item) => (item.id === id ? { ...item, paid } : item)),
      )
    },
    [setExpensesAndSyncTrip],
  )

  const setActivityPaid = useCallback((activityId: string, paid: boolean) => {
    setExpenses((prev) => {
      const next = prev.map((item) =>
        item.activityId === activityId ? { ...item, paid } : item,
      )
      setTripData((trip) => applyExpenseSumToTrip(trip, next))
      return next
    })
  }, [])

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

  /** Chỉ sync số tiền + trạng thái lịch ↔ expense — không ghi đè data bằng seed */
  const resyncMoney = useCallback(() => {
    setExpenses((prev) => {
      const next = normalizeExpenses(prev)
      setTripData((trip) => applyExpenseSumToTrip(trip, next))
      return next
    })
  }, [])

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
    syncStatus,
    addActivity,
    updateActivity,
    deleteActivity,
    addExpense,
    updateExpense,
    deleteExpense,
    setExpensePaid,
    setActivityPaid,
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
