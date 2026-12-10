"use client";

import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { AppHeader } from "@/components/AppHeader";

export default function CaiDatPage() {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [displayName, setDisplayName] = useState("");
  const [aiEnabled, setAiEnabled] = useState(true);
  const [message, setMessage] = useState("");
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    void fetch("/api/settings")
      .then((r) => r.json())
      .then((d) => {
        setEmail(d.email || "");
        setDisplayName(d.displayName || "");
        setAiEnabled(Boolean(d.aiEnabled));
      })
      .finally(() => setLoading(false));
  }, []);

  async function save(e: React.FormEvent) {
    e.preventDefault();
    const res = await fetch("/api/settings", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ displayName, aiEnabled }),
    });
    if (res.ok) setMessage("Đã lưu");
  }

  async function logout() {
    await fetch("/api/auth/logout", { method: "POST" });
    router.push("/dang-nhap");
    router.refresh();
  }

  if (loading) {
    return <div className="bg-[#111] px-5 py-10 text-white/70">Đang tải…</div>;
  }

  return (
    <div className="safe-bottom min-h-screen">
      <AppHeader title="Cài đặt tài khoản" />
      <section className="sheet relative -mt-8 px-4 pb-8 pt-5">
        <form onSubmit={save} className="space-y-4">
          <div className="card-soft p-4">
            <label className="text-xs font-semibold uppercase tracking-[0.12em] text-black/45">
              Email
            </label>
            <div className="mt-1 text-[15px] font-medium">{email}</div>
          </div>
          <div className="card-soft p-4">
            <label className="text-xs font-semibold uppercase tracking-[0.12em] text-black/45">
              Tên gọi
            </label>
            <input
              className="input-field mt-2"
              value={displayName}
              onChange={(e) => setDisplayName(e.target.value)}
            />
          </div>
          <label className="card-soft flex items-start gap-3 p-4 text-sm">
            <input
              type="checkbox"
              className="mt-1"
              checked={aiEnabled}
              onChange={(e) => setAiEnabled(e.target.checked)}
            />
            <span>
              <span className="font-semibold">Bật AI phân tích nhật ký</span>
              <span className="mt-1 block text-[var(--ink-soft)]">
                Khi có OPENAI_API_KEY trên server: dùng gpt-4o-mini. Chưa có key
                thì app dùng bộ lọc local (ước lượng). Tắt hẳn = luôn local, không
                gọi API ngoài.
              </span>
            </span>
          </label>
          <button className="btn btn-primary w-full" type="submit">
            Lưu
          </button>
          {message ? <p className="text-sm text-[var(--ok)]">{message}</p> : null}
        </form>

        <button
          type="button"
          className="btn btn-ghost mt-4 w-full"
          onClick={logout}
        >
          Đăng xuất
        </button>
      </section>
    </div>
  );
}
