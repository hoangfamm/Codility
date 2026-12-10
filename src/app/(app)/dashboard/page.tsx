"use client";

import { useEffect, useState } from "react";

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
  if (!value) return <span className="text-[var(--ink-soft)]">0</span>;
  const positive = value > 0;
  return (
    <span className={positive ? "text-[var(--ok)]" : "text-[var(--warn)]"}>
      {positive ? "+" : ""}
      {value}
    </span>
  );
}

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
    <div className="space-y-5">
      <header className="animate-rise">
        <h1 className="font-display text-4xl text-ink">Dashboard</h1>
        <p className="mt-2 text-[var(--ink-soft)]">
          Thống kê và insight theo tuần, tháng, năm.
        </p>
      </header>

      <div className="flex gap-2">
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
            className={`btn ${range === value ? "btn-primary" : "btn-ghost"}`}
            onClick={() => setRange(value)}
          >
            {label}
          </button>
        ))}
      </div>

      {loading || !data ? (
        <p className="text-[var(--ink-soft)]">Đang tính…</p>
      ) : (
        <>
          <section className="glass-panel animate-rise rounded-3xl p-5">
            <p className="text-xs uppercase tracking-[0.16em] text-[var(--ink-soft)]">
              {data.label} · {data.from} → {data.to}
            </p>
            <ul className="mt-4 space-y-2">
              {data.highlights.map((h) => (
                <li key={h} className="text-[15px] leading-relaxed">
                  {h}
                </li>
              ))}
            </ul>
          </section>

          <section className="grid gap-3 sm:grid-cols-2">
            {[
              ["Lần viết", data.current.entryCount, data.deltas.entryCount],
              ["Calo (ước lượng)", data.current.calories, data.deltas.calories],
              ["Chi tiêu", data.current.spend, data.deltas.spend],
              ["Quà", data.current.giftCount, data.deltas.giftCount],
              ["Gym/SK", data.current.healthCount, data.deltas.healthCount],
              [
                "Việc xong",
                data.current.todosCompleted,
                data.deltas.todosCompleted,
              ],
            ].map(([label, value, delta]) => (
              <div key={String(label)} className="glass-panel rounded-3xl p-4">
                <div className="text-xs uppercase tracking-[0.14em] text-[var(--ink-soft)]">
                  {label}
                </div>
                <div className="mt-2 font-display text-3xl">{value as number}</div>
                <div className="mt-1 text-xs text-[var(--ink-soft)]">
                  vs {data.prevLabel}: <Delta value={delta as number} />
                </div>
              </div>
            ))}
          </section>

          <section className="grid gap-3 sm:grid-cols-2">
            <div className="glass-panel rounded-3xl p-4">
              <div className="text-xs uppercase tracking-[0.14em] text-[var(--ink-soft)]">
                Top đồ ăn
              </div>
              <ul className="mt-3 space-y-2 text-sm">
                {data.current.topFoods.length ? (
                  data.current.topFoods.map((f) => (
                    <li key={f.name} className="flex justify-between gap-3">
                      <span>{f.name}</span>
                      <span className="text-[var(--ink-soft)]">{f.count}</span>
                    </li>
                  ))
                ) : (
                  <li className="text-[var(--ink-soft)]">Chưa có</li>
                )}
              </ul>
            </div>
            <div className="glass-panel rounded-3xl p-4">
              <div className="text-xs uppercase tracking-[0.14em] text-[var(--ink-soft)]">
                Cảm xúc
              </div>
              <ul className="mt-3 space-y-2 text-sm">
                {data.current.topMoods.length ? (
                  data.current.topMoods.map((m) => (
                    <li key={m.name} className="flex justify-between gap-3">
                      <span>{m.name}</span>
                      <span className="text-[var(--ink-soft)]">{m.count}</span>
                    </li>
                  ))
                ) : (
                  <li className="text-[var(--ink-soft)]">Chưa có</li>
                )}
              </ul>
            </div>
          </section>
        </>
      )}
    </div>
  );
}
