"use client";

import { useEffect, useState } from "react";

export default function CaiDatPage() {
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

  if (loading) return <p className="text-[var(--ink-soft)]">Đang tải…</p>;

  return (
    <div className="space-y-5">
      <header className="animate-rise">
        <h1 className="font-display text-4xl text-ink">Cài đặt</h1>
        <p className="mt-2 text-[var(--ink-soft)]">
          Tài khoản riêng tư. Có thể tắt gửi nội dung sang AI.
        </p>
      </header>

      <form
        onSubmit={save}
        className="glass-panel animate-rise space-y-4 rounded-3xl p-5"
      >
        <div>
          <label className="text-xs uppercase tracking-[0.14em] text-[var(--ink-soft)]">
            Email
          </label>
          <div className="mt-1 text-[15px]">{email}</div>
        </div>
        <div>
          <label className="text-xs uppercase tracking-[0.14em] text-[var(--ink-soft)]">
            Tên gọi
          </label>
          <input
            className="input-field mt-1"
            value={displayName}
            onChange={(e) => setDisplayName(e.target.value)}
          />
        </div>
        <label className="flex items-start gap-3 text-sm">
          <input
            type="checkbox"
            className="mt-1"
            checked={aiEnabled}
            onChange={(e) => setAiEnabled(e.target.checked)}
          />
          <span>
            Bật AI phân tích nhật ký
            <span className="mt-1 block text-[var(--ink-soft)]">
              Tắt thì hệ thống dùng bộ lọc heuristic local, không gọi model bên
              ngoài.
            </span>
          </span>
        </label>
        <button className="btn btn-primary" type="submit">
          Lưu
        </button>
        {message ? <p className="text-sm text-[var(--ok)]">{message}</p> : null}
      </form>
    </div>
  );
}
