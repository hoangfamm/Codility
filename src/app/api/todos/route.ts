import { z } from "zod";
import { v4 as uuid } from "uuid";
import { sql } from "@/lib/db";
import { errorMessage, json } from "@/lib/http";
import { listTodos } from "@/lib/journal";
import { requireSession } from "@/lib/session";

const createSchema = z.object({
  title: z.string().trim().min(1),
  dueDate: z.string().nullable().optional(),
});

export async function GET() {
  try {
    const session = await requireSession();
    return json({ todos: await listTodos(session.id) });
  } catch (error) {
    return errorMessage(error);
  }
}

export async function POST(req: Request) {
  try {
    const session = await requireSession();
    const body = createSchema.parse(await req.json());
    const id = uuid();
    await sql(
      `insert into todos (id, user_id, title, due_date) values ($1,$2,$3,$4)`,
      [id, session.id, body.title, body.dueDate ?? null],
    );
    return json({ todos: await listTodos(session.id) }, 201);
  } catch (error) {
    return errorMessage(error);
  }
}
