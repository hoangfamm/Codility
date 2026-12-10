import bcrypt from "bcryptjs";
import { z } from "zod";
import { sql, sqlOne } from "@/lib/db";
import { errorMessage, json } from "@/lib/http";
import { issueOtp } from "@/lib/otp";
import { v4 as uuid } from "uuid";

const schema = z.object({
  email: z.string().email("Email không hợp lệ"),
  password: z.string().min(8, "Mật khẩu tối thiểu 8 ký tự"),
  displayName: z.string().trim().max(80).optional(),
});

export async function POST(req: Request) {
  try {
    const body = schema.parse(await req.json());
    const email = body.email.toLowerCase().trim();
    const existing = await sqlOne(`select id from users where email = $1`, [
      email,
    ]);
    if (existing) {
      return json({ error: "Email đã được đăng ký" }, 409);
    }

    const passwordHash = await bcrypt.hash(body.password, 10);
    await sql(
      `insert into users (id, email, password_hash, email_verified, display_name)
       values ($1,$2,$3,false,$4)`,
      [uuid(), email, passwordHash, body.displayName || null],
    );

    const otp = await issueOtp(email, "verify");
    return json({
      ok: true,
      email,
      message: "Đã gửi mã OTP tới email của bạn",
      ...(otp.devCode ? { devCode: otp.devCode } : {}),
    });
  } catch (error) {
    return errorMessage(error);
  }
}
