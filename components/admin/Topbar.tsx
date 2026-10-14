"use client";

/**
 * Admin topbar: breadcrumbs, quick page search (Cmd/Ctrl+K), notification bell
 * (badge = sirf unread notifications; pending counts sirf "View pending
 * items" link ke liye — wahi cached dashboard query, extra request nahi),
 * user dropdown (name/role/branch + logout).
 */
import { useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState } from "react";
import { createPortal } from "react-dom";
import Link from "next/link";
import { useRouter, usePathname } from "next/navigation";
import { AnimatePresence, motion, useAnimationControls, useReducedMotion } from "framer-motion";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import AdminIcon from "@/components/admin/AdminIcon";
import { NAV, findActiveItem } from "@/components/admin/admin-nav";
import { useAdminUser } from "@/components/admin/AuthProvider";
import { dashboardService } from "@/lib/services/dashboard.service";
import { notificationsService, type AdminNotification } from "@/lib/services/notifications.service";
import NotificationDetailModal from "@/components/admin/NotificationDetailModal";
import { qk } from "@/lib/query/keys";

const ease = [0.22, 1, 0.36, 1] as const;

/** Search button ka viewport rect — palette isi se morph hota hai (FLIP). */
type SearchOrigin = { left: number; top: number; width: number; height: number };
/** Panel ka current morph state — open (origin → identity) aur exit (identity → origin). */
type Morph = { x: number; y: number; scaleX: number; scaleY: number };

export default function Topbar({ onOpenDrawer }: { onOpenDrawer: () => void }) {
  const pathname = usePathname();
  const router = useRouter();
  const queryClient = useQueryClient();
  const { user, can, logout } = useAdminUser();

  const [menuOpen, setMenuOpen] = useState(false);
  const [bellOpen, setBellOpen] = useState(false);
  const [activeNotif, setActiveNotif] = useState<AdminNotification | null>(null);
  const [searchOpen, setSearchOpen] = useState(false);
  const [reloading, setReloading] = useState(false);
  const [query, setQuery] = useState("");
  const [mounted, setMounted] = useState(false);
  const menuRef = useRef<HTMLDivElement>(null);
  const bellRef = useRef<HTMLDivElement>(null);
  const searchRef = useRef<HTMLInputElement>(null);
  const searchTriggerRef = useRef<HTMLButtonElement>(null);
  const mobileSearchRef = useRef<HTMLButtonElement>(null);
  const paletteRef = useRef<HTMLDivElement>(null);
  const didMorph = useRef(false);

  // Container transform state
  const [origin, setOrigin] = useState<SearchOrigin | null>(null);
  const [morphism, setMorphism] = useState<Morph | null>(null);
  const paletteControls = useAnimationControls();
  const reducedMotion = useReducedMotion();

  useEffect(() => setMounted(true), []);

  // Notifications feed (donation + contact) — 60 s stale
  const notifQuery = useQuery({
    queryKey: ["notifications"],
    queryFn: () => notificationsService.list(),
    staleTime: 60_000,
    enabled: mounted,
    retry: false,
  });
  const notifs = notifQuery.data;
  const notifUnread = notifs?.data.unread;

  const allItems = useMemo(() => NAV.flatMap((g) => g.items).filter((i) => can(i.permission)), [can]);
  const active = findActiveItem(pathname, allItems);

  // Pending counts — dashboard query hi (shared cache), koi extra request nahi
  const { data: dashRes } = useQuery({
    queryKey: qk.dashboard(user?.data_scope),
    queryFn: () => dashboardService.get(),
    meta: { persist: true },
    staleTime: 2 * 60_000,
    enabled: Boolean(user),
    retry: false,
  });
  const dash = dashRes?.data;
  // Badge sirf tabhi jab asli unread notification ho — dashboard ke pending
  // counts (contact_new, volunteers…) isme mix nahi hote, wo dashboard page
  // par alag se dikhte hain. Warna bina notification ke bhi "1" dikhta tha.
  const unreadCount = notifUnread ?? 0;

  // Search kholo — origin rect (visible trigger button) capture karke rakho,
  // warna (Cmd+K) fallback animation chalegi.
  const openSearch = useCallback(() => {
    const rect = [searchTriggerRef.current, mobileSearchRef.current]
      .map((el) => el?.getBoundingClientRect())
      .find((r) => r && r.width > 0 && r.height > 0);
    setOrigin(
      rect ? { left: rect.left, top: rect.top, width: rect.width, height: rect.height } : null,
    );
    setSearchOpen(true);
  }, []);

  // Cmd/Ctrl+K → search palette
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        openSearch();
      }
      if (e.key === "Escape") {
        setSearchOpen(false);
        setMenuOpen(false);
        setBellOpen(false);
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [openSearch]);

  useEffect(() => {
    if (searchOpen) setTimeout(() => searchRef.current?.focus(), 30);
    else setQuery("");
  }, [searchOpen]);

  // Container transform (FLIP): panel mount hone par uska final layout rect
  // lekar origin (search button) ke rect ke against delta nikalte hain, pehle
  // frame se pehle (useLayoutEffect = paint se pehle) set karke identity par
  // animate karte hain. Query change par panel ki height badalti hai — exit
  // ke liye delta ko refresh karte hain (animation sirf ek baar, open par).
  useLayoutEffect(() => {
    if (!searchOpen) {
      didMorph.current = false;
      return;
    }
    const el = paletteRef.current;
    if (!el) return;
    const to = el.getBoundingClientRect();
    if (to.width < 1 || to.height < 1) return;

    const morph: Morph | null =
      origin && !reducedMotion
        ? {
            x: origin.left - to.left,
            y: origin.top - to.top,
            scaleX: Math.max(origin.width / to.width, 0.05),
            scaleY: Math.max(origin.height / to.height, 0.05),
          }
        : null;

    setMorphism(morph);

    if (didMorph.current) return;
    didMorph.current = true;
    if (!morph) {
      paletteControls.set({ x: 0, y: 0, scaleX: 1, scaleY: 1, opacity: 1 });
      return;
    }
    paletteControls.set({ ...morph, opacity: 1 });
    void paletteControls.start({ x: 0, y: 0, scaleX: 1, scaleY: 1 }, { duration: 0.5, ease });
  }, [searchOpen, origin, reducedMotion, query, paletteControls]);

  useEffect(() => {
    const onClick = (e: MouseEvent) => {
      const t = e.target as Node;
      if (menuRef.current && !menuRef.current.contains(t)) setMenuOpen(false);
      if (bellRef.current && !bellRef.current.contains(t)) setBellOpen(false);
    };
    document.addEventListener("mousedown", onClick);
    return () => document.removeEventListener("mousedown", onClick);
  }, []);

  // Query empty ho to SAARE allowed routes (grouped), warna filtered
  const results = useMemo(() => {
    const q = query.trim().toLowerCase();
    const groups = NAV.map((g) => {
      const items = g.items.filter(
        (i) => can(i.permission) && (!q || i.label.toLowerCase().includes(q) || g.label.toLowerCase().includes(q)),
      );
      return { label: g.label, items };
    }).filter((g) => g.items.length > 0);
    return groups;
  }, [query, can]);

  const flatResults = useMemo(() => results.flatMap((g) => g.items), [results]);

  const go = (href: string) => {
    setSearchOpen(false);
    router.push(href);
  };

  // Reload — saare admin queries invalidate (TanStack cache) + RSC refresh.
  // Sirf dashboard nahi, poora shell data fresh ho jata hai bina full page load.
  const reload = async () => {
    if (reloading) return;
    setReloading(true);
    try {
      await queryClient.invalidateQueries();
      router.refresh();
    } finally {
      // Spin animation ek chhoti si feel ke liye
      setTimeout(() => setReloading(false), 600);
    }
  };

  const bellTarget = (dash?.contact_messages_new ?? 0) > 0
    ? "/admin/contact-messages"
    : (dash?.volunteers?.pending ?? 0) > 0
      ? "/admin/volunteers"
      : (dash?.fundraisers_pending ?? 0) > 0
        ? "/admin/fundraisers"
        : (dash?.support_requests_pending ?? 0) > 0
          ? "/admin/support-requests"
          : null;

  // Exit: panel wapas search button ke rect par collapse hota hai.
  const paletteExit: Morph & { opacity: number } | { opacity: number; scale: number } = morphism
    ? { ...morphism, opacity: 0 }
    : { opacity: 0, scale: 0.97 };
  const contentDelay = reducedMotion || !morphism ? 0 : 0.16;

  return (
    <header className="sticky top-0 z-30 flex h-16 items-center justify-between gap-3 border-b border-black/5 bg-white/95 px-4 backdrop-blur md:px-6">
      <div className="flex min-w-0 items-center gap-3">
        <button
          onClick={onOpenDrawer}
          aria-label="Open menu"
          className="grid h-11 w-11 shrink-0 place-items-center rounded-xl hover:bg-cream lg:hidden"
        >
          <AdminIcon name="menu" size={20} />
        </button>

        {/* Breadcrumbs */}
        <nav aria-label="Breadcrumb" className="hidden min-w-0 items-center gap-1.5 text-xs font-semibold sm:flex">
          <Link href="/admin/dashboard" className="text-mute hover:text-ink">
            Admin
          </Link>
          {active && (
            <>
              <AdminIcon name="chevron" size={12} className="text-mute/60" />
              <span className="truncate font-bold text-ink">{active.label}</span>
            </>
          )}
        </nav>
        <p className="min-w-0 flex-1 truncate text-sm font-bold sm:hidden">{active?.label ?? "Admin"}</p>
      </div>

      <div className="flex items-center gap-1.5 md:gap-2.5">
        {/* Quick search trigger */}
        <button
          ref={searchTriggerRef}
          onClick={openSearch}
          className="hidden min-h-10 items-center gap-2 rounded-xl border border-black/10 bg-cream/60 px-3 text-xs font-semibold text-mute transition hover:border-brand/50 hover:text-ink md:flex"
          aria-label="Search pages"
        >
          <AdminIcon name="search" size={15} />
          Search
          <kbd className="rounded border border-black/10 bg-white px-1.5 py-0.5 text-[10px] font-bold">⌘K</kbd>
        </button>
        <button
          ref={mobileSearchRef}
          onClick={openSearch}
          aria-label="Search pages"
          className="grid h-11 w-11 place-items-center rounded-xl hover:bg-cream md:hidden"
        >
          <AdminIcon name="search" size={18} />
        </button>

        {/* Reload — saare admin queries refetch + RSC refresh */}
        <button
          onClick={() => void reload()}
          disabled={reloading}
          aria-label="Reload dashboard"
          title="Reload dashboard"
          className="grid h-11 w-11 place-items-center rounded-xl transition hover:bg-cream disabled:opacity-60"
        >
          <span className={reloading ? "animate-spin" : ""}>
            <AdminIcon name="refresh" size={18} />
          </span>
        </button>

        {/* Notifications — donation + contact submissions ka feed */}
        <div className="relative" ref={bellRef}>
          <button
            onClick={() => setBellOpen((o) => !o)}
            aria-haspopup="menu"
            aria-expanded={bellOpen}
            aria-label={unreadCount > 0 ? `${unreadCount} unread notifications` : "Notifications"}
            className="relative grid h-11 w-11 place-items-center rounded-xl transition hover:bg-cream"
          >
            <AdminIcon name="bell" size={18} />
            {unreadCount > 0 && (
              <span className="absolute right-2 top-2 grid min-h-4 min-w-4 place-items-center rounded-full bg-danger px-1 text-[9px] font-extrabold text-white">
                {unreadCount > 99 ? "99+" : unreadCount}
              </span>
            )}
          </button>

          <AnimatePresence>
            {bellOpen && (
              <motion.div
                role="menu"
                initial={{ opacity: 0, y: -6, scale: 0.98 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                exit={{ opacity: 0, y: -6, scale: 0.98 }}
                transition={{ duration: 0.18, ease }}
                className="fixed inset-x-4 top-16 z-40 mt-2 flex max-h-[calc(100dvh-5.5rem)] flex-col overflow-hidden rounded-2xl border border-black/5 bg-white shadow-[0_8px_30px_rgba(14,26,58,.14)] md:absolute md:inset-x-auto md:left-auto md:right-0 md:top-full md:max-h-none md:w-[min(21rem,calc(100vw-2rem))]"
              >
                <div className="flex shrink-0 items-center justify-between border-b border-black/5 px-4 py-3">
                  <p className="text-xs font-extrabold">Notifications</p>
                  {(notifs?.data.unread ?? 0) > 0 && (
                    <button
                      onClick={() => {
                        notificationsService.readAll().then(() => notifQuery.refetch()).catch(() => undefined);
                      }}
                      className="text-[11px] font-bold text-brand hover:underline"
                    >
                      Mark all read
                    </button>
                  )}
                </div>
                <ul className="min-h-0 max-h-80 overflow-y-auto p-1.5">
                  {notifQuery.isPending && (
                    <li className="shimmer m-2 h-14 rounded-xl bg-black/5" />
                  )}
                  {notifQuery.data?.data.items.length === 0 && (
                    <li className="px-3 py-6 text-center text-xs text-mute">Nothing yet.</li>
                  )}
                  {notifQuery.data?.data.items.map((n) => (
                    <li key={n.id}>
                      <button
                        onClick={() => {
                          setBellOpen(false);
                          setActiveNotif(n); // row click → detail modal
                        }}
                        className={`flex w-full items-start gap-2.5 rounded-xl px-3 py-2.5 text-left transition hover:bg-cream ${
                          n.read_at ? "opacity-60" : ""
                        }`}
                      >
                        <span
                          className={`mt-1 h-2 w-2 shrink-0 rounded-full ${
                            n.data.kind === "donation" ? "bg-forest" : "bg-brand"
                          }`}
                          aria-hidden
                        />
                        <span className="min-w-0">
                          <span className="block text-xs font-bold text-ink">{n.data.title ?? "Notification"}</span>
                          <span className="block truncate text-[11px] text-mute">{n.data.body ?? ""}</span>
                          <span className="block text-[10px] text-mute/70">
                            {new Date(n.created_at).toLocaleString("en-IN", { dateStyle: "medium", timeStyle: "short" })}
                          </span>
                        </span>
                      </button>
                    </li>
                  ))}
                </ul>
                {bellTarget && (
                  <div className="shrink-0 border-t border-black/5 p-1.5">
                    <Link
                      href={bellTarget}
                      onClick={() => setBellOpen(false)}
                      className="block rounded-xl px-3 py-2 text-center text-[11px] font-bold text-ink transition hover:bg-cream"
                    >
                      View pending items →
                    </Link>
                  </div>
                )}
              </motion.div>
            )}
          </AnimatePresence>
        </div>

        {/* Notification detail modal — row click par donor/contact details */}
        <NotificationDetailModal notification={activeNotif} onClose={() => setActiveNotif(null)} />

        {/* User dropdown */}
        <div className="relative" ref={menuRef}>
          <button
            onClick={() => setMenuOpen((o) => !o)}
            aria-haspopup="menu"
            aria-expanded={menuOpen}
            className="flex min-h-11 items-center gap-2 rounded-xl px-1.5 transition hover:bg-cream"
          >
            <span className="grid h-9 w-9 place-items-center rounded-full bg-brand/15 text-xs font-extrabold text-brand">
              {(user?.name ?? "A").slice(0, 1).toUpperCase()}
            </span>
            <span className="hidden text-left md:block">
              <span className="block max-w-32 truncate text-xs font-extrabold">{user?.name ?? "…"}</span>
              <span className="block max-w-32 truncate text-[10px] text-mute">{user?.role?.name ?? ""}</span>
            </span>
          </button>

          <AnimatePresence>
            {menuOpen && (
              <motion.div
                role="menu"
                initial={{ opacity: 0, y: -6, scale: 0.98 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                exit={{ opacity: 0, y: -6, scale: 0.98 }}
                transition={{ duration: 0.18, ease }}
                className="absolute right-0 top-full z-40 mt-2 w-56 overflow-hidden rounded-2xl border border-black/5 bg-white p-1.5 shadow-[0_8px_30px_rgba(14,26,58,.14)]"
              >
                <div className="border-b border-black/5 px-3 py-2.5">
                  <p className="truncate text-xs font-extrabold">{user?.name}</p>
                  <p className="truncate text-[11px] text-mute">{user?.email}</p>
                  <div className="mt-1.5 flex flex-wrap gap-1.5">
                    {user?.role?.name && (
                      <span className="rounded-full bg-ink/5 px-2 py-0.5 text-[10px] font-bold text-ink">
                        {user.role.name}
                      </span>
                    )}
                    <span className="rounded-full bg-brand/10 px-2 py-0.5 text-[10px] font-bold text-brand">
                      {user?.branch?.name ?? user?.data_scope}
                    </span>
                  </div>
                </div>
                <button
                  onClick={() => {
                    setMenuOpen(false);
                    void logout();
                  }}
                  role="menuitem"
                  className="mt-1 flex min-h-10 w-full items-center gap-2.5 rounded-xl px-3 text-xs font-bold text-danger-dark transition hover:bg-danger/10"
                >
                  <AdminIcon name="logout" size={15} />
                  Logout
                </button>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </div>

      {/* Search palette — header ke andar backdrop blur containing block
          ban jata hai, isliye portal se document.body par render hota hai
          (warna backdrop sirf header tak simit rehta tha). */}
      {mounted &&
        createPortal(
          <AnimatePresence>
          {searchOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.15 }}
            className="fixed inset-0 z-[100] flex items-start justify-center overflow-y-auto bg-black/75 p-4 pt-[8vh] backdrop-blur-sm"
            onMouseDown={(e) => {
              if (e.target === e.currentTarget) setSearchOpen(false);
            }}
          >
            <div className="relative w-full max-w-lg">
              <motion.div
                ref={paletteRef}
                initial={{ opacity: 1, x: 0, y: 0, scaleX: 1, scaleY: 1 }}
                animate={paletteControls}
                exit={paletteExit}
                transition={{ duration: 0.3, ease }}
                style={{ transformOrigin: "top left" }}
                role="dialog"
                aria-modal="true"
                aria-label="Search pages"
                className="relative w-full overflow-hidden rounded-2xl bg-white shadow-[0_20px_60px_rgba(0,0,0,.4)]"
              >
              {/* Content ko thoda delay se fade karo — morph ke dauran (button →
                  panel) text stretch na dikhe, container transform saaf lage. */}
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0, transition: { duration: 0.12 } }}
                transition={{ duration: 0.28, delay: contentDelay, ease }}
              >
              <div className="flex items-center gap-2 border-b border-black/5 px-4">
                <AdminIcon name="search" size={16} className="text-mute" />
                <input
                  ref={searchRef}
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === "Enter" && flatResults[0]) go(flatResults[0].href);
                  }}
                  placeholder="Search all pages…"
                  className="no-focus-ring min-h-12 w-full bg-transparent text-sm outline-none"
                />
                <kbd className="rounded border border-black/10 bg-cream px-1.5 py-0.5 text-[10px] font-bold text-mute">
                  Esc
                </kbd>
              </div>
              <div className="palette-scroll max-h-[70vh] overflow-y-auto p-2">
                {flatResults.length === 0 && (
                  <p className="px-3 py-8 text-center text-xs text-mute">No matching pages.</p>
                )}
                {results.map((group) => (
                  <div key={group.label} className="mb-1.5">
                    <p className="px-3 pb-1 pt-2 text-[10px] font-bold uppercase tracking-[0.14em] text-mute">
                      {group.label}
                    </p>
                    <ul>
                      {group.items.map((item) => (
                        <li key={item.href}>
                          <button
                            onClick={() => go(item.href)}
                            className="flex min-h-10 w-full items-center gap-2.5 rounded-xl px-3 text-left text-xs font-bold transition hover:bg-cream"
                          >
                            <AdminIcon name={item.icon} size={15} className="text-brand" />
                            {item.label}
                          </button>
                        </li>
                      ))}
                    </ul>
                  </div>
                ))}
              </div>
              </motion.div>
              </motion.div>
            </div>
          </motion.div>
          )}
          </AnimatePresence>,
          document.body,
        )}
    </header>
  );
}
