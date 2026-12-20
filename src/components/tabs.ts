import {
  CalendarDays,
  NotebookPen,
  Wallet,
  type LucideIcon,
} from 'lucide-react'

export const TRIP_TABS: {
  id: string
  label: string
  icon: LucideIcon
}[] = [
  { id: 'itinerary', label: 'Lịch trình', icon: CalendarDays },
  { id: 'expenses', label: 'Chi phí', icon: Wallet },
  { id: 'notes', label: 'Ghi chú', icon: NotebookPen },
]
