import { z } from "zod";
import { sql } from "@/lib/db";
import { errorMessage, json } from "@/lib/http";
import { consumeOtp } from "@/lib/otp";
import { createSession } from "@/lib/session";
import { sqlOne } from "@/lib/db";
import type { UserRow } from "@/lib/types";

const schema = z.object({
  email: z.string().email(),
  code: z.string().min(4).max(10),
});

export async function POST(req: Request) {
  try {
    const body = schema.parse(await req.json());
    const email = body.email.toLowerCase().trim();
    const ok = await consumeOtp(email, "verify", body.code);
    if (!ok) return json({ error: "OTP không hợp lệ hoặc đã hết hạn" }, 400);

    await sql(
      `update users set email_verified = true, updated_at = NOW() where email = $1`,
      [email],
    );
    const user = await sqlOne<UserRow>(`select * from users where email = $1`, [
      email,
    ]);
    if (!user) return json({ error: "Không tìm thấy tài khoản" }, 404);

    await createSession({ id: user.id, email: user.email });
    return json({
      ok: true,
      user: {
        id: user.id,
        email: user.email,
        displayName: user.display_name,
        aiEnabled: user.ai_enabled,
      },
    });
  } catch (error) {
    return errorMessage(error);
  }
}
