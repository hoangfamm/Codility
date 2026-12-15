export type TransportMode =
  | 'car'
  | 'walk'
  | 'boat'
  | 'bike'
  | 'bus'
  | 'flight'
  | 'none'

export type ActivityType =
  | 'transport'
  | 'food'
  | 'sight'
  | 'hotel'
  | 'activity'
  | 'shopping'

export interface Activity {
  id: string
  startTime: string
  endTime: string
  type: ActivityType
  title: string
  address: string
  note?: string
  cost?: number
  distanceFromPrevious?: string
  transportMode?: TransportMode
  /** Chi tiết vé máy bay */
  airline?: string
  flightNumber?: string
  bookingCode?: string
  passengers?: string[]
  cabinClass?: string
}

export interface TripDay {
  id: string
  date: string
  label: string
  weekday: string
  theme: string
  activities: Activity[]
}

export interface Trip {
  id: string
  title: string
  subtitle: string
  dateRange: string
  durationLabel: string
  heroImage: string
  heroCredit: string
  days: TripDay[]
}

export interface MemoryPhoto {
  id: string
  dataUrl: string
  caption: string
  createdAt: string
}

export type ExpenseCategory =
  | 'flight'
  | 'hotel'
  | 'transport'
  | 'food'
  | 'ticket'
  | 'other'

export interface ExpenseItem {
  id: string
  title: string
  detail: string
  amount: number
  category: ExpenseCategory
  /** true = đã thanh toán / đã chốt */
  paid: boolean
}

export type ActivityDraft = Omit<Activity, 'id'> & { id?: string }
export type ExpenseDraft = Omit<ExpenseItem, 'id'> & { id?: string }
