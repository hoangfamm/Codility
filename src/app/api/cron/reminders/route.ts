import { format } from "date-fns";
import { v4 as uuid } from "uuid";
import { nowInSaigon } from "@/lib/dates";
import { sql } from "@/lib/db";
import { reminderEmail, sendEmail } from "@/lib/email";
import { errorMessage, json } from "@/lib/http";

export async function POST(req: Request) {
  try {
    const secret = process.env.CRON_SECRET?.trim();
    const header = req.headers.get("authorization") || "";
    const token = header.startsWith("Bearer ") ? header.slice(7) : "";
    if (!secret || token !== secret) {
      return json({ error: "Unauthorized" }, 401);
    }

    const today = format(nowInSaigon(), "yyyy-MM-dd");
    const users = await sql<{ id: string; email: string }>(
      `select id, email from users where email_verified = true`,
    );

    let sent = 0;
    for (const user of users) {
      const already = await sql(
        `select id from reminder_logs where user_id = $1 and reminder_date = $2`,
        [user.id, today],
      );
      if (already.length) continue;

      const dueToday = await sql<{ title: string }>(
        `select title from todos
         where user_id = $1 and completed = false and due_date = $2::date
         order by created_at asc`,
        [user.id, today],
      );
      const overdue = await sql<{ title: string }>(
        `select title from todos
         where user_id = $1 and completed = false and due_date < $2::date
         order by due_date asc`,
        [user.id, today],
      );

      if (!dueToday.length && !overdue.length) {
        await sql(
          `insert into reminder_logs (id, user_id, reminder_date) values ($1,$2,$3)`,
          [uuid(), user.id, today],
        );
        continue;
      }

      const mail = reminderEmail({
        today: dueToday.map((t) => t.title),
        overdue: overdue.map((t) => t.title),
        dateLabel: today,
      });
      await sendEmail({ to: user.email, subject: mail.subject, text: mail.text });
      await sql(
        `insert into reminder_logs (id, user_id, reminder_date) values ($1,$2,$3)`,
        [uuid(), user.id, today],
      );
      sent += 1;
    }

    return json({ ok: true, sent, date: today });
  } catch (error) {
    return errorMessage(error);
  }
}
