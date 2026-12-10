import { z } from "zod";
import { toDateString } from "@/lib/dates";
import { sql, sqlOne } from "@/lib/db";
import { errorMessage, json } from "@/lib/http";
import { getEntryForUser, getOrCreateDay, serializeDayBundle } from "@/lib/journal";
import { requireSession } from "@/lib/session";
import type { JournalDayRow } from "@/lib/types";

const patchSchema = z.object({
  content: z.string().optional(),
});

export async function PATCH(
  req: Request,
  ctx: { params: Promise<{ id: string }> },
) {
  try {
    const session = await requireSession();
    const { id } = await ctx.params;
    const entry = await getEntryForUser(id, session.id);
    if (!entry) return json({ error: "Không tìm thấy bài viết" }, 404);

    const body = patchSchema.parse(await req.json());
    if (typeof body.content === "string") {
      await sql(
        `update journal_entries set content = $1, updated_at = NOW() where id = $2`,
        [body.content, id],
      );
    }

    const day = await sqlOne<JournalDayRow>(
      `select * from journal_days where id = $1`,
      [entry.day_id],
    );
    return json({
      ok: true,
      bundle: day ? await serializeDayBundle(day) : null,
    });
  } catch (error) {
    return errorMessage(error);
  }
}

export async function DELETE(
  _req: Request,
  ctx: { params: Promise<{ id: string }> },
) {
  try {
    const session = await requireSession();
    const { id } = await ctx.params;
    const entry = await getEntryForUser(id, session.id);
    if (!entry) return json({ error: "Không tìm thấy bài viết" }, 404);

    const day = await sqlOne<JournalDayRow>(
      `select * from journal_days where id = $1`,
      [entry.day_id],
    );
    await sql(`delete from journal_entries where id = $1`, [id]);
    if (day) {
      // Ensure day still exists for navigation; recreate empty day shell if needed.
      await getOrCreateDay(session.id, toDateString(day.day_date));
      const refreshed = await sqlOne<JournalDayRow>(
        `select * from journal_days where id = $1`,
        [day.id],
      );
      return json({
        ok: true,
        bundle: refreshed ? await serializeDayBundle(refreshed) : null,
      });
    }
    return json({ ok: true });
  } catch (error) {
    return errorMessage(error);
  }
}
