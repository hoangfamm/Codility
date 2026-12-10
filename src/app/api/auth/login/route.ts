import bcrypt from "bcryptjs";
import { z } from "zod";
import { sqlOne } from "@/lib/db";
import { errorMessage, json } from "@/lib/http";
import { issueOtp } from "@/lib/otp";
import { createSession } from "@/lib/session";
import type { UserRow } from "@/lib/types";

const schema = z.object({
  email: z.string().email(),
  password: z.string().min(1),
});

export async function POST(req: Request) {
  try {
    const body = schema.parse(await req.json());
    const email = body.email.toLowerCase().trim();
    const user = await sqlOne<UserRow>(`select * from users where email = $1`, [
      email,
    ]);
    if (!user) return json({ error: "Email hoặc mật khẩu không đúng" }, 401);

    const valid = await bcrypt.compare(body.password, user.password_hash);
    if (!valid) return json({ error: "Email hoặc mật khẩu không đúng" }, 401);

    if (!user.email_verified) {
      const otp = await issueOtp(email, "verify");
      return json(
        {
          error: "Email chưa xác thực",
          needsVerification: true,
          email,
          ...(otp.devCode ? { devCode: otp.devCode } : {}),
        },
        403,
      );
    }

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
