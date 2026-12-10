import { todayDateString } from "@/lib/dates";
import { errorMessage, json } from "@/lib/http";
import { getOrCreateDay, serializeDayBundle } from "@/lib/journal";
import { requireSession } from "@/lib/session";

export async function GET() {
  try {
    const session = await requireSession();
    const day = await getOrCreateDay(session.id, todayDateString());
    return json(await serializeDayBundle(day));
  } catch (error) {
    return errorMessage(error);
  }
}
