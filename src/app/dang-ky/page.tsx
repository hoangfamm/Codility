"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";

export default function DangKyPage() {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [displayName, setDisplayName] = useState("");
  const [error, setError] = useState("");
  const [devCode, setDevCode] = useState("");
  const [loading, setLoading] = useState(false);

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    setError("");
    try {
      const res = await fetch("/api/auth/register", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, password, displayName }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Đăng ký thất bại");
      if (data.devCode) {
        sessionStorage.setItem(`vietdi-otp:${email}`, data.devCode);
        setDevCode(data.devCode);
      }
      router.push(`/xac-thuc?email=${encodeURIComponent(email)}`);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Đăng ký thất bại");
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
          Tạo tài khoản
        </h1>
        <form onSubmit={onSubmit} className="mt-8 space-y-3">
          <input
            className="input-field"
            placeholder="Tên gọi (tuỳ chọn)"
            value={displayName}
            onChange={(e) => setDisplayName(e.target.value)}
          />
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
            placeholder="Mật khẩu (≥ 8 ký tự)"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            required
            minLength={8}
          />
          {error ? <p className="text-sm text-[var(--danger)]">{error}</p> : null}
          {devCode ? (
            <p className="text-sm text-[var(--warn)]">
              Chưa gắn SMTP — OTP tạm: {devCode}
            </p>
          ) : null}
          <button className="btn btn-primary w-full py-4" disabled={loading}>
            {loading ? "Đang tạo…" : "Đăng ký"}
          </button>
        </form>
      </div>
      <p className="text-sm text-[var(--ink-soft)]">
        Đã có tài khoản?{" "}
        <Link href="/dang-nhap" className="font-semibold text-black">
          Đăng nhập
        </Link>
      </p>
    </main>
  );
}
