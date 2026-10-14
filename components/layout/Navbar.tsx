"use client";
import { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { AnimatePresence, motion } from "framer-motion";
import Logo from "../ui/Logo";
import Icon from "../ui/Icon";
import { donateHref, mainLinks, type NavChild } from "@/lib/nav";

const ease = [0.22, 1, 0.36, 1] as const;

const desktopLink = (active: boolean) =>
  `relative py-1 transition-colors hover:text-brand ${active ? "text-brand" : ""}`;

const mobileLink = (active: boolean) =>
  `block rounded-xl px-3 py-3 text-sm font-bold transition-colors ${
    active ? "bg-brand/10 text-brand" : "text-ink hover:bg-cream"
  }`;

export default function Navbar({ phone, address, causes }: { phone: string; address: string; causes?: NavChild[] }) {
  // Causes dropdown — layout (DB) se aaye link, warna static fallback
  const links = causes ? mainLinks.map((l) => (l.children ? { ...l, children: causes } : l)) : mainLinks;
  const pathname = usePathname();
  const [open, setOpen] = useState(false); // mobile drawer
  const [drop, setDrop] = useState(false); // desktop dropdown
  const [sub, setSub] = useState(false); // mobile submenu
  const [stuck, setStuck] = useState(false);

  // scroll shadow
  useEffect(() => {
    const on = () => setStuck(window.scrollY > 40);
    on();
    window.addEventListener("scroll", on, { passive: true });
    return () => window.removeEventListener("scroll", on);
  }, []);

  // route change par har menu band
  useEffect(() => {
    setOpen(false);
    setDrop(false);
    setSub(false);
  }, [pathname]);

  // mobile drawer ke liye body scroll lock
  useEffect(() => {
    document.body.style.overflow = open ? "hidden" : "";
    return () => {
      document.body.style.overflow = "";
    };
  }, [open]);

  // resize par drawer close (desktop pe lock na rahe)
  useEffect(() => {
    const onResize = () => {
      if (window.innerWidth >= 1024) setOpen(false);
    };
    window.addEventListener("resize", onResize);
    return () => window.removeEventListener("resize", onResize);
  }, []);

  // Escape key se menus close
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setOpen(false);
        setDrop(false);
        setSub(false);
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  const isActive = (href: string) =>
    href === "/" ? pathname === "/" : pathname === href || pathname.startsWith(`${href}/`);

  const renderChild = (c: NavChild, i: number) => (
    <Link
      key={c.href}
      href={c.href}
      className={`flex items-center gap-3 rounded-xl px-3 py-2.5 transition-colors hover:bg-cream ${
        isActive(c.href) ? "bg-cream" : ""
      }`}
    >
      <span className="grid h-9 w-9 shrink-0 place-items-center rounded-lg bg-brand/10 text-brand">
        <Icon name={c.icon} size={18} />
      </span>
      <span className="min-w-0">
        <span className="block truncate text-[13px] font-bold text-ink">{c.label}</span>
        <span className="block truncate text-[11px] text-mute">{c.desc}</span>
      </span>
    </Link>
  );

  return (
    <header className="sticky top-0 z-50">
      <div className="hidden bg-forest text-[11px] text-white md:block">
        <div className="wrap flex justify-between py-1.5">
          <span>{phone}</span>
          <span>{address}</span>
        </div>
      </div>

      <motion.nav
        animate={{
          boxShadow: stuck ? "0 6px 24px rgba(14,26,58,.10)" : "0 0 0 rgba(0,0,0,0)",
        }}
        transition={{ duration: 0.3 }}
        className="relative bg-white"
      >
        <div className="wrap flex h-16 items-center justify-between gap-3">
          <Link href="/" aria-label="Raghuvar Foundation home" onClick={() => setOpen(false)}>
            <Logo />
          </Link>

          {/* Desktop nav */}
          <ul className="hidden items-center gap-6 text-[13px] font-semibold lg:flex">
            {links.map((l) => (
              <li
                key={l.href}
                className="relative"
                onMouseEnter={() => l.children && setDrop(true)}
                onMouseLeave={() => l.children && setDrop(false)}
              >
                <span className="flex items-center gap-1">
                  <Link href={l.href} className={desktopLink(isActive(l.href))}>
                    {l.label}
                  </Link>
                  {l.children && (
                    <button
                      type="button"
                      aria-label="Toggle causes dropdown"
                      aria-expanded={drop}
                      onClick={() => setDrop((d) => !d)}
                      className={`grid h-5 w-5 place-items-center transition-transform ${drop ? "rotate-180" : ""}`}
                    >
                      <svg width="10" height="6" viewBox="0 0 10 6" fill="none" aria-hidden>
                        <path d="m1 1 4 4 4-4" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" />
                      </svg>
                    </button>
                  )}
                </span>

                {/* Desktop dropdown */}
                {l.children && (
                  <AnimatePresence>
                    {drop && (
                      <motion.div
                        key="dropdown"
                        style={{ x: "-50%" }}
                        initial={{ opacity: 0, y: 12 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, y: 8 }}
                        transition={{ duration: 0.22, ease }}
                        className="absolute left-1/2 top-full z-50 w-[540px] pt-4"
                      >
                        <div className="grid grid-cols-2 gap-1 rounded-2xl border border-black/5 bg-white p-3 shadow-[0_24px_60px_rgba(14,26,58,.16)]">
                          {l.children.map(renderChild)}
                          <Link
                            href="/causes"
                            className="col-span-2 mt-1 rounded-xl bg-cream px-3 py-2.5 text-center text-xs font-extrabold text-ink transition-colors hover:bg-brand hover:text-white"
                          >
                            View All Causes →
                          </Link>
                        </div>
                      </motion.div>
                    )}
                  </AnimatePresence>
                )}
              </li>
            ))}
          </ul>

          <div className="flex items-center gap-2 sm:gap-3">
            <Link href={donateHref} className="btn-brand hidden sm:inline-flex">
              Donate Now
            </Link>
            <button
              type="button"
              aria-label={open ? "Close menu" : "Open menu"}
              aria-expanded={open}
              aria-controls="mobile-menu"
              onClick={() => setOpen((o) => !o)}
              className="grid h-10 w-10 place-items-center lg:hidden"
            >
              <span className="relative block h-5 w-6">
                <i
                  className={`absolute left-0 top-0 block h-0.5 w-6 rounded bg-ink transition-all ${
                    open ? "translate-y-[9px] rotate-45" : ""
                  }`}
                />
                <i
                  className={`absolute left-0 top-[9px] block h-0.5 w-6 rounded bg-ink transition-all ${
                    open ? "opacity-0" : ""
                  }`}
                />
                <i
                  className={`absolute left-0 top-[18px] block h-0.5 w-6 rounded bg-ink transition-all ${
                    open ? "w-6 -translate-y-[9px] -rotate-45" : ""
                  }`}
                />
              </span>
            </button>
          </div>
        </div>
      </motion.nav>

      {/* Mobile backdrop */}
      <AnimatePresence>
        {open && (
          <motion.button
            key="backdrop"
            type="button"
            aria-label="Close menu"
            onClick={() => setOpen(false)}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-40 cursor-default bg-ink/60 backdrop-blur-[2px] lg:hidden"
          />
        )}
      </AnimatePresence>

      {/* Mobile drawer */}
      <AnimatePresence>
        {open && (
          <motion.aside
            id="mobile-menu"
            key="drawer"
            initial={{ x: "100%" }}
            animate={{ x: 0 }}
            exit={{ x: "100%" }}
            transition={{ type: "spring", stiffness: 260, damping: 30 }}
            className="fixed right-0 top-0 z-50 flex h-[100dvh] w-[86%] max-w-sm flex-col bg-white shadow-2xl lg:hidden"
          >
            <div className="flex items-center justify-between border-b border-black/5 px-5 py-4">
              <Link href="/" aria-label="Raghuvar Foundation home" onClick={() => setOpen(false)}>
                <Logo />
              </Link>
              <button
                type="button"
                aria-label="Close menu"
                onClick={() => setOpen(false)}
                className="grid h-10 w-10 place-items-center rounded-full bg-cream text-ink transition hover:bg-brand hover:text-white"
              >
                <svg width="14" height="14" viewBox="0 0 14 14" fill="none" aria-hidden>
                  <path d="m1 1 12 12M13 1 1 13" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
                </svg>
              </button>
            </div>

            <nav className="flex-1 overflow-y-auto px-4 py-4">
              <ul className="space-y-1">
                {links.map((l, i) => (
                  <motion.li
                    key={l.href}
                    initial={{ opacity: 0, x: 26 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: 0.06 + i * 0.06, duration: 0.35, ease }}
                  >
                    {l.children ? (
                      <>
                        <div className="flex items-center justify-between rounded-xl">
                          <Link
                            href={l.href}
                            onClick={() => setOpen(false)}
                            className={`flex-1 ${mobileLink(isActive(l.href))}`}
                          >
                            {l.label}
                          </Link>
                          <button
                            type="button"
                            aria-label="Toggle causes submenu"
                            aria-expanded={sub}
                            onClick={() => setSub((s) => !s)}
                            className={`grid h-9 w-9 place-items-center transition-transform ${sub ? "rotate-180" : ""}`}
                          >
                            <svg width="10" height="6" viewBox="0 0 10 6" fill="none" aria-hidden>
                              <path d="m1 1 4 4 4-4" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
                            </svg>
                          </button>
                        </div>
                        <AnimatePresence initial={false}>
                          {sub && (
                            <motion.ul
                              key="submenu"
                              initial={{ height: 0, opacity: 0 }}
                              animate={{ height: "auto", opacity: 1 }}
                              exit={{ height: 0, opacity: 0 }}
                              transition={{ duration: 0.3, ease }}
                              className="overflow-hidden"
                            >
                              <li className="border-l-2 border-brand/40 py-1 pl-3">
                                {l.children.map((c) => (
                                  <Link
                                    key={c.href}
                                    href={c.href}
                                    onClick={() => setOpen(false)}
                                    className={`flex items-center gap-3 rounded-xl px-3 py-2.5 transition-colors ${
                                      isActive(c.href) ? "bg-brand/10 text-brand" : "text-ink hover:bg-cream"
                                    }`}
                                  >
                                    <span className="grid h-8 w-8 shrink-0 place-items-center rounded-lg bg-brand/10 text-brand">
                                      <Icon name={c.icon} size={16} />
                                    </span>
                                    <span className="text-sm font-semibold">{c.label}</span>
                                  </Link>
                                ))}
                              </li>
                            </motion.ul>
                          )}
                        </AnimatePresence>
                      </>
                    ) : (
                      <Link
                        href={l.href}
                        onClick={() => setOpen(false)}
                        className={mobileLink(isActive(l.href))}
                      >
                        {l.label}
                      </Link>
                    )}
                  </motion.li>
                ))}
              </ul>
            </nav>

            <div className="space-y-3 border-t border-black/5 p-4">
              <Link
                href={donateHref}
                onClick={() => setOpen(false)}
                className="btn-brand w-full justify-center"
              >
                Donate Now
              </Link>
              <a href={`tel:${phone}`} className="block text-center text-xs font-bold text-mute">
                {phone}
              </a>
            </div>
          </motion.aside>
        )}
      </AnimatePresence>
    </header>
  );
}
