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
  /** Số thực tế — đồng bộ với tổng amount các expense liên kết */
  cost?: number
  /** Số dự tính ban đầu — đồng bộ với tổng estimateAmount các expense liên kết */
  estimateCost?: number
  /** true khi mọi khoản gắn với điểm này đã trả */
  paid?: boolean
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

/** Còn dùng khi đọc data cũ: estimate từng là một trạng thái */
export type PayStatus = 'estimate' | 'unpaid' | 'paid'

export interface ExpenseItem {
  id: string
  title: string
  detail: string
  /** Số thực tế của dòng này */
  amount: number
  /** Số dự tính ban đầu, giữ nguyên để so với thực tế sau này */
  estimateAmount?: number
  category: ExpenseCategory
  /** true = tiền đã thanh toán */
  paid: boolean
  /** Data cũ: estimate | unpaid | paid */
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
