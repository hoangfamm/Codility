import { toDateString } from "@/lib/dates";
import { sql, sqlOne } from "@/lib/db";
import { analyzeJournalEntry } from "@/lib/ai";
import { errorMessage, json } from "@/lib/http";
import {
  getEntryForUser,
  serializeDayBundle,
  syncTodosFromAnalysis,
  upsertAnalysis,
} from "@/lib/journal";
import { requireSession } from "@/lib/session";
import type { JournalDayRow, UserRow } from "@/lib/types";

export async function POST(
  _req: Request,
  ctx: { params: Promise<{ id: string }> },
) {
  try {
    const session = await requireSession();
    const { id } = await ctx.params;
    const entry = await getEntryForUser(id, session.id);
    if (!entry) return json({ error: "Không tìm thấy bài viết" }, 404);
    if (!entry.content.trim()) {
      return json({ error: "Hãy viết gì đó trước khi đăng" }, 400);
    }

    const user = await sqlOne<UserRow>(`select * from users where id = $1`, [
      session.id,
    ]);
    const day = await sqlOne<JournalDayRow>(
      `select * from journal_days where id = $1`,
      [entry.day_id],
    );
    if (!day) return json({ error: "Không tìm thấy ngày nhật ký" }, 404);

    await sql(
      `update journal_entries
       set status = 'published', published_at = COALESCE(published_at, NOW()), updated_at = NOW()
       where id = $1`,
      [id],
    );

    const { analysis, model } = await analyzeJournalEntry({
      content: entry.content,
      dayDate: toDateString(day.day_date),
      aiEnabled: user?.ai_enabled ?? true,
    });

    await upsertAnalysis(id, session.id, analysis, model);
    await syncTodosFromAnalysis(session.id, id, analysis.todos);

    const refreshed = await sqlOne<JournalDayRow>(
      `select * from journal_days where id = $1`,
      [day.id],
    );
    return json({
      ok: true,
      model,
      bundle: refreshed ? await serializeDayBundle(refreshed) : null,
    });
  } catch (error) {
    return errorMessage(error);
  }
}
