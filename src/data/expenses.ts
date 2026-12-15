import type { ExpenseItem } from '../types'

/** Chi phí mẫu ban đầu — có thể CRUD trên tab Chi phí */
export const seedExpenses: ExpenseItem[] = [
  {
    id: 'exp-flight-go',
    title: 'VietJet Air VJ1138',
    detail: 'Mã 8SAZR3 · PHAM/VIET HOANG MR, NGUYEN/THI HIEN THAO MRS',
    amount: 2_480_762,
    category: 'flight',
    paid: true,
  },
  {
    id: 'exp-flight-back-hoang',
    title: 'VietJet Air VJ171 · Hoàng',
    detail: 'Mã YEFJYE · PHAM/VIET HOANG MR · Eco · chiều về 4/1',
    amount: 635_581,
    category: 'flight',
    paid: true,
  },
  {
    id: 'exp-flight-back-thao',
    title: 'VietJet Air VJ171 · Thảo',
    detail: 'Mã PRYESU · NGUYEN/THI HIEN THAO MRS · VJ Deluxe · chiều về 4/1',
    amount: 1_240_381,
    category: 'flight',
    paid: true,
  },
  {
    id: 'exp-hotel-aroma',
    title: 'Saigon Aroma Hotel',
    detail: 'Hà Nội · đêm 1/1 & 2/1',
    amount: 1_200_000,
    category: 'hotel',
    paid: true,
  },
  {
    id: 'exp-hotel-emerald',
    title: 'Emerald Resort Ninh Bình',
    detail: 'Đêm 3/1 · checkout 4/1',
    amount: 1_550_000,
    category: 'hotel',
    paid: true,
  },
  {
    id: 'exp-transfer',
    title: 'Xe đưa đón / di chuyển',
    detail: 'HAN ↔ trung tâm · HN → Ninh Bình · về Nội Bài',
    amount: 2_150_000,
    category: 'transport',
    paid: false,
  },
  {
    id: 'exp-food',
    title: 'Ăn uống & food tour',
    detail: 'Ước tính cả chuyến',
    amount: 1_500_000,
    category: 'food',
    paid: false,
  },
  {
    id: 'exp-tickets',
    title: 'Vé tham quan',
    detail: 'Hỏa Lò, Văn Miếu, bảo tàng, Tràng An…',
    amount: 500_000,
    category: 'ticket',
    paid: false,
  },
]

export const EXPENSE_CATEGORY_LABELS: Record<string, string> = {
  flight: 'Máy bay',
  hotel: 'Khách sạn',
  transport: 'Di chuyển',
  food: 'Ăn uống',
  ticket: 'Vé tham quan',
  other: 'Khác',
}
