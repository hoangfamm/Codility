"use client";

import { useState } from "react";

type Analysis = {
  foods?: Array<{
    name: string;
    calories: number | null;
    estimated?: boolean;
    note?: string;
  }>;
  gifts?: Array<{ item: string; from?: string; note?: string }>;
  locations?: string[];
  moods?: string[];
  expenses?: Array<{
    item: string;
    amount: number | null;
    currency?: string;
    estimated?: boolean;
  }>;
  health?: Array<{ activity: string; note?: string }>;
  insight?: string;
};

type Props = {
  entryId: string;
  analysis: Analysis | null;
  onUpdated: () => void;
  onReanalyze: () => Promise<void>;
};

function Section({
  title,
  children,
}: {
  title: string;
  children: React.ReactNode;
}) {
  return (
    <div className="rounded-2xl bg-white/55 px-3.5 py-3">
      <div className="mb-2 text-xs font-semibold uppercase tracking-[0.14em] text-[var(--ink-soft)]">
        {title}
      </div>
      {children}
    </div>
  );
}

export function AnalysisThread({
  entryId,
  analysis,
  onUpdated,
  onReanalyze,
}: Props) {
  const [busy, setBusy] = useState(false);
  const [insight, setInsight] = useState(analysis?.insight || "");
  const [saving, setSaving] = useState(false);

  if (!analysis) return null;

  async function saveInsight() {
    setSaving(true);
    try {
      await fetch(`/api/journal/entries/${entryId}/analysis`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ insight }),
      });
      onUpdated();
    } finally {
      setSaving(false);
    }
  }

  async function reanalyze() {
    setBusy(true);
    try {
      await onReanalyze();
    } finally {
      setBusy(false);
    }
  }

  const hasAny =
    (analysis.foods?.length || 0) +
      (analysis.gifts?.length || 0) +
      (analysis.locations?.length || 0) +
      (analysis.moods?.length || 0) +
      (analysis.expenses?.length || 0) +
      (analysis.health?.length || 0) >
      0 || Boolean(analysis.insight);

  return (
    <div className="thread-rail ml-1 space-y-2 pl-5 animate-rise">
      {!hasAny ? (
        <p className="text-sm text-[var(--ink-soft)]">
          Chưa rút được trường nào — thử Phân tích lại hoặc chỉnh tay.
        </p>
      ) : null}

      {analysis.foods && analysis.foods.length > 0 ? (
        <Section title="Đồ ăn & calo">
          <ul className="space-y-1.5 text-sm">
            {analysis.foods.map((f, i) => (
              <li key={`${f.name}-${i}`}>
                <span className="font-medium">{f.name}</span>
                {f.calories != null ? (
                  <span className="text-[var(--ink-soft)]">
                    {" "}
                    · {f.calories} calo
                    {f.estimated ? " (ước lượng)" : ""}
                  </span>
                ) : null}
              </li>
            ))}
          </ul>
        </Section>
      ) : null}

      {analysis.gifts && analysis.gifts.length > 0 ? (
        <Section title="Quà tặng">
          <ul className="space-y-1.5 text-sm">
            {analysis.gifts.map((g, i) => (
              <li key={`${g.item}-${i}`}>
                <span className="font-medium">{g.item}</span>
                {g.from ? (
                  <span className="text-[var(--ink-soft)]"> · từ {g.from}</span>
                ) : null}
              </li>
            ))}
          </ul>
        </Section>
      ) : null}

      {analysis.expenses && analysis.expenses.length > 0 ? (
        <Section title="Chi tiêu">
          <ul className="space-y-1.5 text-sm">
            {analysis.expenses.map((e, i) => (
              <li key={`${e.item}-${i}`}>
                <span className="font-medium">{e.item}</span>
                {e.amount != null ? (
                  <span className="text-[var(--ink-soft)]">
                    {" "}
                    · {e.amount.toLocaleString("vi-VN")} {e.currency || "VND"}
                    {e.estimated ? " (ước lượng)" : ""}
                  </span>
                ) : null}
              </li>
            ))}
          </ul>
        </Section>
      ) : null}

      {analysis.health && analysis.health.length > 0 ? (
        <Section title="Sức khỏe / gym">
          <ul className="space-y-1.5 text-sm">
            {analysis.health.map((h, i) => (
              <li key={`${h.activity}-${i}`}>
                <span className="font-medium">{h.activity}</span>
                {h.note ? (
                  <span className="text-[var(--ink-soft)]"> · {h.note}</span>
                ) : null}
              </li>
            ))}
          </ul>
        </Section>
      ) : null}

      {analysis.locations && analysis.locations.length > 0 ? (
        <Section title="Địa điểm">
          <p className="text-sm">{analysis.locations.join(" · ")}</p>
        </Section>
      ) : null}

      {analysis.moods && analysis.moods.length > 0 ? (
        <Section title="Cảm xúc">
          <p className="text-sm">{analysis.moods.join(" · ")}</p>
        </Section>
      ) : null}

      <Section title="Insight">
        <textarea
          className="input-field min-h-[72px]"
          value={insight}
          onChange={(e) => setInsight(e.target.value)}
          onBlur={saveInsight}
        />
        <div className="mt-2 flex items-center justify-between gap-2">
          <span className="text-xs text-[var(--ink-soft)]">
            {saving ? "Đang lưu…" : "Tự lưu khi rời ô"}
          </span>
          <button
            type="button"
            className="btn btn-ghost text-xs"
            disabled={busy}
            onClick={reanalyze}
          >
            {busy ? "Đang phân tích…" : "Phân tích lại"}
          </button>
        </div>
      </Section>
    </div>
  );
}
