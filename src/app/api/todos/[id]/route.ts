import { z } from "zod";
import { sql, sqlOne } from "@/lib/db";
import { errorMessage, json } from "@/lib/http";
import { listTodos } from "@/lib/journal";
import { requireSession } from "@/lib/session";

const patchSchema = z.object({
  title: z.string().trim().min(1).optional(),
  dueDate: z.string().nullable().optional(),
  completed: z.boolean().optional(),
});

export async function PATCH(
  req: Request,
  ctx: { params: Promise<{ id: string }> },
) {
  try {
    const session = await requireSession();
    const { id } = await ctx.params;
    const existing = await sqlOne(
      `select id from todos where id = $1 and user_id = $2`,
      [id, session.id],
    );
    if (!existing) return json({ error: "Không tìm thấy việc" }, 404);

    const body = patchSchema.parse(await req.json());
    if (typeof body.title === "string") {
      await sql(
        `update todos set title = $1, updated_at = NOW() where id = $2`,
        [body.title, id],
      );
    }
    if (body.dueDate !== undefined) {
      await sql(
        `update todos set due_date = $1, updated_at = NOW() where id = $2`,
        [body.dueDate, id],
      );
    }
    if (typeof body.completed === "boolean") {
      await sql(
        `update todos set completed = $1,
          completed_at = case when $1 then NOW() else null end,
          updated_at = NOW()
         where id = $2`,
        [body.completed, id],
      );
    }

    return json({ todos: await listTodos(session.id) });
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
    await sql(`delete from todos where id = $1 and user_id = $2`, [
      id,
      session.id,
    ]);
    return json({ todos: await listTodos(session.id) });
  } catch (error) {
    return errorMessage(error);
  }
}
