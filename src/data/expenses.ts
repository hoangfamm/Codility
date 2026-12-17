import type {
  Activity,
  ExpenseAppliesTo,
  ExpenseCategory,
  ExpenseItem,
  Trip,
} from '../types'
import { trip as seedTrip } from './trip'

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

function isPaidDefault(activity: Activity): boolean {
  return activity.transportMode === 'flight' || activity.type === 'hotel'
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
        items.push({
          id: 'exp-flight-back-hoang',
          title: 'VietJet VJ171 · Hoàng',
          detail: 'Mã YEFJYE · Eco · PHAM/VIET HOANG MR',
          amount: 635_581,
          category: 'flight',
          paid: true,
          appliesTo: 'one',
          activityId: activity.id,
          dayId: day.id,
        })
        items.push({
          id: 'exp-flight-back-thao',
          title: 'VietJet VJ171 · Thảo',
          detail: 'Mã PRYESU · VJ Deluxe · NGUYEN/THI HIEN THAO MRS',
          amount: 1_240_381,
          category: 'flight',
          paid: true,
          appliesTo: 'one',
          activityId: activity.id,
          dayId: day.id,
        })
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

      items.push({
        id: `exp-${activity.id}`,
        title: activity.title,
        detail: detailParts.join(' · '),
        amount,
        category,
        paid: isPaidDefault(activity),
        appliesTo: appliesToFromActivity(activity),
        activityId: activity.id,
        dayId: day.id,
      })
    }
  }

  return items
}

/** Soft-migrate expense cũ thiếu appliesTo — không đụng amount */
export function normalizeExpenses(expenses: ExpenseItem[]): ExpenseItem[] {
  return expenses.map((e) => ({
    ...e,
    appliesTo:
      e.appliesTo ??
      (e.category === 'flight' && /Hoàng|Thảo|1 người/i.test(e.title + e.detail)
        ? 'one'
        : e.category === 'flight' && /VJ171/.test(e.title)
          ? 'one'
          : 'group'),
  }))
}

/** Đồng bộ cost trên activity = tổng expense liên kết */
export function syncActivityCostsFromExpenses(
  tripData: Trip,
  expenses: ExpenseItem[],
): Trip {
  const totals = new Map<string, number>()
  for (const exp of expenses) {
    if (!exp.activityId) continue
    totals.set(
      exp.activityId,
      (totals.get(exp.activityId) ?? 0) + (exp.amount || 0),
    )
  }

  return {
    ...tripData,
    days: tripData.days.map((day) => ({
      ...day,
      activities: day.activities.map((activity) => ({
        ...activity,
        cost: totals.get(activity.id) ?? 0,
      })),
    })),
  }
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
  onePersonTotal: number
  groupTotal: number
  issues: string[]
} {
  const issues: string[] = []
  const itineraryTotal = tripData.days.reduce(
    (sum, d) => sum + d.activities.reduce((s, a) => s + (a.cost ?? 0), 0),
    0,
  )
  const linked = expenses.filter((e) => e.activityId)
  const linkedExpenseTotal = linked.reduce((s, e) => s + e.amount, 0)
  const paidTotal = expenses.filter((e) => e.paid).reduce((s, e) => s + e.amount, 0)
  const onePersonTotal = expenses
    .filter((e) => e.appliesTo === 'one')
    .reduce((s, e) => s + e.amount, 0)
  const groupTotal = expenses
    .filter((e) => e.appliesTo !== 'one')
    .reduce((s, e) => s + e.amount, 0)

  if (itineraryTotal !== linkedExpenseTotal) {
    issues.push(
      `Lệch lịch↔chi phí: lịch ${itineraryTotal} vs gắn ${linkedExpenseTotal}`,
    )
  }

  for (const e of expenses) {
    if (e.amount < 0) issues.push(`Âm tiền: ${e.title}`)
    if (!e.appliesTo) issues.push(`Thiếu appliesTo: ${e.title}`)
  }

  // Vé về phải đủ 2 người
  const returnFlights = expenses.filter(
    (e) => e.activityId === 'd4-4' && e.category === 'flight',
  )
  if (returnFlights.length !== 2) {
    issues.push(`Vé về kỳ vọng 2 dòng (1 người/vé), đang có ${returnFlights.length}`)
  }

  const goFlight = expenses.find((e) => e.activityId === 'd1-2')
  if (goFlight && goFlight.amount !== 2_480_762) {
    issues.push(`Vé đi VJ1138 kỳ vọng 2.480.762đ, đang ${goFlight.amount}`)
  }

  return {
    ok: issues.length === 0 && itineraryTotal === linkedExpenseTotal,
    itineraryTotal,
    linkedExpenseTotal,
    paidTotal,
    onePersonTotal,
    groupTotal,
    issues,
  }
}
