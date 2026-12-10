"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";

export default function DangNhapPage() {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [devCode, setDevCode] = useState("");
  const [loading, setLoading] = useState(false);

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    setError("");
    setDevCode("");
    try {
      const res = await fetch("/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, password }),
      });
      const data = await res.json();
      if (data.needsVerification) {
        if (data.devCode) setDevCode(data.devCode);
        router.push(`/xac-thuc?email=${encodeURIComponent(email)}`);
        return;
      }
      if (!res.ok) throw new Error(data.error || "Đăng nhập thất bại");
      router.push("/viet");
      router.refresh();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Đăng nhập thất bại");
    } finally {
      setLoading(false);
    }
  }

  return (
    <main className="mx-auto flex min-h-screen max-w-md flex-col justify-center px-5 py-10">
      <Link href="/" className="font-display text-3xl text-ink">
        Viết đi!
      </Link>
      <h1 className="mt-6 text-2xl font-semibold">Đăng nhập</h1>
      <form onSubmit={onSubmit} className="mt-6 space-y-3">
        <input
          className="input-field"
          type="email"
          placeholder="Email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          required
        />
        <input
          className="input-field"
          type="password"
          placeholder="Mật khẩu"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          required
        />
        {error ? <p className="text-sm text-[var(--danger)]">{error}</p> : null}
        {devCode ? (
          <p className="text-sm text-[var(--warn)]">OTP (dev): {devCode}</p>
        ) : null}
        <button className="btn btn-primary w-full" disabled={loading}>
          {loading ? "Đang vào…" : "Đăng nhập"}
        </button>
      </form>
      <div className="mt-4 space-y-1 text-sm text-[var(--ink-soft)]">
        <p>
          Chưa có tài khoản?{" "}
          <Link href="/dang-ky" className="text-[var(--accent)]">
            Đăng ký
          </Link>
        </p>
        <p>
          <Link href="/quen-mat-khau" className="text-[var(--accent)]">
            Quên mật khẩu
          </Link>
        </p>
      </div>
    </main>
  );
}
