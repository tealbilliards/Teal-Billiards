"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

const navItems = [
  { href: "/dashboard", label: "Dashboard", icon: "▦" },
  { href: "/tables",    label: "Tables",    icon: "⬡" },
  { href: "/cashier",   label: "Cashier",   icon: "⊞" },
  { href: "/revenue",   label: "Revenue",   icon: "⊠" },
];

export default function MobileNav() {
  const pathname = usePathname();
  return (
    <nav
      className="md:hidden fixed bottom-0 left-0 right-0 z-50 flex"
      style={{ backgroundColor: "#063F3B", borderTop: "1px solid rgba(255,255,255,0.1)" }}
    >
      {navItems.map(({ href, label, icon }) => {
        const isActive = pathname === href || pathname.startsWith(href + "/");
        return (
          <Link
            key={href}
            href={href}
            className="flex-1 flex flex-col items-center py-3 text-xs font-semibold transition-colors"
            style={{ color: isActive ? "#F6F1E8" : "rgba(246,241,232,0.45)" }}
          >
            <span className="text-xl leading-none mb-0.5">{icon}</span>
            {label}
          </Link>
        );
      })}
    </nav>
  );
}
