import { z } from "zod";
import { sql, sqlOne } from "@/lib/db";
import { errorMessage, json } from "@/lib/http";
import { requireSession } from "@/lib/session";
import type { UserRow } from "@/lib/types";

const schema = z.object({
  aiEnabled: z.boolean().optional(),
  displayName: z.string().trim().max(80).nullable().optional(),
});

export async function GET() {
  try {
    const session = await requireSession();
    const user = await sqlOne<UserRow>(`select * from users where id = $1`, [
      session.id,
    ]);
    if (!user) return json({ error: "Not found" }, 404);
    return json({
      aiEnabled: user.ai_enabled,
      displayName: user.display_name,
      email: user.email,
    });
  } catch (error) {
    return errorMessage(error);
  }
}

export async function PATCH(req: Request) {
  try {
    const session = await requireSession();
    const body = schema.parse(await req.json());
    if (typeof body.aiEnabled === "boolean") {
      await sql(
        `update users set ai_enabled = $1, updated_at = NOW() where id = $2`,
        [body.aiEnabled, session.id],
      );
    }
    if (body.displayName !== undefined) {
      await sql(
        `update users set display_name = $1, updated_at = NOW() where id = $2`,
        [body.displayName, session.id],
      );
    }
    const user = await sqlOne<UserRow>(`select * from users where id = $1`, [
      session.id,
    ]);
    return json({
      aiEnabled: user?.ai_enabled,
      displayName: user?.display_name,
      email: user?.email,
    });
  } catch (error) {
    return errorMessage(error);
  }
}
