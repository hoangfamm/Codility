import type {
  Activity,
  ExpenseAppliesTo,
  ExpenseCategory,
  ExpenseItem,
  Trip,
} from '../types'
import { formatVnd, trip as seedTrip } from './trip'

export const MONEY_SCHEMA = 3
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

export function isPaid(item: { paid?: boolean; status?: string }): boolean {
  return item.paid === true || item.status === 'paid'
}

export function estimateOf(item: { estimateAmount?: number; amount?: number }): number {
  return typeof item.estimateAmount === 'number' ? item.estimateAmount : item.amount || 0
}

function wasEstimateOnly(item: {
  status?: string
  paid?: boolean
  title?: string
  category?: string
}): boolean {
  if (item.status === 'estimate') return true
  if (item.status === 'paid' || item.status === 'unpaid') return false
  return item.category === 'transport' && /GrabCar/i.test(item.title ?? '') && !item.paid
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
  return 'group'
}

export function defaultPaidForActivity(activity: {
  transportMode?: string
  type?: string
}): boolean {
  return activity.transportMode === 'flight' || activity.type === 'hotel'
}

function isBunChaActivity(activity: Activity): boolean {
  if (/^GrabCar\b/i.test(activity.title)) return false
  return (
    activity.placeId === 'food-bun-cha-chan' ||
    activity.title.trim() === 'Bún Chả Chan'
  )
}

function isGrabActivity(activity: Activity): boolean {
  return /GrabCar/i.test(activity.title)
}

/**
 * Tạo ledger từ lịch trình.
 * GrabCar: cost trên seed là số dự tính, thực tế để 0 cho đến khi có giá thật.
 * Khoản khác: dự tính ban đầu = số hiện có.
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
          estimateAmount: 635_581,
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
          estimateAmount: 1_240_381,
          category: 'flight',
          paid: true,
          appliesTo: 'one',
          activityId: activity.id,
          dayId: day.id,
        })
        continue
      }

      const plan = activity.estimateCost || activity.cost || 0
      if (plan <= 0) continue

      const grab = isGrabActivity(activity)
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
        amount: grab ? 0 : plan,
        estimateAmount: plan,
        category: categoryFromActivity(activity),
        paid: grab ? false : defaultPaidForActivity(activity),
        appliesTo: appliesToFromActivity(activity),
        activityId: activity.id,
        dayId: day.id,
      })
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

/** Soft-migrate: appliesTo, cờ đã trả, và số dự tính nếu dòng cũ chưa có. */
export function normalizeExpenses(expenses: ExpenseItem[]): ExpenseItem[] {
  return expenses.map((expense) => {
    const { status: _status, ...rest } = expense
    return {
      ...rest,
      appliesTo: appliesToOf(expense),
      paid: isPaid(expense),
      estimateAmount: estimateOf(expense),
      amount: expense.amount || 0,
    }
  })
}

/** Đồng bộ số thực tế, số dự tính và nút đã trả lên lịch trình. */
export function syncTripFromExpenses(tripData: Trip, expenses: ExpenseItem[]): Trip {
  const actual = new Map<string, number>()
  const estimate = new Map<string, number>()
  const linked = new Map<string, ExpenseItem[]>()
  for (const exp of expenses) {
    if (!exp.activityId) continue
    actual.set(exp.activityId, (actual.get(exp.activityId) ?? 0) + (exp.amount || 0))
    estimate.set(
      exp.activityId,
      (estimate.get(exp.activityId) ?? 0) + estimateOf(exp),
    )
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
        const { payStatus: _payStatus, ...rest } = activity as typeof activity & {
          payStatus?: string
        }
        return {
          ...rest,
          cost: actual.get(activity.id) ?? 0,
          estimateCost: estimate.get(activity.id) ?? 0,
          paid: group.length > 0 ? group.every((item) => isPaid(item)) : undefined,
        }
      }),
    })),
  }
}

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

function splitEstimate(expense: ExpenseItem): ExpenseItem {
  if (!wasEstimateOnly(expense)) {
    return {
      ...expense,
      paid: isPaid(expense),
      estimateAmount: estimateOf(expense),
    }
  }
  const estimateAmount = estimateOf(expense) || expense.amount || 0
  return {
    ...expense,
    estimateAmount,
    amount: 0,
    paid: false,
  }
}

/**
 * Schema 2: Bún Chả Chan 200.000đ chưa trả.
 * Schema 3: dự tính là một số riêng; đã trả / chưa trả là nút riêng.
 * Grab đang ở trạng thái dự tính giữ số đó làm dự tính ban đầu, thực tế về 0.
 */
export function migrateMoney(
  tripData: Trip,
  expenses: ExpenseItem[],
): { trip: Trip; expenses: ExpenseItem[]; changed: boolean } {
  let nextExpenses = expenses.map((expense) => ({
    ...expense,
    appliesTo: appliesToOf(expense),
  }))
  let nextTrip = tripData

  if ((tripData.moneySchema ?? 0) < 2) {
    const found = findBunCha(tripData)
    if (found) {
      const linked = nextExpenses.filter((item) => item.activityId === found.activity.id)
      if (linked.length === 0) {
        nextExpenses = [
          ...nextExpenses,
          {
            id: `exp-${found.activity.id}`,
            title: found.activity.title,
            detail: [found.dayLabel, found.activity.address].filter(Boolean).join(' · '),
            amount: BUN_CHA_AMOUNT,
            estimateAmount: BUN_CHA_AMOUNT,
            category: 'food',
            paid: false,
            appliesTo: 'group',
            activityId: found.activity.id,
            dayId: found.dayId,
          },
        ]
      } else if (linked.length === 1) {
        nextExpenses = nextExpenses.map((item) =>
          item.id === linked[0].id
            ? {
                ...item,
                amount: BUN_CHA_AMOUNT,
                estimateAmount: BUN_CHA_AMOUNT,
                paid: isPaid(item),
              }
            : item,
        )
      }
    }
  }

  if ((tripData.moneySchema ?? 0) < MONEY_SCHEMA) {
    nextExpenses = nextExpenses.map(splitEstimate)
    const airportGrab = nextExpenses.find((item) => item.activityId === 'd1-3')
    if (airportGrab && estimateOf(airportGrab) === 200_000) {
      nextTrip = {
        ...nextTrip,
        days: nextTrip.days.map((day) => ({
          ...day,
          activities: day.activities.map((activity) =>
            activity.id === 'd1-3' && activity.note?.includes('439.000')
              ? {
                  ...activity,
                  note: activity.note.replace('439.000', '200.000'),
                }
              : activity,
          ),
        })),
      }
    }
    nextTrip = { ...nextTrip, moneySchema: MONEY_SCHEMA }
  }

  nextExpenses = normalizeExpenses(nextExpenses)
  const synced = syncTripFromExpenses(
    { ...nextTrip, moneySchema: Math.max(nextTrip.moneySchema ?? 0, MONEY_SCHEMA) },
    nextExpenses,
  )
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
  itineraryEstimate: number
  linkedEstimate: number
  paidTotal: number
  unpaidTotal: number
  estimateTotal: number
  actualTotal: number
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
  const itineraryEstimate = activities.reduce(
    (sum, { activity }) => sum + (activity.estimateCost ?? 0),
    0,
  )
  const linked = expenses.filter((expense) => expense.activityId)
  const linkedExpenseTotal = linked.reduce((sum, expense) => sum + expense.amount, 0)
  const linkedEstimate = linked.reduce((sum, expense) => sum + estimateOf(expense), 0)
  const paidTotal = expenses
    .filter((expense) => isPaid(expense))
    .reduce((sum, expense) => sum + expense.amount, 0)
  const unpaidTotal = expenses
    .filter((expense) => !isPaid(expense))
    .reduce((sum, expense) => sum + expense.amount, 0)
  const estimateTotal = expenses.reduce((sum, expense) => sum + estimateOf(expense), 0)
  const actualTotal = expenses.reduce((sum, expense) => sum + (expense.amount || 0), 0)
  const onePersonTotal = expenses
    .filter((expense) => expense.appliesTo === 'one')
    .reduce((sum, expense) => sum + expense.amount, 0)
  const groupTotal = expenses
    .filter((expense) => expense.appliesTo !== 'one')
    .reduce((sum, expense) => sum + expense.amount, 0)

  if (itineraryTotal !== linkedExpenseTotal) {
    issues.push(
      `Lệch thực tế lịch ↔ chi phí: ${formatVnd(itineraryTotal)} vs ${formatVnd(linkedExpenseTotal)}`,
    )
  }
  if (itineraryEstimate !== linkedEstimate) {
    issues.push(
      `Lệch dự tính lịch ↔ chi phí: ${formatVnd(itineraryEstimate)} vs ${formatVnd(linkedEstimate)}`,
    )
  }

  for (const expense of expenses) {
    if (expense.amount < 0) issues.push(`Âm tiền thực tế: ${expense.title}`)
    if (estimateOf(expense) < 0) issues.push(`Âm tiền dự tính: ${expense.title}`)
    if (!expense.appliesTo) issues.push(`Thiếu áp dụng cho: ${expense.title}`)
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
    const estimateSum = group.reduce((total, expense) => total + estimateOf(expense), 0)
    if ((activity.cost ?? 0) !== sum) {
      issues.push(
        `${activity.title}: thực tế lịch ${formatVnd(activity.cost ?? 0)}, chi phí ${formatVnd(sum)}`,
      )
    }
    if ((activity.estimateCost ?? 0) !== estimateSum) {
      issues.push(
        `${activity.title}: dự tính lịch ${formatVnd(activity.estimateCost ?? 0)}, chi phí ${formatVnd(estimateSum)}`,
      )
    }
    if (group.length === 0) continue
    const paidFlags = new Set(group.map((expense) => isPaid(expense)))
    if (paidFlags.size > 1) {
      issues.push(`${activity.title}: các khoản gắn đang khác nút đã trả`)
    }
    const expectedPaid = group.every((expense) => isPaid(expense))
    if (typeof activity.paid === 'boolean' && activity.paid !== expectedPaid) {
      issues.push(
        `${activity.title}: lịch ${activity.paid ? 'đã trả' : 'chưa trả'}, chi phí ${expectedPaid ? 'đã trả' : 'chưa trả'}`,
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
    ok:
      issues.length === 0 &&
      itineraryTotal === linkedExpenseTotal &&
      itineraryEstimate === linkedEstimate,
    itineraryTotal,
    linkedExpenseTotal,
    itineraryEstimate,
    linkedEstimate,
    paidTotal,
    unpaidTotal,
    estimateTotal,
    actualTotal,
    onePersonTotal,
    groupTotal,
    issues,
  }
}
