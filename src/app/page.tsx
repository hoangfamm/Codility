import Link from "next/link";
import { redirect } from "next/navigation";
import { getSession } from "@/lib/session";

export default async function HomePage() {
  const session = await getSession();
  if (session) redirect("/viet");

  return (
    <main className="relative mx-auto flex min-h-screen max-w-3xl flex-col justify-between px-5 pb-10 pt-8">
      <div className="animate-rise">
        <p className="text-sm uppercase tracking-[0.2em] text-[var(--ink-soft)]">
          Nhật ký riêng tư
        </p>
        <h1 className="font-display brand-underline mt-4 text-6xl leading-[0.95] text-ink sm:text-7xl">
          Viết đi!
        </h1>
        <p className="mt-5 max-w-md text-lg text-[var(--ink-soft)] animate-rise-delay">
          Viết tự do trong ngày. Hệ thống gom đồ ăn, quà, việc cần làm và cảm xúc
          thành các nhánh gọn dưới mỗi lần viết.
        </p>
        <div className="mt-8 flex flex-wrap gap-3">
          <Link href="/dang-ky" className="btn btn-primary px-6">
            Bắt đầu viết
          </Link>
          <Link href="/dang-nhap" className="btn btn-ghost px-6">
            Đăng nhập
          </Link>
        </div>
      </div>

      <div className="mt-16 grid gap-4 animate-rise-delay sm:grid-cols-3">
        {[
          "Nhiều lần viết / một ngày",
          "AI điền field thông minh",
          "Dashboard tuần · tháng · năm",
        ].map((item) => (
          <div
            key={item}
            className="border-t border-[var(--line)] pt-3 text-sm text-[var(--ink-soft)]"
          >
            {item}
          </div>
        ))}
      </div>
    </main>
  );
}
