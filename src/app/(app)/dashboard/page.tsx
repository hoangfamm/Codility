"use client";

import { useEffect, useState } from "react";
import { AppHeader } from "@/components/AppHeader";

type Dash = {
  range: string;
  label: string;
  prevLabel: string;
  from: string;
  to: string;
  current: {
    entryCount: number;
    dayCount: number;
    calories: number;
    spend: number;
    giftCount: number;
    healthCount: number;
    todosCompleted: number;
    todosOpen: number;
    topFoods: Array<{ name: string; count: number }>;
    topMoods: Array<{ name: string; count: number }>;
    sampleInsight: string | null;
  };
  deltas: Record<string, number>;
  highlights: string[];
};

function Delta({ value }: { value: number }) {
  if (!value) return <span className="text-black/40">0</span>;
  const positive = value > 0;
  return (
    <span className={positive ? "text-[var(--ok)]" : "text-[var(--warn)]"}>
      {positive ? "+" : ""}
      {value}
    </span>
  );
}

const statTones = [
  "bg-[var(--pastel-blue)]",
  "bg-[var(--pastel-orange)]",
  "bg-[var(--pastel-yellow)]",
  "bg-[var(--pastel-pink)]",
  "bg-[var(--pastel-green)]",
  "bg-[var(--pastel-lilac)]",
];

export default function DashboardPage() {
  const [range, setRange] = useState<"week" | "month" | "year">("week");
  const [data, setData] = useState<Dash | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    setLoading(true);
    void fetch(`/api/dashboard?range=${range}`)
      .then((r) => r.json())
      .then((d) => setData(d))
      .finally(() => setLoading(false));
  }, [range]);

  return (
    <div className="safe-bottom min-h-screen">
      <AppHeader title="Thống kê ngày viết" />
      <section className="sheet relative -mt-8 px-4 pb-8 pt-5">
        <div className="mb-4 flex gap-2">
          {(
            [
              ["week", "Tuần"],
              ["month", "Tháng"],
              ["year", "Năm"],
            ] as const
          ).map(([value, label]) => (
            <button
              key={value}
              type="button"
              className={`rounded-full px-4 py-2 text-sm font-semibold ${
                range === value ? "bg-black text-white" : "bg-[#f3f4f6] text-black/60"
              }`}
              onClick={() => setRange(value)}
            >
              {label}
            </button>
          ))}
        </div>

        {loading || !data ? (
          <p className="text-[var(--ink-soft)]">Đang tính…</p>
        ) : (
          <div className="space-y-4">
            <div className="rounded-[24px] bg-[#111] p-5 text-white">
              <p className="text-xs uppercase tracking-[0.14em] text-white/50">
                {data.label} · {data.from} → {data.to}
              </p>
              <ul className="mt-4 space-y-2 text-[15px] leading-relaxed">
                {data.highlights.map((h) => (
                  <li key={h}>{h}</li>
                ))}
              </ul>
            </div>

            <div className="grid grid-cols-2 gap-3">
              {[
                ["Lần viết", data.current.entryCount, data.deltas.entryCount],
                ["Calo", data.current.calories, data.deltas.calories],
                ["Chi tiêu", data.current.spend, data.deltas.spend],
                ["Quà", data.current.giftCount, data.deltas.giftCount],
                ["Gym/SK", data.current.healthCount, data.deltas.healthCount],
                [
                  "Việc xong",
                  data.current.todosCompleted,
                  data.deltas.todosCompleted,
                ],
              ].map(([label, value, delta], i) => (
                <div
                  key={String(label)}
                  className={`rounded-[22px] p-4 ${statTones[i % statTones.length]}`}
                >
                  <div className="text-xs font-semibold text-black/50">{label}</div>
                  <div className="font-display mt-2 text-3xl font-extrabold">
                    {value as number}
                  </div>
                  <div className="mt-1 text-xs text-black/45">
                    vs {data.prevLabel}: <Delta value={delta as number} />
                  </div>
                </div>
              ))}
            </div>

            <div className="grid gap-3">
              <div className="card-soft p-4">
                <div className="text-xs font-semibold uppercase tracking-[0.12em] text-black/45">
                  Top đồ ăn
                </div>
                <ul className="mt-3 space-y-2 text-sm">
                  {data.current.topFoods.length ? (
                    data.current.topFoods.map((f) => (
                      <li key={f.name} className="flex justify-between gap-3">
                        <span className="font-medium">{f.name}</span>
                        <span className="text-black/40">{f.count}</span>
                      </li>
                    ))
                  ) : (
                    <li className="text-black/40">Chưa có</li>
                  )}
                </ul>
              </div>
              <div className="card-soft p-4">
                <div className="text-xs font-semibold uppercase tracking-[0.12em] text-black/45">
                  Cảm xúc
                </div>
                <ul className="mt-3 space-y-2 text-sm">
                  {data.current.topMoods.length ? (
                    data.current.topMoods.map((m) => (
                      <li key={m.name} className="flex justify-between gap-3">
                        <span className="font-medium">{m.name}</span>
                        <span className="text-black/40">{m.count}</span>
                      </li>
                    ))
                  ) : (
                    <li className="text-black/40">Chưa có</li>
                  )}
                </ul>
              </div>
            </div>
          </div>
        )}
      </section>
    </div>
  );
}
