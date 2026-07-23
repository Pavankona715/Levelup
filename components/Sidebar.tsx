"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useStore } from "@/lib/store";
import { Icons, type IconName } from "./icons";

const links: { href: string; label: string; icon: IconName }[] = [
  { href: "/", label: "Dashboard", icon: "dashboard" },
  { href: "/skill-test", label: "Skill Test", icon: "skill" },
  { href: "/work-plan", label: "Roadmap", icon: "plan" },
  { href: "/daily", label: "Daily", icon: "daily" },
  { href: "/notes", label: "Notes", icon: "notes" },
  { href: "/materials", label: "Materials", icon: "materials" },
  { href: "/library", label: "YouTube", icon: "video" },
];

export function Sidebar({
  collapsed,
  onToggle,
}: {
  collapsed: boolean;
  onToggle: () => void;
}) {
  const pathname = usePathname();
  const { streak, ready } = useStore();

  return (
    <aside
      className={`fixed left-0 top-0 z-50 flex h-screen flex-col border-r border-[var(--lp-line)] bg-[var(--lp-bg)] transition-all duration-300 ease-in-out ${
        collapsed ? "w-14" : "w-52"
      }`}
    >
      {/* Logo + wordmark */}
      <div className="flex items-center px-3 py-4">
        <Link href="/" className="flex min-w-0 items-center gap-2">
          <span className="grid h-7 w-7 shrink-0 place-items-center rounded-[7px] bg-[var(--lp-signal)] text-[var(--lp-on-signal)]">
            <Icons.logo size={13} />
          </span>
          {!collapsed && (
            <span className="lp-mono text-[13px] font-semibold text-[var(--lp-ink)]">
              LevelUp<span className="text-[var(--lp-signal)]"> ·</span>
            </span>
          )}
        </Link>
        {!collapsed && (
          <button onClick={onToggle} className="lp-btn-icon ml-auto" aria-label="Collapse sidebar">
            <Icons.chevronLeft />
          </button>
        )}
      </div>
      {collapsed && (
        <div className="flex justify-center pb-2">
          <button onClick={onToggle} className="lp-btn-icon" aria-label="Expand sidebar">
            <Icons.chevronRight />
          </button>
        </div>
      )}

      {/* Navigation */}
      <nav className="flex-1 overflow-y-auto px-2">
        {collapsed ? (
          <div className="mx-1 mb-2 h-px bg-[var(--lp-line)]" />
        ) : (
          <div className="lp-eyebrow px-2 pb-1 pt-1">Navigate</div>
        )}
        <ul className="space-y-0.5">
          {links.map((l) => {
            const active = pathname === l.href;
            const Icon = Icons[l.icon];
            return (
              <li key={l.href}>
                <Link
                  href={l.href}
                  data-active={active}
                  className={`lp-nav-item ${collapsed ? "justify-center" : ""}`}
                  title={collapsed ? l.label : undefined}
                >
                  {active && <span className="lp-nav-bar" />}
                  <span className="shrink-0">
                    <Icon />
                  </span>
                  {!collapsed && <span>{l.label}</span>}
                </Link>
              </li>
            );
          })}
        </ul>
      </nav>

      {/* Streak + user */}
      <div className="border-t border-[var(--lp-line)] p-2">
        <div
          className={`mb-1 flex items-center rounded-lg px-2 py-2 ${
            collapsed ? "justify-center" : "gap-2"
          }`}
          title="Current streak"
        >
          <span className="text-[var(--lp-signal)]">
            <Icons.flame />
          </span>
          {!collapsed && (
            <div className="min-w-0">
              <div className="lp-mono text-sm font-semibold text-[var(--lp-ink)]">
                {ready ? streak.current : "—"} day{streak.current === 1 ? "" : "s"}
              </div>
              <div className="lp-eyebrow">Streak</div>
            </div>
          )}
        </div>

        <div
          className={`flex items-center rounded-lg px-2 py-2 ${
            collapsed ? "justify-center" : "gap-2"
          }`}
        >
          <span className="grid h-7 w-7 shrink-0 place-items-center rounded-full border border-[var(--lp-line-2)] bg-[var(--lp-bg-3)] lp-mono text-xs font-bold text-[var(--lp-signal)]">
            M
          </span>
          {!collapsed && (
            <span className="truncate text-xs text-[var(--lp-muted)]">Your journey</span>
          )}
        </div>
      </div>
    </aside>
  );
}
