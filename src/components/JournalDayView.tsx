"use client";

import { useCallback, useEffect, useState } from "react";
import { EntryComposer, type EntryBundle } from "@/components/EntryComposer";
import { formatViDate } from "@/lib/dates";

type Day = {
  id: string;
  day_date: string;
  title: string;
};

type Bundle = {
  day: Day;
  entries: EntryBundle[];
};

export function JournalDayView({
  initialDate,
  endpoint,
}: {
  initialDate?: string;
  endpoint: string;
}) {
  const [bundle, setBundle] = useState<Bundle | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [adding, setAdding] = useState(false);

  const load = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      const res = await fetch(endpoint);
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Không tải được nhật ký");
      setBundle(data);
    } catch (e) {
      setError(e instanceof Error ? e.message : "Lỗi tải dữ liệu");
    } finally {
      setLoading(false);
    }
  }, [endpoint]);

  useEffect(() => {
    void load();
  }, [load]);

  function applyBundle(next: unknown) {
    if (next && typeof next === "object" && "day" in (next as object)) {
      setBundle(next as Bundle);
    } else {
      void load();
    }
  }

  async function addEntry(auto = false) {
    setAdding(true);
    try {
      const res = await fetch("/api/journal/entries", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          date: initialDate || bundle?.day.day_date,
          content: "",
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Không tạo được lần viết");
      if (data.bundle) setBundle(data.bundle);
    } catch (e) {
      if (!auto) {
        setError(e instanceof Error ? e.message : "Không tạo được lần viết");
      }
    } finally {
      setAdding(false);
    }
  }

  useEffect(() => {
    if (!loading && bundle && bundle.entries.length === 0 && !adding) {
      void addEntry(true);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [loading, bundle?.day.id, bundle?.entries.length]);

  if (loading && !bundle) {
    return (
      <div className="animate-rise text-[var(--ink-soft)]">Đang mở nhật ký…</div>
    );
  }

  if (error && !bundle) {
    return <div className="text-[var(--danger)]">{error}</div>;
  }

  if (!bundle) return null;

  const dayDate = String(bundle.day.day_date).slice(0, 10);

  return (
    <div className="space-y-5">
      <header className="animate-rise">
        <p className="text-sm uppercase tracking-[0.18em] text-[var(--ink-soft)]">
          {formatViDate(dayDate)}
        </p>
        <h1 className="font-display mt-1 text-4xl leading-tight text-ink sm:text-5xl">
          {bundle.day.title}
        </h1>
        <p className="mt-2 max-w-xl text-[var(--ink-soft)]">
          Viết nhiều lần trong ngày — tất cả gom trong một bài, mỗi lần là một
          nhánh bên dưới.
        </p>
      </header>

      <div className="space-y-4">
        {bundle.entries.length === 0 ? (
          <div className="glass-panel animate-rise rounded-3xl p-5 text-[var(--ink-soft)]">
            Chưa có dòng nào hôm nay. Bắt đầu bằng một lần viết nhỏ.
          </div>
        ) : null}
        {bundle.entries.map((entry, index) => (
          <div key={entry.id} className="space-y-2">
            <div className="pl-1 text-xs font-medium uppercase tracking-[0.16em] text-[var(--accent)]">
              Lần {index + 1}
            </div>
            <EntryComposer entry={entry} onBundle={applyBundle} />
          </div>
        ))}
      </div>

      <button
        type="button"
        className="btn btn-ghost w-full sm:w-auto"
        disabled={adding}
        onClick={() => void addEntry(false)}
      >
        {adding ? "Đang thêm…" : "+ Thêm lần viết"}
      </button>
      {error ? <p className="text-sm text-[var(--danger)]">{error}</p> : null}
    </div>
  );
}
