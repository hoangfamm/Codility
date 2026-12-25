import { buildExpensesFromTrip, migrateMoney } from './expenses'
import { seedNotes } from './notes'
import { trip as seedTrip } from './trip'
import type { ExpenseItem, MemoryPhoto, NoteItem, Trip } from '../types'

export const SYNC_META_KEY = 'ninh-binh-sync'

export type SyncStatus = 'loading' | 'saving' | 'saved' | 'offline'

export interface TripBundle {
  trip: Trip
  expenses: ExpenseItem[]
  notes: NoteItem[]
  photos: MemoryPhoto[]
}

export interface RemoteState extends TripBundle {
  revision: number
  updatedAt: number
}

export interface SyncMeta {
  revision: number
  updatedAt: number
}

export function readSyncMeta(): SyncMeta {
  try {
    const raw = localStorage.getItem(SYNC_META_KEY)
    if (!raw) return { revision: 0, updatedAt: 0 }
    const parsed = JSON.parse(raw) as SyncMeta
    return {
      revision: Number(parsed.revision) || 0,
      updatedAt: Number(parsed.updatedAt) || 0,
    }
  } catch {
    return { revision: 0, updatedAt: 0 }
  }
}

export function writeSyncMeta(meta: SyncMeta) {
  localStorage.setItem(SYNC_META_KEY, JSON.stringify(meta))
}

function fingerprint(bundle: TripBundle) {
  return JSON.stringify({
    title: bundle.trip.title,
    travelers: bundle.trip.travelers,
    travelerNames: bundle.trip.travelerNames,
    days: bundle.trip.days,
    route: bundle.trip.route,
    expenses: bundle.expenses.map((item) => ({
      id: item.id,
      title: item.title,
      amount: item.amount,
      paid: item.paid,
    })),
    notes: bundle.notes,
  })
}

function comparable(bundle: TripBundle): TripBundle {
  const migrated = migrateMoney(bundle.trip, bundle.expenses)
  return {
    trip: migrated.trip,
    expenses: migrated.expenses,
    notes: bundle.notes,
    photos: bundle.photos,
  }
}

export function looksLikeSeed(bundle: TripBundle) {
  const seed: TripBundle = {
    trip: seedTrip,
    expenses: buildExpensesFromTrip(seedTrip),
    notes: seedNotes,
    photos: [],
  }
  // So sánh sau migrate: bản seed vừa gắn trạng thái vẫn là seed,
  // không được đẩy đè data dùng chung.
  return fingerprint(comparable(bundle)) === fingerprint(comparable(seed))
}

function apiUrl(path: string) {
  const base = import.meta.env.VITE_API_BASE?.replace(/\/$/, '') ?? ''
  return `${base}${path}`
}

export async function fetchRemoteState(): Promise<RemoteState | null> {
  const response = await fetch(apiUrl('/api/state'), { cache: 'no-store' })
  if (response.status === 404) return null
  if (!response.ok) throw new Error('Không đọc được dữ liệu chung')
  return (await response.json()) as RemoteState
}

export async function pushRemoteState(
  baseRevision: number,
  updatedAt: number,
  bundle: TripBundle,
): Promise<{ conflict: boolean; state: RemoteState }> {
  const response = await fetch(apiUrl('/api/state'), {
    method: 'PUT',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ baseRevision, updatedAt, ...bundle }),
  })
  const state = (await response.json()) as RemoteState
  if (response.status === 409) return { conflict: true, state }
  if (!response.ok) throw new Error('Không lưu được dữ liệu chung')
  return { conflict: false, state }
}
