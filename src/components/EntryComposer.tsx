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
  } | null;
  images: Array<{ id: string; storage_path: string; file_name: string }>;
};

type Props = {
  entry: EntryBundle;
  onBundle: (bundle: unknown) => void;
};

export function EntryComposer({ entry, onBundle }: Props) {
  const [content, setContent] = useState(entry.content);
  const [status, setStatus] = useState(entry.status);
  const [saving, setSaving] = useState<"idle" | "saving" | "saved">("idle");
  const [publishing, setPublishing] = useState(false);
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

  return (
    <article className="glass-panel animate-rise rounded-3xl p-4 sm:p-5">
      <div className="mb-3 flex items-center justify-between gap-3">
        <div className="text-xs uppercase tracking-[0.16em] text-[var(--ink-soft)]">
          {status === "published" ? `Đã đăng · ${stamp}` : `Nháp · ${stamp}`}
        </div>
        <div className="flex items-center gap-2 text-xs text-[var(--ink-soft)]">
          {saving === "saving" ? (
            <>
              <span className="saving-dot" /> Đang lưu
            </>
          ) : saving === "saved" ? (
            "Đã lưu"
          ) : null}
        </div>
      </div>

      <textarea
        className="input-field min-h-[140px] resize-y leading-relaxed"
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
              className="h-24 w-full rounded-xl object-cover"
            />
          ))}
        </div>
      ) : null}

      <div className="mt-3 flex flex-wrap items-center gap-2">
        <label className="btn btn-ghost cursor-pointer text-xs">
          Thêm ảnh
          <input
            type="file"
            accept="image/*"
            className="hidden"
            onChange={(e) => {
              const file = e.target.files?.[0];
              if (file) void upload(file);
              e.target.value = "";
            }}
          />
        </label>
        <button
          type="button"
          className="btn btn-primary"
          disabled={publishing}
          onClick={publish}
        >
          {publishing
            ? "Đang xử lý…"
            : status === "draft"
              ? "Đăng"
              : "Đăng lại + phân tích"}
        </button>
        <button type="button" className="btn btn-ghost text-xs" onClick={remove}>
          Xóa
        </button>
      </div>

      {error ? <p className="mt-2 text-sm text-[var(--danger)]">{error}</p> : null}

      {status === "published" ? (
        <div className="mt-4">
          <AnalysisThread
            entryId={entry.id}
            analysis={entry.analysis}
            onUpdated={() => onBundle(null)}
            onReanalyze={reanalyze}
          />
        </div>
      ) : null}
    </article>
  );
}
