import { randomInt } from "node:crypto";
import { v4 as uuid } from "uuid";
import { sql, sqlOne } from "@/lib/db";
import { otpEmail, sendEmail } from "@/lib/email";

export async function issueOtp(email: string, purpose: "verify" | "reset") {
  const code = String(randomInt(100000, 999999));
  const id = uuid();
  await sql(
    `insert into otp_tokens (id, email, code, purpose, expires_at)
     values ($1, $2, $3, $4, NOW() + interval '10 minutes')`,
    [id, email.toLowerCase(), code, purpose],
  );

  const mail = otpEmail(code, purpose);
  const result = await sendEmail({
    to: email,
    subject: mail.subject,
    text: mail.text,
  });

  return {
    mocked: result.mocked,
    /** Only returned when SMTP is mocked so local/dev can verify. */
    devCode: result.mocked ? code : undefined,
  };
}

export async function consumeOtp(
  email: string,
  purpose: "verify" | "reset",
  code: string,
) {
  const row = await sqlOne<{ id: string }>(
    `select id from otp_tokens
     where email = $1 and purpose = $2 and code = $3
       and consumed_at is null and expires_at > NOW()
     order by created_at desc
     limit 1`,
    [email.toLowerCase(), purpose, code.trim()],
  );
  if (!row) return false;
  await sql(`update otp_tokens set consumed_at = NOW() where id = $1`, [
    row.id,
  ]);
  return true;
}
