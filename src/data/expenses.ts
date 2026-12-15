import type { Activity, ExpenseCategory, ExpenseItem, Trip } from '../types'
import { trip as seedTrip } from './trip'

export const EXPENSE_CATEGORY_LABELS: Record<string, string> = {
  flight: 'Máy bay',
  hotel: 'Khách sạn',
  transport: 'Di chuyển',
  food: 'Ăn uống',
  ticket: 'Vé tham quan',
  other: 'Khác',
}

export function categoryFromActivity(activity: Activity): ExpenseCategory {
  if (activity.transportMode === 'flight') return 'flight'
  if (activity.type === 'hotel') return 'hotel'
  if (activity.type === 'food') return 'food'
  if (activity.type === 'transport') return 'transport'
  if (activity.type === 'sight' || activity.type === 'activity') return 'ticket'
  return 'other'
}

function isPaidDefault(activity: Activity): boolean {
  return (
    activity.transportMode === 'flight' ||
    activity.type === 'hotel'
  )
}

/**
 * Tạo ledger chi phí từ lịch trình — mỗi activity có cost > 0
 * thành 1 (hoặc nhiều) expense gắn activityId, tránh double-count.
 */
export function buildExpensesFromTrip(tripData: Trip): ExpenseItem[] {
  const items: ExpenseItem[] = []

  for (const day of tripData.days) {
    for (const activity of day.activities) {
      // Chiều về: tách 2 vé theo từng người (đúng 2 booking)
      if (activity.id === 'd4-4') {
        items.push({
          id: 'exp-flight-back-hoang',
          title: 'VietJet VJ171 · Hoàng',
          detail: 'Mã YEFJYE · Eco · PHAM/VIET HOANG MR',
          amount: 635_581,
          category: 'flight',
          paid: true,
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
        activityId: activity.id,
        dayId: day.id,
      })
    }
  }

  return items
}

/** Đồng bộ cost trên activity = tổng expense liên kết (không link → 0) */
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

export function sumExpensesForActivity(
  expenses: ExpenseItem[],
  activityId: string,
): number {
  return expenses
    .filter((e) => e.activityId === activityId)
    .reduce((s, e) => s + e.amount, 0)
}

export const seedExpenses: ExpenseItem[] = buildExpensesFromTrip(seedTrip)

/** Kiểm tra tính đúng: tổng cost lịch = tổng expense gắn activity */
export function auditMoneyLink(
  tripData: Trip,
  expenses: ExpenseItem[],
): { ok: boolean; itineraryTotal: number; linkedExpenseTotal: number; paidTotal: number; perPerson: number } {
  const itineraryTotal = tripData.days.reduce(
    (sum, d) => sum + d.activities.reduce((s, a) => s + (a.cost ?? 0), 0),
    0,
  )
  const linkedExpenseTotal = expenses
    .filter((e) => e.activityId)
    .reduce((s, e) => s + e.amount, 0)
  const paidTotal = expenses.filter((e) => e.paid).reduce((s, e) => s + e.amount, 0)
  const travelers = tripData.travelers || 2
  return {
    ok: itineraryTotal === linkedExpenseTotal,
    itineraryTotal,
    linkedExpenseTotal,
    paidTotal,
    perPerson: Math.round(itineraryTotal / travelers),
  }
}
