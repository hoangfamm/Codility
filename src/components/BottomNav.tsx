"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

const links = [
  {
    href: "/viet",
    label: "Viết",
    icon: (
      <svg viewBox="0 0 24 24" className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth="1.8">
        <path d="M4 19.5V6.2A2.2 2.2 0 0 1 6.2 4h8.1L20 9.7v9.8A2.2 2.2 0 0 1 17.8 22H6.2A2.2 2.2 0 0 1 4 19.5Z" />
        <path d="M14 4v5h5" />
      </svg>
    ),
  },
  {
    href: "/nhat-ky",
    label: "Nhật ký",
    icon: (
      <svg viewBox="0 0 24 24" className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth="1.8">
        <path d="M8 4h9a2 2 0 0 1 2 2v14l-3-2-3 2-3-2-3 2V6a2 2 0 0 1 2-2Z" />
        <path d="M10 9h6M10 13h6" />
      </svg>
    ),
  },
  {
    href: "/dashboard",
    label: "Thống kê",
    icon: (
      <svg viewBox="0 0 24 24" className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth="1.8">
        <path d="M4 19V9M10 19V5M16 19v-7M22 19H2" />
      </svg>
    ),
  },
  {
    href: "/viec-can-lam",
    label: "Việc",
    icon: (
      <svg viewBox="0 0 24 24" className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth="1.8">
        <path d="M9 11.5 11 13.5 15.5 9" />
        <rect x="4" y="4" width="16" height="16" rx="4" />
      </svg>
    ),
  },
  {
    href: "/cai-dat",
    label: "Tôi",
    icon: (
      <svg viewBox="0 0 24 24" className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth="1.8">
        <circle cx="12" cy="8" r="3.2" />
        <path d="M5 19.2c1.8-3.2 4-4.7 7-4.7s5.2 1.5 7 4.7" />
      </svg>
    ),
  },
];

export function BottomNav() {
  const pathname = usePathname();

  return (
    <nav className="pointer-events-none fixed bottom-0 left-0 right-0 z-50">
      <div className="pointer-events-auto mx-auto flex max-w-lg items-stretch justify-between border-t border-[var(--line)] bg-white/95 px-2 pb-[env(safe-area-inset-bottom)] pt-1 backdrop-blur-md">
        {links.map((link) => {
          const active =
            pathname === link.href || pathname.startsWith(`${link.href}/`);
          return (
            <Link
              key={link.href}
              href={link.href}
              className={`flex flex-1 flex-col items-center gap-0.5 py-2 text-[10px] font-medium ${
                active ? "text-black" : "text-[#9ca3af]"
              }`}
            >
              <span
                className={`rounded-2xl px-3 py-1.5 ${active ? "bg-[#f3f4f6]" : ""}`}
              >
                {link.icon}
              </span>
              {link.label}
            </Link>
          );
        })}
      </div>
    </nav>
  );
}
