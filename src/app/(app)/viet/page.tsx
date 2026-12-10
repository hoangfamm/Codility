import { JournalDayView } from "@/components/JournalDayView";

export default function VietPage() {
  return <JournalDayView endpoint="/api/journal/today" />;
}
