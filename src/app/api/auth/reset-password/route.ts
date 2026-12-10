import bcrypt from "bcryptjs";
import { z } from "zod";
import { sql } from "@/lib/db";
import { errorMessage, json } from "@/lib/http";
import { consumeOtp } from "@/lib/otp";

const schema = z.object({
  email: z.string().email(),
  code: z.string().min(4).max(10),
  password: z.string().min(8, "Mật khẩu tối thiểu 8 ký tự"),
});

export async function POST(req: Request) {
  try {
    const body = schema.parse(await req.json());
    const email = body.email.toLowerCase().trim();
    const ok = await consumeOtp(email, "reset", body.code);
    if (!ok) return json({ error: "OTP không hợp lệ hoặc đã hết hạn" }, 400);

    const passwordHash = await bcrypt.hash(body.password, 10);
    await sql(
      `update users set password_hash = $1, email_verified = true, updated_at = NOW()
       where email = $2`,
      [passwordHash, email],
    );
    return json({ ok: true, message: "Đã đổi mật khẩu" });
  } catch (error) {
    return errorMessage(error);
  }
}
