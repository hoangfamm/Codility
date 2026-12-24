export type TransportMode =
  | 'car'
  | 'motorbike'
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
  /** Id quán / điểm đi chơi trong catalog, nếu chọn từ dropdown */
  placeId?: string
  note?: string
  /** Số tiền hiển thị — luôn đồng bộ với tổng các expense liên kết */
  cost?: number
  /** Trạng thái tiền, đồng bộ từ khoản chi gắn với điểm này */
  payStatus?: PayStatus
  distanceFromPrevious?: string
  transportMode?: TransportMode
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

export interface RouteStop {
  id: string
  label: string
  hint: string
}

export interface Trip {
  id: string
  title: string
  subtitle: string
  dateRange: string
  durationLabel: string
  /** Số người đi — dùng chia bill */
  travelers: number
  travelerNames: string[]
  heroImage: string
  heroCredit: string
  days: TripDay[]
  route: RouteStop[]
  flightSummary: string
  staySummary: string
  /** Phiên bản migrate tiền — tăng khi cần sửa data dùng chung một lần */
  moneySchema?: number
}

export interface MemoryPhoto {
  id: string
  dataUrl: string
  caption: string
  createdAt: string
}

export interface NoteItem {
  id: string
  title: string
  body: string
}

export type ExpenseCategory =
  | 'flight'
  | 'hotel'
  | 'transport'
  | 'food'
  | 'ticket'
  | 'other'

/** Khoản chi áp dụng cho 1 người hay cả đoàn */
export type ExpenseAppliesTo = 'one' | 'group'

/** Dự tính | đã chốt chưa trả | đã trả */
export type PayStatus = 'estimate' | 'unpaid' | 'paid'

export interface ExpenseItem {
  id: string
  title: string
  detail: string
  /** Số tiền thực chi (tổng của dòng này) */
  amount: number
  category: ExpenseCategory
  /** true = tiền đã thanh toán */
  paid: boolean
  /** Dự tính | chưa trả | đã trả */
  status?: PayStatus
  /** 1 người | cả đoàn */
  appliesTo: ExpenseAppliesTo
  /** Liên kết với hoạt động trên lịch trình (nếu có) */
  activityId?: string
  dayId?: string
}

export interface TripMetaDraft {
  title: string
  subtitle: string
  travelers: number
  travelerNames: string[]
}

export interface TripRouteDraft {
  route: RouteStop[]
  flightSummary: string
  staySummary: string
}

export type ActivityDraft = Omit<Activity, 'id'> & { id?: string }
export type ExpenseDraft = Omit<ExpenseItem, 'id'> & { id?: string }
