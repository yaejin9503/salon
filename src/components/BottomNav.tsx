"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Home, Users, Calendar, TrendingUp } from "lucide-react";

const TABS = [
  { href: "/", label: "오늘", icon: Home, match: (p: string) => p === "/" },
  {
    href: "/customers",
    label: "손님",
    icon: Users,
    match: (p: string) => p.startsWith("/customers"),
  },
  {
    href: "/appointments",
    label: "예약",
    icon: Calendar,
    match: (p: string) => p.startsWith("/appointments"),
  },
  {
    href: "/sales",
    label: "매출",
    icon: TrendingUp,
    match: (p: string) => p.startsWith("/sales"),
  },
];

export default function BottomNav() {
  const pathname = usePathname();

  if (pathname === "/login" || pathname.startsWith("/login/")) return null;

  return (
    <nav className="fixed bottom-0 inset-x-0 border-t border-border bg-white/95 backdrop-blur">
      <div className="mx-auto max-w-3xl grid grid-cols-4">
        {TABS.map((tab) => {
          const active = tab.match(pathname);
          const Icon = tab.icon;
          return (
            <Link
              key={tab.href}
              href={tab.href}
              className={`flex flex-col items-center justify-center gap-1 py-3 transition-colors ${
                active ? "text-primary" : "text-muted"
              }`}
            >
              <Icon size={26} strokeWidth={active ? 2.5 : 2} />
              <span
                className={`text-sm ${active ? "font-bold" : "font-medium"}`}
              >
                {tab.label}
              </span>
            </Link>
          );
        })}
      </div>
    </nav>
  );
}
