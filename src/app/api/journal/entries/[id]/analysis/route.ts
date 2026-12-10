import { z } from "zod";
import { errorMessage, json } from "@/lib/http";
import {
  getEntryForUser,
  serializeDayBundle,
  syncTodosFromAnalysis,
  upsertAnalysis,
} from "@/lib/journal";
import { requireSession } from "@/lib/session";
import { sqlOne } from "@/lib/db";
import type { AnalysisPayload, JournalDayRow } from "@/lib/types";

const schema = z.object({
  foods: z.array(z.any()).optional(),
  gifts: z.array(z.any()).optional(),
  locations: z.array(z.string()).optional(),
  moods: z.array(z.string()).optional(),
  expenses: z.array(z.any()).optional(),
  health: z.array(z.any()).optional(),
  insight: z.string().optional(),
  todos: z
    .array(
      z.object({
        title: z.string(),
        dueDate: z.string().nullable(),
      }),
    )
    .optional(),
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

    const body = schema.parse(await req.json());
    const current = await sqlOne<{
      foods: unknown;
      gifts: unknown;
      locations: unknown;
      moods: unknown;
      expenses: unknown;
      health: unknown;
      insight: string;
    }>(`select * from entry_analyses where entry_id = $1`, [id]);

    const analysis: AnalysisPayload = {
      foods: (body.foods as AnalysisPayload["foods"]) || [],
      gifts: (body.gifts as AnalysisPayload["gifts"]) || [],
      locations: body.locations || [],
      moods: body.moods || [],
      expenses: (body.expenses as AnalysisPayload["expenses"]) || [],
      health: (body.health as AnalysisPayload["health"]) || [],
      insight: body.insight ?? current?.insight ?? "",
      todos: body.todos || [],
    };

    // Preserve existing arrays if not provided
    if (!body.foods && current) analysis.foods = (current.foods as never) || [];
    if (!body.gifts && current) analysis.gifts = (current.gifts as never) || [];
    if (!body.locations && current)
      analysis.locations = (current.locations as never) || [];
    if (!body.moods && current) analysis.moods = (current.moods as never) || [];
    if (!body.expenses && current)
      analysis.expenses = (current.expenses as never) || [];
    if (!body.health && current)
      analysis.health = (current.health as never) || [];

    await upsertAnalysis(id, session.id, analysis, "manual-edit");
    if (body.todos) {
      await syncTodosFromAnalysis(session.id, id, body.todos);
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
