# Viết đi!

Nhật ký cá nhân bằng tiếng Việt: viết nhiều lần trong một ngày, AI gom thông tin thành các trường (đồ ăn, quà, việc cần làm, …), dashboard tuần/tháng/năm, và email nhắc việc lúc **9:00 sáng (Asia/Saigon)**.

## Chạy local

```bash
npm install
npm run dev
```

Mở [http://localhost:3000](http://localhost:3000).

Khi chưa cấu hình SMTP, mã OTP hiện trên UI / log server (chế độ mock). Khi chưa có `OPENAI_API_KEY`, hệ thống dùng bộ phân tích heuristic.

## Biến môi trường

Xem `.env.example`.

## Deploy Fly.io

1. Tạo Postgres trên Fly và set `DATABASE_URL`
2. Set `AUTH_SECRET`, SMTP, `OPENAI_API_KEY` (tuỳ chọn), `CRON_SECRET`
3. `fly launch` / `fly deploy` (đã có `fly.toml`)
4. Cron gọi mỗi ngày 02:00 UTC:

```bash
curl -X POST https://<app>.fly.dev/api/cron/reminders \
  -H "Authorization: Bearer $CRON_SECRET"
```

## Stack

Next.js · Postgres/PGlite · session JWT · OpenAI `gpt-4o-mini` (rẻ) · Nodemailer
