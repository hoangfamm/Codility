import { z } from "zod";
import { sqlOne } from "@/lib/db";
import { errorMessage, json } from "@/lib/http";
import { issueOtp } from "@/lib/otp";

const schema = z.object({
  email: z.string().email(),
});

export async function POST(req: Request) {
  try {
    const body = schema.parse(await req.json());
    const email = body.email.toLowerCase().trim();
    const user = await sqlOne(`select id from users where email = $1`, [email]);
    // Always ok to avoid email enumeration; only send if exists.
    if (user) {
      const otp = await issueOtp(email, "reset");
      return json({
        ok: true,
        message: "Nếu email tồn tại, mã OTP đã được gửi",
        ...(otp.devCode ? { devCode: otp.devCode } : {}),
      });
    }
    return json({
      ok: true,
      message: "Nếu email tồn tại, mã OTP đã được gửi",
    });
  } catch (error) {
    return errorMessage(error);
  }
}
