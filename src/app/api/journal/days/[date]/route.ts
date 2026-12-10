import { z } from "zod";
import { errorMessage, json } from "@/lib/http";
import { getOrCreateDay, serializeDayBundle } from "@/lib/journal";
import { requireSession } from "@/lib/session";

const dateSchema = z.string().regex(/^\d{4}-\d{2}-\d{2}$/);

export async function GET(
  _req: Request,
  ctx: { params: Promise<{ date: string }> },
) {
  try {
    const session = await requireSession();
    const { date } = await ctx.params;
    const dayDate = dateSchema.parse(date);
    const day = await getOrCreateDay(session.id, dayDate);
    return json(await serializeDayBundle(day));
  } catch (error) {
    return errorMessage(error);
  }
}
