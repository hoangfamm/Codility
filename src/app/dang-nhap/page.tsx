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
    <main className="mx-auto flex min-h-screen max-w-lg flex-col justify-between bg-white px-6 py-10">
      <div>
        <Link href="/" className="font-display text-sm font-bold tracking-[0.08em]">
          VIẾT ĐI!
        </Link>
        <h1 className="font-display mt-8 text-4xl font-extrabold tracking-tight">
          Đăng nhập
        </h1>
        <p className="mt-2 text-sm text-[var(--ink-soft)]">
          Tiếp tục viết nhật ký của bạn.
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
          <button className="btn btn-primary w-full py-4" disabled={loading}>
            {loading ? "Đang vào…" : "Đăng nhập"}
          </button>
        </form>
      </div>
      <div className="space-y-2 text-sm text-[var(--ink-soft)]">
        <p>
          Chưa có tài khoản?{" "}
          <Link href="/dang-ky" className="font-semibold text-black">
            Đăng ký
          </Link>
        </p>
        <p>
          <Link href="/quen-mat-khau" className="font-semibold text-black">
            Quên mật khẩu
          </Link>
        </p>
      </div>
    </main>
  );
}
