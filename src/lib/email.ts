import nodemailer from "nodemailer";

type MailInput = {
  to: string;
  subject: string;
  text: string;
  html?: string;
};

function hasSmtp() {
  return Boolean(
    process.env.SMTP_HOST?.trim() &&
      process.env.SMTP_USER?.trim() &&
      process.env.SMTP_PASS?.trim(),
  );
}

export async function sendEmail(input: MailInput) {
  if (!hasSmtp()) {
    console.info("[email:mock]", {
      to: input.to,
      subject: input.subject,
      text: input.text,
    });
    return { mocked: true as const };
  }

  const port = Number(process.env.SMTP_PORT || "587");
  const transporter = nodemailer.createTransport({
    host: process.env.SMTP_HOST,
    port,
    secure: port === 465,
    auth: {
      user: process.env.SMTP_USER,
      pass: process.env.SMTP_PASS,
    },
  });

  await transporter.sendMail({
    from: process.env.SMTP_FROM || process.env.SMTP_USER,
    to: input.to,
    subject: input.subject,
    text: input.text,
    html: input.html || `<pre>${input.text}</pre>`,
  });

  return { mocked: false as const };
}

export function otpEmail(code: string, purpose: "verify" | "reset") {
  const action =
    purpose === "verify" ? "xác thực email" : "đặt lại mật khẩu";
  return {
    subject: `Viết đi! — Mã OTP ${action}`,
    text: `Mã OTP của bạn là ${code}. Mã có hiệu lực trong 10 phút.\n\nNếu bạn không yêu cầu, hãy bỏ qua email này.`,
  };
}

export function reminderEmail(params: {
  today: string[];
  overdue: string[];
  dateLabel: string;
}) {
  const lines = [
    `Chào bạn, đây là nhắc việc từ Viết đi! (${params.dateLabel})`,
    "",
  ];
  if (params.today.length) {
    lines.push("Việc hôm nay:");
    params.today.forEach((t) => lines.push(`• ${t}`));
    lines.push("");
  }
  if (params.overdue.length) {
    lines.push("Việc quá hạn:");
    params.overdue.forEach((t) => lines.push(`• ${t}`));
    lines.push("");
  }
  lines.push("Mở app để đánh dấu hoàn thành nhé.");
  return {
    subject: `Viết đi! — Việc cần làm ${params.dateLabel}`,
    text: lines.join("\n"),
  };
}
