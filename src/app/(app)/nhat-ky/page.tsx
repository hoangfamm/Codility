"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { AppHeader } from "@/components/AppHeader";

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
    <div className="safe-bottom min-h-screen">
      <AppHeader title="Kho nhật ký của bạn" />
      <section className="sheet relative z-10 -mt-8 px-4 pb-8 pt-5">
        <form
          className="mb-4 space-y-3 overflow-hidden"
          onSubmit={(e) => {
            e.preventDefault();
            void load({ q, from, to });
          }}
        >
          <input
            className="input-field"
            placeholder="Tìm trong nội dung…"
            value={q}
            onChange={(e) => setQ(e.target.value)}
          />
          <div className="grid grid-cols-1 gap-3">
            <label className="block min-w-0">
              <span className="mb-1.5 block text-xs font-semibold text-black/45">
                Từ ngày
              </span>
              <input
                type="date"
                className="date-input input-field"
                value={from}
                onChange={(e) => setFrom(e.target.value)}
              />
            </label>
            <label className="block min-w-0">
              <span className="mb-1.5 block text-xs font-semibold text-black/45">
                Đến ngày
              </span>
              <input
                type="date"
                className="date-input input-field"
                value={to}
                onChange={(e) => setTo(e.target.value)}
              />
            </label>
          </div>
          <button type="submit" className="btn btn-primary w-full">
            Lọc
          </button>
        </form>

        {loading ? (
          <p className="text-[var(--ink-soft)]">Đang tải…</p>
        ) : days.length === 0 ? (
          <p className="text-[var(--ink-soft)]">Chưa có bài phù hợp.</p>
        ) : (
          <ul className="space-y-3">
            {days.map((day, i) => {
              const date = String(day.day_date).slice(0, 10);
              const tone = [
                "bg-[var(--pastel-pink)]",
                "bg-[var(--pastel-blue)]",
                "bg-[var(--pastel-orange)]",
                "bg-[var(--pastel-green)]",
              ][i % 4];
              return (
                <li key={day.id}>
                  <Link
                    href={`/nhat-ky/${date}`}
                    className={`flex items-center justify-between rounded-[22px] px-4 py-4 ${tone}`}
                  >
                    <div className="min-w-0 pr-3">
                      <div className="font-display font-bold">{day.title}</div>
                      <div className="text-xs text-black/50">{date}</div>
                    </div>
                    <div className="shrink-0 rounded-full bg-white/70 px-3 py-1 text-xs font-semibold">
                      {day.entry_count} lần
                    </div>
                  </Link>
                </li>
              );
            })}
          </ul>
        )}
      </section>
    </div>
  );
}
