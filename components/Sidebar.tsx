"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { signOut } from "next-auth/react";

const navItems = [
  { href: "/dashboard", label: "Dashboard",  icon: "▦" },
  { href: "/tables",    label: "Tables",     icon: "⬡" },
  { href: "/cashier",   label: "Cashier",    icon: "⊞" },
  { href: "/revenue",   label: "Revenue",   icon: "⊠" },
];

interface SidebarProps {
  adminName?: string;
}

export default function Sidebar({ adminName }: SidebarProps) {
  const pathname = usePathname();

  return (
    <aside className="w-60 min-h-screen flex-col shrink-0 hidden md:flex" style={{ backgroundColor: "#063F3B" }}>
      {/* Brand */}
      <div className="px-5 py-5" style={{ borderBottom: "1px solid rgba(255,255,255,0.08)" }}>
        <div className="flex items-center gap-3">
          <div
            className="w-10 h-10 rounded-xl flex items-center justify-center shrink-0 shadow-sm"
            style={{ backgroundColor: "#056461" }}
          >
            <span className="font-extrabold text-lg leading-none" style={{ color: "#F6F1E8" }}>T</span>
          </div>
          <div>
            <p className="font-bold text-sm leading-tight" style={{ color: "#F6F1E8" }}>
              Teal Billiards
            </p>
            <p className="text-xs mt-0.5" style={{ color: "rgba(246,241,232,0.5)" }}>Management System</p>
          </div>
        </div>
      </div>

      {/* Navigation */}
      <nav className="flex-1 px-3 py-4 space-y-0.5">
        {navItems.map(({ href, label, icon }) => {
          const isActive = pathname === href || pathname.startsWith(href + "/");
          return (
            <Link
              key={href}
              href={href}
              className="flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-all duration-150"
              style={{
                backgroundColor: isActive ? "#0B5B55" : "transparent",
                color: isActive ? "#F6F1E8" : "rgba(246,241,232,0.65)",
              }}
              onMouseEnter={(e) => {
                if (!isActive) {
                  (e.currentTarget as HTMLElement).style.backgroundColor = "rgba(255,255,255,0.07)";
                  (e.currentTarget as HTMLElement).style.color = "#F6F1E8";
                }
              }}
              onMouseLeave={(e) => {
                if (!isActive) {
                  (e.currentTarget as HTMLElement).style.backgroundColor = "transparent";
                  (e.currentTarget as HTMLElement).style.color = "rgba(246,241,232,0.65)";
                }
              }}
            >
              <span className="text-base w-5 text-center opacity-70">{icon}</span>
              <span>{label}</span>
              {isActive && (
                <span className="ml-auto w-1.5 h-1.5 rounded-full" style={{ backgroundColor: "#F6F1E8" }} />
              )}
            </Link>
          );
        })}
      </nav>

      {/* Footer */}
      <div className="px-3 py-4" style={{ borderTop: "1px solid rgba(255,255,255,0.08)" }}>
        {adminName && (
          <div className="px-3 py-2 mb-2 rounded-lg" style={{ backgroundColor: "rgba(255,255,255,0.05)" }}>
            <p className="text-xs" style={{ color: "rgba(246,241,232,0.45)" }}>Signed in as</p>
            <p className="text-sm font-semibold mt-0.5 truncate" style={{ color: "#F6F1E8" }}>{adminName}</p>
          </div>
        )}
        <button
          onClick={() => signOut({ callbackUrl: "/login" })}
          className="w-full text-left px-3 py-2.5 rounded-lg text-sm font-medium transition-all duration-150 cursor-pointer"
          style={{ color: "rgba(200,68,60,0.85)" }}
          onMouseEnter={(e) => {
            (e.currentTarget as HTMLElement).style.backgroundColor = "rgba(200,68,60,0.12)";
            (e.currentTarget as HTMLElement).style.color = "#C8443C";
          }}
          onMouseLeave={(e) => {
            (e.currentTarget as HTMLElement).style.backgroundColor = "transparent";
            (e.currentTarget as HTMLElement).style.color = "rgba(200,68,60,0.85)";
          }}
        >
          Sign Out
        </button>
      </div>
    </aside>
  );
}
