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

Cần `FLY_API_TOKEN` (tạo tại https://fly.io/user/personal_access_tokens hoặc `fly tokens create deploy`).

```bash
fly apps create viet-di --org personal   # đổi tên nếu bị trùng
fly postgres create --name viet-di-db --region sin
fly postgres attach viet-di-db -a viet-di
fly secrets set AUTH_SECRET="$(openssl rand -hex 32)" CRON_SECRET="$(openssl rand -hex 24)"
# tuỳ chọn: OPENAI_API_KEY, SMTP_HOST, SMTP_PORT, SMTP_USER, SMTP_PASS, SMTP_FROM
fly deploy
```

Cron nhắc việc mỗi ngày 02:00 UTC (= 09:00 Asia/Saigon):

```bash
curl -X POST https://viet-di.fly.dev/api/cron/reminders \
  -H "Authorization: Bearer $CRON_SECRET"
```

## Stack

Next.js · Postgres/PGlite · session JWT · OpenAI `gpt-4o-mini` (rẻ) · Nodemailer
