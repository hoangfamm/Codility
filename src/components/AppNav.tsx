"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";

const links = [
  { href: "/viet", label: "Viết" },
  { href: "/nhat-ky", label: "Nhật ký" },
  { href: "/dashboard", label: "Dashboard" },
  { href: "/viec-can-lam", label: "Việc" },
  { href: "/cai-dat", label: "Cài đặt" },
];

export function AppNav() {
  const pathname = usePathname();
  const router = useRouter();

  async function logout() {
    await fetch("/api/auth/logout", { method: "POST" });
    router.push("/dang-nhap");
    router.refresh();
  }

  return (
    <header className="sticky top-0 z-40 border-b border-[var(--line)] bg-[rgba(231,238,241,0.86)] backdrop-blur-md">
      <div className="mx-auto flex max-w-3xl items-center justify-between gap-3 px-4 py-3">
        <Link href="/viet" className="font-display text-2xl tracking-tight text-ink">
          Viết đi!
        </Link>
        <button type="button" onClick={logout} className="btn btn-ghost text-xs">
          Thoát
        </button>
      </div>
      <nav className="mx-auto flex max-w-3xl gap-1 overflow-x-auto px-3 pb-3">
        {links.map((link) => {
          const active =
            pathname === link.href || pathname.startsWith(`${link.href}/`);
          return (
            <Link
              key={link.href}
              href={link.href}
              className={`whitespace-nowrap rounded-full px-3.5 py-1.5 text-sm transition ${
                active
                  ? "bg-[var(--accent)] text-white"
                  : "text-[var(--ink-soft)] hover:bg-white/60"
              }`}
            >
              {link.label}
            </Link>
          );
        })}
      </nav>
    </header>
  );
}
