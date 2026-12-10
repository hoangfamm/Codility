import { z } from "zod";
import { v4 as uuid } from "uuid";
import { todayDateString } from "@/lib/dates";
import { sql, sqlOne } from "@/lib/db";
import { errorMessage, json } from "@/lib/http";
import { getOrCreateDay, serializeDayBundle } from "@/lib/journal";
import { requireSession } from "@/lib/session";
import type { JournalEntryRow } from "@/lib/types";

const createSchema = z.object({
  date: z
    .string()
    .regex(/^\d{4}-\d{2}-\d{2}$/)
    .optional(),
  content: z.string().optional(),
});

export async function POST(req: Request) {
  try {
    const session = await requireSession();
    const body = createSchema.parse(await req.json().catch(() => ({})));
    const dayDate = body.date || todayDateString();
    const day = await getOrCreateDay(session.id, dayDate);

    const maxOrder = await sqlOne<{ max: number | null }>(
      `select max(sort_order) as max from journal_entries where day_id = $1`,
      [day.id],
    );

    const id = uuid();
    await sql(
      `insert into journal_entries (id, day_id, user_id, content, status, sort_order)
       values ($1,$2,$3,$4,'draft',$5)`,
      [id, day.id, session.id, body.content || "", (maxOrder?.max ?? -1) + 1],
    );

    const entry = await sqlOne<JournalEntryRow>(
      `select * from journal_entries where id = $1`,
      [id],
    );
    return json({ entry, bundle: await serializeDayBundle(day) }, 201);
  } catch (error) {
    return errorMessage(error);
  }
}
