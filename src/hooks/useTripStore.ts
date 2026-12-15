import { useCallback, useEffect, useState } from 'react'
import { trip as seedTrip } from '../data/trip'
import type { Activity, ActivityDraft, MemoryPhoto, Trip } from '../types'

const TRIP_KEY = 'ninh-binh-trip:v3'
const MEMORY_KEY = 'ninh-binh-memory:v1'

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

function uid(prefix: string) {
  return `${prefix}-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 7)}`
}

export function useTripStore() {
  const [tripData, setTripData] = useState<Trip>(() => loadTrip())
  const [photos, setPhotos] = useState<MemoryPhoto[]>(() => loadPhotos())

  useEffect(() => {
    localStorage.setItem(TRIP_KEY, JSON.stringify(tripData))
  }, [tripData])

  useEffect(() => {
    localStorage.setItem(MEMORY_KEY, JSON.stringify(photos))
  }, [photos])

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

  const resetTrip = useCallback(() => {
    setTripData(structuredClone(seedTrip))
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
    addActivity,
    updateActivity,
    deleteActivity,
    resetTrip,
    addPhoto,
    updatePhoto,
    deletePhoto,
  }
}
