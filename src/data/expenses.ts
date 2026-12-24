import type {
  Activity,
  ExpenseAppliesTo,
  ExpenseCategory,
  ExpenseItem,
  PayStatus,
  Trip,
} from '../types'
import { formatVnd, trip as seedTrip } from './trip'

export const MONEY_SCHEMA = 2
export const BUN_CHA_AMOUNT = 200_000

export const EXPENSE_CATEGORY_LABELS: Record<string, string> = {
  flight: 'Máy bay',
  hotel: 'Khách sạn',
  transport: 'Di chuyển',
  food: 'Ăn uống',
  ticket: 'Vé tham quan',
  other: 'Khác',
}

export const APPLIES_TO_LABELS: Record<ExpenseAppliesTo, string> = {
  one: '1 người',
  group: 'Cả đoàn',
}

export const PAY_STATUS_LABELS: Record<PayStatus, string> = {
  estimate: 'Dự tính',
  unpaid: 'Chưa trả',
  paid: 'Đã trả',
}

export function statusOf(item: {
  status?: PayStatus
  paid?: boolean
  title?: string
  category?: string
}): PayStatus {
  if (item.status === 'estimate' || item.status === 'unpaid' || item.status === 'paid') {
    return item.status
  }
  if (item.paid) return 'paid'
  if (item.category === 'transport' && /GrabCar/i.test(item.title ?? '')) {
    return 'estimate'
  }
  return 'unpaid'
}

export function withPayStatus<
  T extends { status?: PayStatus; paid?: boolean; title?: string; category?: string },
>(item: T): T & { status: PayStatus; paid: boolean } {
  const status = statusOf(item)
  return { ...item, status, paid: status === 'paid' }
}

export function defaultStatusForActivity(activity: {
  transportMode?: string
  type?: string
  title?: string
}): PayStatus {
  if (activity.transportMode === 'flight' || activity.type === 'hotel') return 'paid'
  if (activity.type === 'transport' && /GrabCar/i.test(activity.title ?? '')) {
    return 'estimate'
  }
  return 'unpaid'
}

export function combinedPayStatus(linked: ExpenseItem[]): PayStatus | undefined {
  if (linked.length === 0) return undefined
  const statuses = linked.map((item) => statusOf(item))
  if (statuses.every((status) => status === statuses[0])) return statuses[0]
  if (statuses.includes('unpaid')) return 'unpaid'
  if (statuses.includes('estimate')) return 'estimate'
  return 'paid'
}

export function categoryFromActivity(activity: Activity): ExpenseCategory {
  if (activity.transportMode === 'flight') return 'flight'
  if (activity.type === 'hotel') return 'hotel'
  if (activity.type === 'food') return 'food'
  if (activity.type === 'transport') return 'transport'
  if (activity.type === 'sight' || activity.type === 'activity') return 'ticket'
  return 'other'
}

export function appliesToFromActivity(activity: Activity): ExpenseAppliesTo {
  if (activity.transportMode === 'flight') {
    const n = activity.passengers?.length ?? 0
    return n <= 1 ? 'one' : 'group'
  }
  if (activity.type === 'hotel' || activity.type === 'transport') return 'group'
  if (activity.type === 'food') return 'group'
  if (activity.type === 'sight' || activity.type === 'activity') return 'group'
  return 'group'
}

function isBunChaActivity(activity: Activity): boolean {
  if (/^GrabCar\b/i.test(activity.title)) return false
  return (
    activity.placeId === 'food-bun-cha-chan' ||
    activity.title.trim() === 'Bún Chả Chan'
  )
}

/**
 * Tạo ledger chi phí từ lịch trình — amount = tiền thực chi,
 * appliesTo = 1 người | cả đoàn.
 */
export function buildExpensesFromTrip(tripData: Trip): ExpenseItem[] {
  const items: ExpenseItem[] = []

  for (const day of tripData.days) {
    for (const activity of day.activities) {
      if (activity.id === 'd4-4') {
        items.push(
          withPayStatus({
            id: 'exp-flight-back-hoang',
            title: 'VietJet VJ171 · Hoàng',
            detail: 'Mã YEFJYE · Eco · PHAM/VIET HOANG MR',
            amount: 635_581,
            category: 'flight',
            paid: true,
            status: 'paid',
            appliesTo: 'one',
            activityId: activity.id,
            dayId: day.id,
          }),
        )
        items.push(
          withPayStatus({
            id: 'exp-flight-back-thao',
            title: 'VietJet VJ171 · Thảo',
            detail: 'Mã PRYESU · VJ Deluxe · NGUYEN/THI HIEN THAO MRS',
            amount: 1_240_381,
            category: 'flight',
            paid: true,
            status: 'paid',
            appliesTo: 'one',
            activityId: activity.id,
            dayId: day.id,
          }),
        )
        continue
      }

      const amount = activity.cost ?? 0
      if (amount <= 0) continue

      const category = categoryFromActivity(activity)
      const detailParts = [
        day.label,
        activity.bookingCode ? `Mã ${activity.bookingCode}` : null,
        activity.passengers?.join(', ') ?? null,
        activity.address || null,
      ].filter(Boolean)

      const status = defaultStatusForActivity(activity)
      items.push(
        withPayStatus({
          id: `exp-${activity.id}`,
          title: activity.title,
          detail: detailParts.join(' · '),
          amount,
          category,
          paid: status === 'paid',
          status,
          appliesTo: appliesToFromActivity(activity),
          activityId: activity.id,
          dayId: day.id,
        }),
      )
    }
  }

  return items
}

function appliesToOf(expense: ExpenseItem): ExpenseAppliesTo {
  return (
    expense.appliesTo ??
    (expense.category === 'flight' && /Hoàng|Thảo|1 người/i.test(expense.title + expense.detail)
      ? 'one'
      : expense.category === 'flight' && /VJ171/.test(expense.title)
        ? 'one'
        : 'group')
  )
}

/** Soft-migrate expense cũ: appliesTo + trạng thái Dự tính / Chưa trả / Đã trả */
export function normalizeExpenses(expenses: ExpenseItem[]): ExpenseItem[] {
  return expenses.map((expense) =>
    withPayStatus({
      ...expense,
      appliesTo: appliesToOf(expense),
    }),
  )
}

/** Đồng bộ cost + trạng thái trên activity từ các expense liên kết */
export function syncTripFromExpenses(tripData: Trip, expenses: ExpenseItem[]): Trip {
  const totals = new Map<string, number>()
  const linked = new Map<string, ExpenseItem[]>()
  for (const exp of expenses) {
    if (!exp.activityId) continue
    totals.set(exp.activityId, (totals.get(exp.activityId) ?? 0) + (exp.amount || 0))
    const list = linked.get(exp.activityId) ?? []
    list.push(exp)
    linked.set(exp.activityId, list)
  }

  return {
    ...tripData,
    days: tripData.days.map((day) => ({
      ...day,
      activities: day.activities.map((activity) => {
        const group = linked.get(activity.id) ?? []
        return {
          ...activity,
          cost: totals.get(activity.id) ?? 0,
          payStatus: combinedPayStatus(group),
        }
      }),
    })),
  }
}

/** @deprecated dùng syncTripFromExpenses — giữ tên cũ cho chỗ gọi tiền */
export function syncActivityCostsFromExpenses(
  tripData: Trip,
  expenses: ExpenseItem[],
): Trip {
  return syncTripFromExpenses(tripData, expenses)
}

function findBunCha(
  tripData: Trip,
): { dayId: string; dayLabel: string; activity: Activity } | null {
  for (const day of tripData.days) {
    const activity = day.activities.find(isBunChaActivity)
    if (activity) return { dayId: day.id, dayLabel: day.label, activity }
  }
  return null
}

/**
 * Migrate một lần: gắn trạng thái, GrabCar → Dự tính,
 * Bún Chả Chan → 200.000đ chưa trả. Lần sau giữ chỉnh sửa của người dùng.
 */
export function migrateMoney(
  tripData: Trip,
  expenses: ExpenseItem[],
): { trip: Trip; expenses: ExpenseItem[]; changed: boolean } {
  let nextExpenses = normalizeExpenses(expenses)
  let nextTrip = tripData

  if ((tripData.moneySchema ?? 0) < MONEY_SCHEMA) {
    const found = findBunCha(tripData)
    if (found) {
      const linked = nextExpenses.filter((item) => item.activityId === found.activity.id)
      if (linked.length === 0) {
        nextExpenses = [
          ...nextExpenses,
          withPayStatus({
            id: `exp-${found.activity.id}`,
            title: found.activity.title,
            detail: [found.dayLabel, found.activity.address].filter(Boolean).join(' · '),
            amount: BUN_CHA_AMOUNT,
            category: 'food',
            paid: false,
            status: 'unpaid',
            appliesTo: 'group',
            activityId: found.activity.id,
            dayId: found.dayId,
          }),
        ]
      } else if (linked.length === 1) {
        nextExpenses = nextExpenses.map((item) =>
          item.id === linked[0].id
            ? withPayStatus({
                ...item,
                amount: BUN_CHA_AMOUNT,
                status: item.paid || item.status === 'paid' ? 'paid' : 'unpaid',
                paid: item.paid || item.status === 'paid',
              })
            : item,
        )
      }
    }
    nextTrip = { ...nextTrip, moneySchema: MONEY_SCHEMA }
  }

  const synced = syncTripFromExpenses(nextTrip, nextExpenses)
  const changed =
    JSON.stringify({ trip: tripData, expenses }) !==
    JSON.stringify({ trip: synced, expenses: nextExpenses })

  return { trip: synced, expenses: nextExpenses, changed }
}

export const seedExpenses: ExpenseItem[] = buildExpensesFromTrip(seedTrip)

export function auditMoneyLink(
  tripData: Trip,
  expenses: ExpenseItem[],
): {
  ok: boolean
  itineraryTotal: number
  linkedExpenseTotal: number
  paidTotal: number
  unpaidTotal: number
  estimateTotal: number
  onePersonTotal: number
  groupTotal: number
  issues: string[]
} {
  const issues: string[] = []
  const activities = tripData.days.flatMap((day) =>
    day.activities.map((activity) => ({ day, activity })),
  )
  const activityById = new Map(activities.map(({ activity }) => [activity.id, activity]))

  const itineraryTotal = activities.reduce(
    (sum, { activity }) => sum + (activity.cost ?? 0),
    0,
  )
  const linked = expenses.filter((expense) => expense.activityId)
  const linkedExpenseTotal = linked.reduce((sum, expense) => sum + expense.amount, 0)
  const paidTotal = expenses
    .filter((expense) => statusOf(expense) === 'paid')
    .reduce((sum, expense) => sum + expense.amount, 0)
  const unpaidTotal = expenses
    .filter((expense) => statusOf(expense) === 'unpaid')
    .reduce((sum, expense) => sum + expense.amount, 0)
  const estimateTotal = expenses
    .filter((expense) => statusOf(expense) === 'estimate')
    .reduce((sum, expense) => sum + expense.amount, 0)
  const onePersonTotal = expenses
    .filter((expense) => expense.appliesTo === 'one')
    .reduce((sum, expense) => sum + expense.amount, 0)
  const groupTotal = expenses
    .filter((expense) => expense.appliesTo !== 'one')
    .reduce((sum, expense) => sum + expense.amount, 0)

  if (itineraryTotal !== linkedExpenseTotal) {
    issues.push(
      `Lệch tổng lịch ↔ chi phí gắn lịch: ${formatVnd(itineraryTotal)} vs ${formatVnd(linkedExpenseTotal)}`,
    )
  }

  for (const expense of expenses) {
    if (expense.amount < 0) issues.push(`Âm tiền: ${expense.title}`)
    if (!expense.appliesTo) issues.push(`Thiếu áp dụng cho: ${expense.title}`)
    const status = statusOf(expense)
    if (expense.paid !== (status === 'paid')) {
      issues.push(`Cờ đã trả lệch trạng thái: ${expense.title}`)
    }
    if (!expense.activityId) {
      issues.push(`Chưa gắn lịch trình: ${expense.title}`)
      continue
    }
    if (!activityById.has(expense.activityId)) {
      issues.push(`Gắn điểm đã xóa: ${expense.title}`)
    }
  }

  for (const { activity } of activities) {
    const group = expenses.filter((expense) => expense.activityId === activity.id)
    const sum = group.reduce((total, expense) => total + expense.amount, 0)
    if ((activity.cost ?? 0) !== sum) {
      issues.push(
        `${activity.title}: lịch ${formatVnd(activity.cost ?? 0)}, chi phí gắn ${formatVnd(sum)}`,
      )
    }
    if (group.length === 0) continue
    const statuses = new Set(group.map((expense) => statusOf(expense)))
    if (statuses.size > 1) {
      issues.push(`${activity.title}: các khoản gắn đang khác trạng thái`)
    }
    const expected = combinedPayStatus(group)
    if (activity.payStatus && expected && activity.payStatus !== expected) {
      issues.push(
        `${activity.title}: lịch ${PAY_STATUS_LABELS[activity.payStatus]}, chi phí ${PAY_STATUS_LABELS[expected]}`,
      )
    }
  }

  const returnFlights = expenses.filter(
    (expense) => expense.activityId === 'd4-4' && expense.category === 'flight',
  )
  if (activityById.has('d4-4') && returnFlights.length !== 2) {
    issues.push(`Vé về kỳ vọng 2 dòng (1 người/vé), đang có ${returnFlights.length}`)
  }

  const goFlight = expenses.find((expense) => expense.activityId === 'd1-2')
  if (goFlight && goFlight.amount !== 2_480_762) {
    issues.push(`Vé đi VJ1138 kỳ vọng ${formatVnd(2_480_762)}, đang ${formatVnd(goFlight.amount)}`)
  }

  return {
    ok: issues.length === 0 && itineraryTotal === linkedExpenseTotal,
    itineraryTotal,
    linkedExpenseTotal,
    paidTotal,
    unpaidTotal,
    estimateTotal,
    onePersonTotal,
    groupTotal,
    issues,
  }
}
