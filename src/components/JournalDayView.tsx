"use client";

import { useCallback, useEffect, useState } from "react";
import { AppHeader } from "@/components/AppHeader";
import { EntryComposer, tones, type EntryBundle } from "@/components/EntryComposer";
import { formatViShort } from "@/lib/dates";

type Day = {
  id: string;
  day_date: string;
  title: string;
};

type Bundle = {
  day: Day;
  entries: EntryBundle[];
};

function timeLabel(entry: EntryBundle) {
  const d = new Date(entry.published_at || entry.updated_at || entry.id);
  if (Number.isNaN(d.getTime())) return "--:--";
  return d.toLocaleTimeString("vi-VN", {
    hour: "2-digit",
    minute: "2-digit",
    hour12: false,
    timeZone: "Asia/Saigon",
  });
}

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
      <div className="bg-[#111] px-5 py-10 text-white/70">Đang mở nhật ký…</div>
    );
  }

  if (error && !bundle) {
    return <div className="p-5 text-[var(--danger)]">{error}</div>;
  }

  if (!bundle) return null;

  const dayDate = String(bundle.day.day_date).slice(0, 10);

  return (
    <div className="safe-bottom relative min-h-screen">
      <AppHeader title="Hôm nay viết gì nào?" />

      <section className="sheet relative -mt-8 px-4 pb-24 pt-5">
        <div className="mb-5 flex items-center justify-between gap-3">
          <div>
            <p className="font-display text-lg font-bold">
              {formatViShort(dayDate)}
            </p>
            <p className="text-xs text-[var(--ink-soft)]">{bundle.day.title}</p>
          </div>
          <div className="flex items-center gap-2">
            <span className="rounded-full bg-[#f3f4f6] px-3 py-1.5 text-xs font-semibold">
              Hôm nay
            </span>
            <button
              type="button"
              aria-label="Thêm lần viết"
              className="flex h-10 w-10 items-center justify-center rounded-full bg-black text-white shadow-md"
              disabled={adding}
              onClick={() => void addEntry(false)}
            >
              <svg viewBox="0 0 24 24" className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth="2.4">
                <path d="M12 5v14M5 12h14" />
              </svg>
            </button>
          </div>
        </div>

        <div className="space-y-4">
          {bundle.entries.map((entry, index) => (
            <div key={entry.id} className="grid grid-cols-[52px_1fr] gap-3">
              <div className="pt-4 text-right">
                <div className="font-display text-sm font-bold text-black/70">
                  {timeLabel(entry)}
                </div>
                <div className="mt-1 text-[10px] uppercase tracking-wide text-black/35">
                  Lần {index + 1}
                </div>
              </div>
              <EntryComposer
                entry={entry}
                onBundle={applyBundle}
                tone={tones[index % tones.length]}
              />
            </div>
          ))}
        </div>

        {error ? <p className="mt-3 text-sm text-[var(--danger)]">{error}</p> : null}
      </section>
    </div>
  );
}
