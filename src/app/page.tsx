import Link from "next/link";
import { redirect } from "next/navigation";
import { getSession } from "@/lib/session";

export default async function HomePage() {
  const session = await getSession();
  if (session) redirect("/viet");

  return (
    <main className="relative mx-auto flex min-h-screen max-w-lg flex-col justify-between overflow-hidden bg-white px-6 pb-8 pt-10">
      <div className="pointer-events-none absolute inset-x-0 top-28 h-[280px] hero-lines opacity-70" />
      <div className="relative z-10 animate-rise">
        <h1 className="font-display text-5xl font-extrabold tracking-tight text-black sm:text-6xl">
          Viết đi!
        </h1>
        <p className="font-display mt-5 text-[1.65rem] font-bold leading-[1.15] tracking-tight text-black/80">
          Ghi lại ngày của bạn.
          <span className="mt-1 block text-black/35">Rồi để hệ thống sắp xếp.</span>
        </p>
        <p className="mt-4 max-w-sm text-[15px] leading-relaxed text-[var(--ink-soft)] animate-rise-delay">
          Viết tự do nhiều lần trong ngày. AI gom đồ ăn, quà, việc cần làm và cảm
          xúc thành các thẻ gọn dưới mỗi lần viết.
        </p>

        <div className="relative mt-10 min-h-[140px]">
          <span className="tag-pill float-soft absolute left-2 top-2 bg-[var(--pastel-pink)]">
            Đồ ăn
          </span>
          <span
            className="tag-pill float-soft absolute right-4 top-10 bg-[var(--pastel-blue)]"
            style={{ animationDelay: "0.4s" }}
          >
            Quà tặng
          </span>
          <span
            className="tag-pill float-soft absolute left-10 top-24 bg-[var(--pastel-green)]"
            style={{ animationDelay: "0.8s" }}
          >
            Gym
          </span>
          <span
            className="tag-pill float-soft absolute right-8 top-36 bg-[var(--pastel-orange)]"
            style={{ animationDelay: "1.1s" }}
          >
            Việc cần làm
          </span>
        </div>
      </div>

      <div className="relative z-10 space-y-3 animate-rise-delay">
        <Link href="/dang-ky" className="btn btn-primary w-full py-4 text-base">
          Bắt đầu viết
        </Link>
        <Link href="/dang-nhap" className="btn btn-ghost w-full py-4 text-base">
          Đăng nhập
        </Link>
      </div>
    </main>
  );
}
