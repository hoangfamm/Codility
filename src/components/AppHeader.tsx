"use client";

import Link from "next/link";
import { useEffect, useState } from "react";

export function AppHeader({
  eyebrow = "Xin chào",
  title,
}: {
  eyebrow?: string;
  title?: string;
}) {
  const [name, setName] = useState("bạn");

  useEffect(() => {
    void fetch("/api/auth/me")
      .then((r) => r.json())
      .then((d) => {
        const n = d.user?.displayName || d.user?.email?.split("@")[0];
        if (n) setName(n);
      })
      .catch(() => undefined);
  }, []);

  return (
    <div className="relative z-20 bg-[#111] px-5 pb-14 pt-5 text-white">
      <div className="mx-auto flex max-w-lg items-center justify-between gap-3">
        <Link href="/cai-dat" className="flex min-w-0 items-center gap-3">
          <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-white/10 text-sm font-bold">
            {name.slice(0, 1).toUpperCase()}
          </div>
          <div className="min-w-0">
            <p className="text-xs text-white/60">{eyebrow}</p>
            <p className="font-display truncate text-base font-semibold">
              Hi, {name}
            </p>
          </div>
        </Link>
        <Link
          href="/cai-dat"
          aria-label="Cài đặt"
          className="inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-white/10 text-white"
        >
          <svg
            viewBox="0 0 24 24"
            className="h-5 w-5"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.8"
          >
            <circle cx="12" cy="12" r="3" />
            <path d="M19.4 15a1.7 1.7 0 0 0 .3 1.8l.1.1a2 2 0 1 1-2.8 2.8l-.1-.1a1.7 1.7 0 0 0-1.8-.3 1.7 1.7 0 0 0-1 1.5V20a2 2 0 1 1-4 0v-.1a1.7 1.7 0 0 0-1-1.5 1.7 1.7 0 0 0-1.8.3l-.1.1a2 2 0 1 1-2.8-2.8l.1-.1a1.7 1.7 0 0 0 .3-1.8 1.7 1.7 0 0 0-1.5-1H4a2 2 0 1 1 0-4h.1a1.7 1.7 0 0 0 1.5-1 1.7 1.7 0 0 0-.3-1.8l-.1-.1a2 2 0 1 1 2.8-2.8l.1.1a1.7 1.7 0 0 0 1.8.3H10a1.7 1.7 0 0 0 1-1.5V4a2 2 0 1 1 4 0v.1a1.7 1.7 0 0 0 1 1.5 1.7 1.7 0 0 0 1.8-.3l.1-.1a2 2 0 1 1 2.8 2.8l-.1.1a1.7 1.7 0 0 0-.3 1.8V10c.2.7.8 1.2 1.5 1.2H20a2 2 0 1 1 0 4h-.1a1.7 1.7 0 0 0-1.5 1Z" />
          </svg>
        </Link>
      </div>
      {title ? (
        <h1 className="font-display mx-auto mt-6 max-w-lg text-3xl font-extrabold leading-tight tracking-tight">
          {title}
        </h1>
      ) : null}
    </div>
  );
}
