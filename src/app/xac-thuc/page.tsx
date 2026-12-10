"use client";

import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { Suspense, useEffect, useState } from "react";

function VerifyForm() {
  const router = useRouter();
  const params = useSearchParams();
  const emailParam = params.get("email") || "";
  const [email, setEmail] = useState(emailParam);
  const [code, setCode] = useState("");
  const [error, setError] = useState("");
  const [hint, setHint] = useState("");
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    setEmail(emailParam);
    if (emailParam) {
      const saved = sessionStorage.getItem(`vietdi-otp:${emailParam}`);
      if (saved) setHint(saved);
    }
  }, [emailParam]);

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    setError("");
    try {
      const res = await fetch("/api/auth/verify-otp", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, code }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Xác thực thất bại");
      sessionStorage.removeItem(`vietdi-otp:${email}`);
      router.push("/viet");
      router.refresh();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Xác thực thất bại");
    } finally {
      setLoading(false);
    }
  }

  return (
    <main className="mx-auto flex min-h-screen max-w-lg flex-col justify-center bg-white px-6 py-10">
      <Link href="/" className="font-display text-sm font-bold tracking-[0.08em]">
        VIẾT ĐI!
      </Link>
      <h1 className="font-display mt-8 text-4xl font-extrabold tracking-tight">
        Xác thực email
      </h1>
      <p className="mt-2 text-sm text-[var(--ink-soft)]">
        Nhập mã OTP đã gửi tới email của bạn.
      </p>
      <form onSubmit={onSubmit} className="mt-8 space-y-3">
        <input
          className="input-field"
          type="email"
          placeholder="Email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          required
        />
        <input
          className="input-field tracking-[0.3em]"
          placeholder="OTP"
          value={code}
          onChange={(e) => setCode(e.target.value)}
          required
        />
        {hint ? (
          <p className="rounded-2xl bg-[var(--pastel-yellow)] px-3 py-2 text-sm">
            OTP (dev/mock): <strong>{hint}</strong>
          </p>
        ) : null}
        {error ? <p className="text-sm text-[var(--danger)]">{error}</p> : null}
        <button className="btn btn-primary w-full py-4" disabled={loading}>
          {loading ? "Đang xác thực…" : "Xác thực"}
        </button>
      </form>
    </main>
  );
}

export default function XacThucPage() {
  return (
    <Suspense fallback={<div className="p-8">Đang tải…</div>}>
      <VerifyForm />
    </Suspense>
  );
}
