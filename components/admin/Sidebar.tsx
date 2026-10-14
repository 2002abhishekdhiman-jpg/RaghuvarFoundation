"use client";

/**
 * Persistent admin sidebar — layout me rehta hai, route change par
 * remount nahi hota. Sliding brand pill (layoutId), permission-aware
 * items, desktop collapse-to-icons (localStorage me persisted).
 * Mobile drawer isi component ko dobara render karta hai.
 */
import Link from "next/link";
import { usePathname } from "next/navigation";
import { motion } from "framer-motion";
import AdminIcon from "@/components/admin/AdminIcon";
import { NAV, findActiveItem, type NavItem } from "@/components/admin/admin-nav";
import { useAdminUser } from "@/components/admin/AuthProvider";

const ease = [0.22, 1, 0.36, 1] as const;

export default function Sidebar({
  collapsed = false,
  onNavigate,
  onToggleCollapse,
  variant = "desktop",
}: {
  collapsed?: boolean;
  onNavigate?: () => void;
  onToggleCollapse?: () => void;
  variant?: "desktop" | "drawer";
}) {
  const pathname = usePathname();
  const { user, can } = useAdminUser();

  const visibleNav = NAV.map((g) => ({
    ...g,
    items: g.items.filter((i) => can(i.permission)),
  })).filter((g) => g.items.length > 0);

  const active = findActiveItem(pathname, visibleNav.flatMap((g) => g.items));
  const isCollapsed = collapsed && variant === "desktop";

  const renderItem = (item: NavItem, forceFull = false) => {
    const full = forceFull || !isCollapsed;
    const isActive = active?.href === item.href;
    return (
      <li key={item.href}>
        <Link
          href={item.href}
          onClick={onNavigate}
          title={!full ? item.label : undefined}
          aria-current={isActive ? "page" : undefined}
          className={`relative flex min-h-11 items-center gap-3 rounded-xl px-3 text-[13px] font-semibold transition-colors ${
            full ? "" : "justify-center"
          } ${
            isActive
              ? "bg-brand font-extrabold text-ink shadow-[0_6px_18px_rgba(240,163,10,.35)]"
              : "text-white/70 hover:bg-white/10 hover:text-white"
          }`}
        >
          {isActive && (
            <motion.span
              layoutId={`nav-pill-${variant}`}
              transition={{ type: "spring", stiffness: 380, damping: 32 }}
              className="absolute inset-0 rounded-xl bg-brand"
              aria-hidden
            />
          )}
          <span className="relative z-10">
            <AdminIcon name={item.icon} size={17} />
          </span>
          {full && <span className="relative z-10 truncate">{item.label}</span>}
        </Link>
      </li>
    );
  };

  return (
    <div className="flex h-full flex-col bg-gradient-to-b from-forest via-forest to-forest-dark text-white">
      {/* Brand block */}
      <div className={`flex h-16 shrink-0 items-center gap-2.5 border-b border-white/10 ${isCollapsed ? "justify-center px-2" : "px-5"}`}>
        <span className="grid h-9 w-9 shrink-0 place-items-center rounded-xl bg-brand text-sm font-extrabold text-ink">
          R
        </span>
        {!isCollapsed && (
          <span className="leading-none">
            <span className="block text-sm font-extrabold tracking-tight">Raghuvar</span>
            <span className="block text-[9px] font-semibold tracking-[0.2em] text-brand/90">FOUNDATION ADMIN</span>
          </span>
        )}
      </div>

      {/* Nav — scrollbar hidden (no-scrollbar), scroll phir bhi chalega */}
      <nav
        className="no-scrollbar flex-1 space-y-5 overflow-y-auto px-2.5 py-4"
        aria-label="Admin navigation"
      >
        {visibleNav.map((group) => (
          <div key={group.label}>
            {full_labels(group.label, isCollapsed)}
            <ul className="space-y-1">{group.items.map((item) => renderItem(item))}</ul>
          </div>
        ))}
      </nav>

      {/* Footer: user + collapse toggle */}
      <div className={`shrink-0 border-t border-white/10 p-3 ${isCollapsed ? "px-2" : ""}`}>
        {!isCollapsed && user && (
          <div className="mb-3 px-1">
            <p className="truncate text-xs font-bold">{user.name}</p>
            <p className="truncate text-[10px] text-white/50">
              {user.role?.name ?? ""} {user.branch ? `· ${user.branch.name}` : ""}
            </p>
          </div>
        )}
        {onToggleCollapse && variant === "desktop" && (
          <button
            onClick={onToggleCollapse}
            aria-label={collapsed ? "Expand sidebar" : "Collapse sidebar"}
            className="flex min-h-9 w-full items-center justify-center gap-2 rounded-xl bg-white/10 text-[11px] font-bold text-white/75 transition hover:bg-white/20 hover:text-white"
          >
            <AdminIcon
              name="chevron"
              size={14}
              className={`transition-transform duration-300 ${collapsed ? "rotate-180" : ""}`}
            />
            {!collapsed && "Collapse"}
          </button>
        )}
      </div>
    </div>
  );
}

function full_labels(label: string, collapsed: boolean) {
  if (collapsed) return <div className="mx-3 my-2 h-px bg-white/15" aria-hidden />;
  return (
    <p className="px-3 pb-2 text-[10px] font-bold uppercase tracking-[0.18em] text-white/45">{label}</p>
  );
}
