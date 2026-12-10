import { sqlOne } from "@/lib/db";
import { errorMessage, json } from "@/lib/http";
import { getSession } from "@/lib/session";
import type { UserRow } from "@/lib/types";

export async function GET() {
  try {
    const session = await getSession();
    if (!session) return json({ user: null });
    const user = await sqlOne<UserRow>(`select * from users where id = $1`, [
      session.id,
    ]);
    if (!user) return json({ user: null });
    return json({
      user: {
        id: user.id,
        email: user.email,
        displayName: user.display_name,
        aiEnabled: user.ai_enabled,
        emailVerified: user.email_verified,
      },
    });
  } catch (error) {
    return errorMessage(error);
  }
}
