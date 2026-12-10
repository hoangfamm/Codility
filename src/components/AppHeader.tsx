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
    <div className="bg-[#111] px-5 pb-14 pt-5 text-white">
      <div className="mx-auto flex max-w-lg items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="flex h-11 w-11 items-center justify-center rounded-full bg-white/10 text-sm font-bold">
            {name.slice(0, 1).toUpperCase()}
          </div>
          <div>
            <p className="text-xs text-white/60">{eyebrow}</p>
            <p className="font-display text-base font-semibold">
              Hi, {name}
            </p>
          </div>
        </div>
        <Link
          href="/cai-dat"
          className="rounded-full bg-white/10 px-3 py-2 text-xs text-white/80"
        >
          Menu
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
