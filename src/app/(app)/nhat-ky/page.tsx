"use client";

import Link from "next/link";
import { useEffect, useState } from "react";

type Day = {
  id: string;
  day_date: string;
  title: string;
  entry_count: number;
};

export default function NhatKyPage() {
  const [days, setDays] = useState<Day[]>([]);
  const [q, setQ] = useState("");
  const [from, setFrom] = useState("");
  const [to, setTo] = useState("");
  const [loading, setLoading] = useState(true);

  async function load(params?: { q?: string; from?: string; to?: string }) {
    setLoading(true);
    const sp = new URLSearchParams();
    if (params?.q) sp.set("q", params.q);
    if (params?.from) sp.set("from", params.from);
    if (params?.to) sp.set("to", params.to);
    const res = await fetch(`/api/journal/days?${sp.toString()}`);
    const data = await res.json();
    setDays(data.days || []);
    setLoading(false);
  }

  useEffect(() => {
    void load();
  }, []);

  return (
    <div className="space-y-5">
      <header className="animate-rise">
        <h1 className="font-display text-4xl text-ink">Nhật ký</h1>
        <p className="mt-2 text-[var(--ink-soft)]">
          Tìm theo ngày, khoảng tuần/tháng/năm hoặc nội dung.
        </p>
      </header>

      <form
        className="glass-panel animate-rise grid gap-3 rounded-3xl p-4 sm:grid-cols-4"
        onSubmit={(e) => {
          e.preventDefault();
          void load({ q, from, to });
        }}
      >
        <input
          className="input-field sm:col-span-2"
          placeholder="Tìm trong nội dung…"
          value={q}
          onChange={(e) => setQ(e.target.value)}
        />
        <input
          type="date"
          className="input-field"
          value={from}
          onChange={(e) => setFrom(e.target.value)}
        />
        <input
          type="date"
          className="input-field"
          value={to}
          onChange={(e) => setTo(e.target.value)}
        />
        <button type="submit" className="btn btn-primary sm:col-span-4">
          Lọc
        </button>
      </form>

      {loading ? (
        <p className="text-[var(--ink-soft)]">Đang tải…</p>
      ) : days.length === 0 ? (
        <p className="text-[var(--ink-soft)]">Chưa có bài phù hợp.</p>
      ) : (
        <ul className="space-y-2">
          {days.map((day) => {
            const date = String(day.day_date).slice(0, 10);
            return (
              <li key={day.id}>
                <Link
                  href={`/nhat-ky/${date}`}
                  className="glass-panel flex items-center justify-between rounded-2xl px-4 py-3 transition hover:bg-white/80"
                >
                  <div>
                    <div className="font-medium">{day.title}</div>
                    <div className="text-xs text-[var(--ink-soft)]">{date}</div>
                  </div>
                  <div className="text-sm text-[var(--ink-soft)]">
                    {day.entry_count} lần đăng
                  </div>
                </Link>
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
}
