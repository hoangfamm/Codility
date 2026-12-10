"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { AnalysisThread } from "@/components/AnalysisThread";

export type EntryBundle = {
  id: string;
  content: string;
  status: "draft" | "published";
  updated_at: string;
  published_at: string | null;
  analysis: {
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
  } | null;
  images: Array<{ id: string; storage_path: string; file_name: string }>;
};

type Props = {
  entry: EntryBundle;
  onBundle: (bundle: unknown) => void;
  tone?: string;
};

const tones = [
  "bg-[var(--pastel-pink)]",
  "bg-[var(--pastel-blue)]",
  "bg-[var(--pastel-orange)]",
  "bg-[var(--pastel-green)]",
  "bg-[var(--pastel-lilac)]",
];

export function EntryComposer({ entry, onBundle, tone }: Props) {
  const [content, setContent] = useState(entry.content);
  const [status, setStatus] = useState(entry.status);
  const [saving, setSaving] = useState<"idle" | "saving" | "saved">("idle");
  const [publishing, setPublishing] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const [error, setError] = useState("");
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const latest = useRef(content);

  useEffect(() => {
    setContent(entry.content);
    setStatus(entry.status);
    latest.current = entry.content;
  }, [entry.id, entry.content, entry.status]);

  useEffect(() => {
    latest.current = content;
    if (timer.current) clearTimeout(timer.current);
    if (content === entry.content) return;
    setSaving("saving");
    timer.current = setTimeout(async () => {
      try {
        const res = await fetch(`/api/journal/entries/${entry.id}`, {
          method: "PATCH",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ content: latest.current }),
        });
        const data = await res.json();
        if (!res.ok) throw new Error(data.error || "Lưu thất bại");
        if (data.bundle) onBundle(data.bundle);
        setSaving("saved");
        setTimeout(() => setSaving("idle"), 1200);
      } catch (e) {
        setError(e instanceof Error ? e.message : "Lưu thất bại");
        setSaving("idle");
      }
    }, 700);
    return () => {
      if (timer.current) clearTimeout(timer.current);
    };
  }, [content, entry.content, entry.id, onBundle]);

  const stamp = useMemo(() => {
    const d = new Date(entry.published_at || entry.updated_at);
    return d.toLocaleTimeString("vi-VN", {
      hour: "2-digit",
      minute: "2-digit",
      hour12: false,
      timeZone: "Asia/Saigon",
    });
  }, [entry.published_at, entry.updated_at]);

  async function publish() {
    setPublishing(true);
    setError("");
    try {
      await fetch(`/api/journal/entries/${entry.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ content }),
      });
      const res = await fetch(`/api/journal/entries/${entry.id}/publish`, {
        method: "POST",
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Đăng thất bại");
      setStatus("published");
      if (data.bundle) onBundle(data.bundle);
    } catch (e) {
      setError(e instanceof Error ? e.message : "Đăng thất bại");
    } finally {
      setPublishing(false);
    }
  }

  async function remove() {
    if (!confirm("Xóa lần viết này?")) return;
    const res = await fetch(`/api/journal/entries/${entry.id}`, {
      method: "DELETE",
    });
    const data = await res.json();
    if (data.bundle) onBundle(data.bundle);
  }

  async function upload(file: File) {
    const form = new FormData();
    form.append("file", file);
    const res = await fetch(`/api/journal/entries/${entry.id}/images`, {
      method: "POST",
      body: form,
    });
    const data = await res.json();
    if (!res.ok) {
      setError(data.error || "Upload thất bại");
      return;
    }
    if (data.bundle) onBundle(data.bundle);
  }

  async function reanalyze() {
    const res = await fetch(`/api/journal/entries/${entry.id}/reanalyze`, {
      method: "POST",
    });
    const data = await res.json();
    if (!res.ok) throw new Error(data.error || "Phân tích lại thất bại");
    if (data.bundle) onBundle(data.bundle);
  }

  const cardTone = tone || tones[0];

  return (
    <article className={`timeline-card animate-rise overflow-hidden ${cardTone}`}>
      <div className="flex items-start justify-between gap-3 px-4 pt-4">
        <div>
          <span className="tag-pill bg-white/75 text-black/70">
            {status === "published" ? "Đã đăng" : "Nháp"}
          </span>
          <div className="mt-2 text-xs font-medium text-black/45">
            {stamp}
            {saving === "saving" ? " · đang lưu" : saving === "saved" ? " · đã lưu" : ""}
          </div>
        </div>
        <div className="relative">
          <button
            type="button"
            className="rounded-full bg-white/60 px-2.5 py-1 text-sm font-bold text-black/50"
            onClick={() => setMenuOpen((v) => !v)}
          >
            ···
          </button>
          {menuOpen ? (
            <div className="absolute right-0 z-10 mt-1 w-36 overflow-hidden rounded-2xl border border-[var(--line)] bg-white shadow-lg">
              <label className="block cursor-pointer px-3 py-2.5 text-sm hover:bg-gray-50">
                Thêm ảnh
                <input
                  type="file"
                  accept="image/*"
                  className="hidden"
                  onChange={(e) => {
                    const file = e.target.files?.[0];
                    if (file) void upload(file);
                    e.target.value = "";
                    setMenuOpen(false);
                  }}
                />
              </label>
              <button
                type="button"
                className="block w-full px-3 py-2.5 text-left text-sm text-[var(--danger)] hover:bg-gray-50"
                onClick={() => {
                  setMenuOpen(false);
                  void remove();
                }}
              >
                Xóa
              </button>
            </div>
          ) : null}
        </div>
      </div>

      <div className="px-4 pb-4 pt-3">
        <textarea
          className="min-h-[120px] w-full resize-y rounded-2xl border-0 bg-white/55 px-3.5 py-3 text-[15px] leading-relaxed outline-none placeholder:text-black/35"
          placeholder="Hôm nay mình…"
          value={content}
          onChange={(e) => setContent(e.target.value)}
        />

        {entry.images?.length ? (
          <div className="mt-3 grid grid-cols-3 gap-2">
            {entry.images.map((img) => (
              // eslint-disable-next-line @next/next/no-img-element
              <img
                key={img.id}
                src={img.storage_path}
                alt={img.file_name}
                className="h-20 w-full rounded-xl object-cover"
              />
            ))}
          </div>
        ) : null}

        <div className="mt-3">
          <button
            type="button"
            className="btn btn-primary w-full"
            disabled={publishing}
            onClick={publish}
          >
            {publishing
              ? "Đang xử lý…"
              : status === "draft"
                ? "Đăng"
                : "Đăng lại + phân tích"}
          </button>
        </div>

        {error ? <p className="mt-2 text-sm text-[var(--danger)]">{error}</p> : null}

        {status === "published" ? (
          <AnalysisThread
            entryId={entry.id}
            analysis={entry.analysis}
            onUpdated={() => onBundle(null)}
            onReanalyze={reanalyze}
          />
        ) : null}
      </div>
    </article>
  );
}

export { tones };
