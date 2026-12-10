import { z } from "zod";
import { toDateString } from "@/lib/dates";
import { sql } from "@/lib/db";
import { errorMessage, json } from "@/lib/http";
import { requireSession } from "@/lib/session";
import type { JournalDayRow } from "@/lib/types";

const querySchema = z.object({
  from: z.string().optional(),
  to: z.string().optional(),
  q: z.string().optional(),
  limit: z.coerce.number().min(1).max(100).optional(),
});

export async function GET(req: Request) {
  try {
    const session = await requireSession();
    const url = new URL(req.url);
    const parsed = querySchema.parse({
      from: url.searchParams.get("from") || undefined,
      to: url.searchParams.get("to") || undefined,
      q: url.searchParams.get("q") || undefined,
      limit: url.searchParams.get("limit") || undefined,
    });

    const params: unknown[] = [session.id];
    let where = "d.user_id = $1";
    if (parsed.from) {
      params.push(parsed.from);
      where += ` and d.day_date >= $${params.length}`;
    }
    if (parsed.to) {
      params.push(parsed.to);
      where += ` and d.day_date <= $${params.length}`;
    }
    if (parsed.q?.trim()) {
      params.push(`%${parsed.q.trim()}%`);
      where += ` and exists (
        select 1 from journal_entries e
        where e.day_id = d.id and e.content ilike $${params.length}
      )`;
    }
    params.push(parsed.limit || 60);

    const days = await sql<JournalDayRow & { entry_count: number }>(
      `select d.*,
        (select count(*)::int from journal_entries e where e.day_id = d.id and e.status = 'published') as entry_count
       from journal_days d
       where ${where}
       order by d.day_date desc
       limit $${params.length}`,
      params,
    );

    return json({
      days: days.map((d) => ({ ...d, day_date: toDateString(d.day_date) })),
    });
  } catch (error) {
    return errorMessage(error);
  }
}
