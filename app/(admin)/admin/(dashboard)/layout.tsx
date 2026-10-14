"use client";

/**
 * Persistent admin shell — sidebar + topbar ek baar mount hote hain
 * aur route change par REMOUNT nahi hote (sirf <main> ka content
 * badalta hai). Framer Motion sirf content fade+slide-up karta hai,
 * navigation ko block nahi karta (koi exit-wait nahi).
 */
import { useEffect, useState } from "react";
import { usePathname } from "next/navigation";
import { AnimatePresence, motion } from "framer-motion";
import Sidebar from "@/components/admin/Sidebar";
import Topbar from "@/components/admin/Topbar";
import { useAdminUser } from "@/components/admin/AuthProvider";

const ease = [0.22, 1, 0.36, 1] as const;
const COLLAPSE_KEY = "rf_sidebar_collapsed";

export default function AdminDashboardLayout({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const { logout, degraded } = useAdminUser();
  const [drawer, setDrawer] = useState(false);
  const [collapsed, setCollapsed] = useState(false);

  // Desktop collapse choice persist karo
  useEffect(() => {
    try {
      setCollapsed(window.localStorage.getItem(COLLAPSE_KEY) === "1");
    } catch {
      /* ignore */
    }
  }, []);

  const toggleCollapse = () => {
    setCollapsed((c) => {
      const next = !c;
      try {
        window.localStorage.setItem(COLLAPSE_KEY, next ? "1" : "0");
      } catch {
        /* ignore */
      }
      return next;
    });
  };

  // Route change par drawer band karo
  useEffect(() => {
    setDrawer(false);
  }, [pathname]);

  return (
    <div className="flex min-h-[100dvh] bg-cream">
      {/* Desktop sidebar (fixed, stable across navigations) */}
      <aside
        className={`hidden shrink-0 transition-[width] duration-300 lg:block ${collapsed ? "w-[76px]" : "w-64"}`}
      >
        <div className="fixed inset-y-0 left-0 w-[inherit]">
          <Sidebar collapsed={collapsed} onToggleCollapse={toggleCollapse} />
        </div>
      </aside>

      {/* Mobile drawer */}
      <AnimatePresence>
        {drawer && (
          <>
            <motion.button
              key="backdrop"
              aria-label="Close menu"
              onClick={() => setDrawer(false)}
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.2 }}
              className="fixed inset-0 z-40 bg-ink/60 lg:hidden"
            />
            <motion.aside
              key="drawer"
              initial={{ x: "-100%" }}
              animate={{ x: 0 }}
              exit={{ x: "-100%" }}
              transition={{ type: "spring", stiffness: 260, damping: 30 }}
              className="fixed inset-y-0 left-0 z-50 w-72 lg:hidden"
            >
              <Sidebar variant="drawer" onNavigate={() => setDrawer(false)} />
            </motion.aside>
          </>
        )}
      </AnimatePresence>

      <div className="flex min-w-0 flex-1 flex-col">
        {degraded && (
          <div role="alert" className="bg-danger px-4 py-2 text-center text-xs font-bold text-white">
            Can&apos;t reach the server — showing cached data. Your session is still active.{" "}
            <button onClick={() => void logout()} className="underline">
              Logout
            </button>
          </div>
        )}

        <Topbar onOpenDrawer={() => setDrawer(true)} />

        <motion.main
          key={pathname}
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.25, ease }}
          className="flex-1 p-4 md:p-6"
        >
          {children}
        </motion.main>
      </div>
    </div>
  );
}
