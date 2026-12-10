"use client";

import Link from "next/link";
import { useState } from "react";

export default function QuenMatKhauPage() {
  const [step, setStep] = useState<"request" | "reset">("request");
  const [email, setEmail] = useState("");
  const [code, setCode] = useState("");
  const [password, setPassword] = useState("");
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const [devCode, setDevCode] = useState("");
  const [loading, setLoading] = useState(false);

  async function requestOtp(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    setError("");
    try {
      const res = await fetch("/api/auth/forgot-password", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Không gửi được OTP");
      setMessage(data.message);
      if (data.devCode) setDevCode(data.devCode);
      setStep("reset");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Lỗi");
    } finally {
      setLoading(false);
    }
  }

  async function resetPassword(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    setError("");
    try {
      const res = await fetch("/api/auth/reset-password", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, code, password }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Đổi mật khẩu thất bại");
      setMessage("Đã đổi mật khẩu. Bạn có thể đăng nhập.");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Lỗi");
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
        Quên mật khẩu
      </h1>

      {step === "request" ? (
        <form onSubmit={requestOtp} className="mt-8 space-y-3">
          <input
            className="input-field"
            type="email"
            placeholder="Email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            required
          />
          <button className="btn btn-primary w-full py-4" disabled={loading}>
            {loading ? "Đang gửi…" : "Gửi OTP"}
          </button>
        </form>
      ) : (
        <form onSubmit={resetPassword} className="mt-8 space-y-3">
          <input
            className="input-field"
            placeholder="OTP"
            value={code}
            onChange={(e) => setCode(e.target.value)}
            required
          />
          <input
            className="input-field"
            type="password"
            placeholder="Mật khẩu mới"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            required
            minLength={8}
          />
          <button className="btn btn-primary w-full py-4" disabled={loading}>
            {loading ? "Đang đổi…" : "Đổi mật khẩu"}
          </button>
        </form>
      )}

      {devCode ? (
        <p className="mt-3 rounded-2xl bg-[var(--pastel-yellow)] px-3 py-2 text-sm">
          OTP (dev): <strong>{devCode}</strong>
        </p>
      ) : null}
      {message ? <p className="mt-3 text-sm text-[var(--ok)]">{message}</p> : null}
      {error ? <p className="mt-3 text-sm text-[var(--danger)]">{error}</p> : null}
      <p className="mt-6 text-sm">
        <Link href="/dang-nhap" className="font-semibold text-black">
          Về đăng nhập
        </Link>
      </p>
    </main>
  );
}
