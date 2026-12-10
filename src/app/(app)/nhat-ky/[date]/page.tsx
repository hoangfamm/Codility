import { JournalDayView } from "@/components/JournalDayView";

export default async function DayPage({
  params,
}: {
  params: Promise<{ date: string }>;
}) {
  const { date } = await params;
  return (
    <JournalDayView
      initialDate={date}
      endpoint={`/api/journal/days/${date}`}
    />
  );
}
