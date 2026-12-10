"use client";

import { useEffect, useState } from "react";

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
  raw_model?: string | null;
};

type Props = {
  entryId: string;
  analysis: Analysis | null;
  onUpdated: () => void;
  onReanalyze: () => Promise<void>;
};

function ChipCard({
  tone,
  label,
  children,
}: {
  tone: string;
  label: string;
  children: React.ReactNode;
}) {
  return (
    <div className={`rounded-[20px] p-3.5 ${tone}`}>
      <div className="tag-pill mb-2 bg-white/70 text-black/70">{label}</div>
      <div className="space-y-1.5 text-sm leading-relaxed text-black/85">
        {children}
      </div>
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

  useEffect(() => {
    setInsight(analysis?.insight || "");
  }, [analysis?.insight]);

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

  const model = analysis.raw_model || "";
  const isHeuristic = model.startsWith("heuristic");

  return (
    <div className="mt-3 space-y-2.5 animate-rise">
      <p
        className={`rounded-2xl px-3 py-2 text-xs leading-relaxed ${
          isHeuristic
            ? "bg-[var(--pastel-yellow)] text-black/70"
            : "bg-[var(--pastel-green)] text-black/70"
        }`}
      >
        {isHeuristic
          ? "Đang dùng bộ lọc local (chưa gắn OpenAI) — kết quả mang tính ước lượng. Gắn OPENAI_API_KEY để phân tích thông minh hơn."
          : `Phân tích bởi AI (${model}).`}
      </p>
      {!hasAny ? (
        <p className="text-sm text-[var(--ink-soft)]">
          Chưa rút được trường nào — thử Phân tích lại.
        </p>
      ) : null}

      {analysis.foods && analysis.foods.length > 0 ? (
        <ChipCard tone="bg-[var(--pastel-orange)]" label="Đồ ăn & calo">
          {analysis.foods.map((f, i) => (
            <div key={`${f.name}-${i}`}>
              <span className="font-semibold">{f.name}</span>
              {f.calories != null ? (
                <span className="text-black/55">
                  {" "}
                  · {f.calories} calo
                  {f.estimated ? " (ước lượng)" : ""}
                </span>
              ) : null}
            </div>
          ))}
        </ChipCard>
      ) : null}

      {analysis.gifts && analysis.gifts.length > 0 ? (
        <ChipCard tone="bg-[var(--pastel-pink)]" label="Quà tặng">
          {analysis.gifts.map((g, i) => (
            <div key={`${g.item}-${i}`}>
              <span className="font-semibold">{g.item}</span>
              {g.from ? (
                <span className="text-black/55"> · từ {g.from}</span>
              ) : null}
            </div>
          ))}
        </ChipCard>
      ) : null}

      {analysis.health && analysis.health.length > 0 ? (
        <ChipCard tone="bg-[var(--pastel-green)]" label="Sức khỏe / gym">
          {analysis.health.map((h, i) => (
            <div key={`${h.activity}-${i}`}>
              <span className="font-semibold">{h.activity}</span>
              {h.note ? (
                <span className="text-black/55"> · {h.note}</span>
              ) : null}
            </div>
          ))}
        </ChipCard>
      ) : null}

      {analysis.expenses && analysis.expenses.length > 0 ? (
        <ChipCard tone="bg-[var(--pastel-yellow)]" label="Chi tiêu">
          {analysis.expenses.map((e, i) => (
            <div key={`${e.item}-${i}`}>
              <span className="font-semibold">{e.item}</span>
              {e.amount != null ? (
                <span className="text-black/55">
                  {" "}
                  · {e.amount.toLocaleString("vi-VN")} {e.currency || "VND"}
                  {e.estimated ? " (ước lượng)" : ""}
                </span>
              ) : null}
            </div>
          ))}
        </ChipCard>
      ) : null}

      {analysis.locations && analysis.locations.length > 0 ? (
        <ChipCard tone="bg-[var(--pastel-blue)]" label="Địa điểm">
          <p>{analysis.locations.join(" · ")}</p>
        </ChipCard>
      ) : null}

      {analysis.moods && analysis.moods.length > 0 ? (
        <ChipCard tone="bg-[var(--pastel-lilac)]" label="Cảm xúc">
          <p>{analysis.moods.join(" · ")}</p>
        </ChipCard>
      ) : null}

      <div className="rounded-[20px] border border-[var(--line)] bg-white p-3.5">
        <div className="tag-pill mb-2 bg-[#f3f4f6]">Insight</div>
        <textarea
          className="input-field min-h-[72px] bg-white"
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
            className="btn btn-ghost px-3 py-2 text-xs"
            disabled={busy}
            onClick={reanalyze}
          >
            {busy ? "Đang phân tích…" : "Phân tích lại"}
          </button>
        </div>
      </div>
    </div>
  );
}
