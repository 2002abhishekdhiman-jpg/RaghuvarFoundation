"use client";

import { useMemo } from "react";
import { motion } from "framer-motion";
import { useAdminUser } from "@/components/admin/AuthProvider";
import AdminIcon from "@/components/admin/AdminIcon";
import { PageHeader } from "@/components/admin/ui";
import { PERMISSION_MODULES as MODULES } from "@/lib/permissions";

const ease = [0.22, 1, 0.36, 1] as const;

export default function AdminPermissionsPage() {
  const { can: has } = useAdminUser();

  const stats = useMemo(() => {
    const rows = MODULES.map((m) => {
      const granted = m.actions.filter((a) => has(`${m.module}.${a}`)).length;
      return { ...m, granted, total: m.actions.length };
    });
    const full = rows.filter((r) => r.granted === r.total).length;
    const total = rows.reduce((s, r) => s + r.total, 0);
    const totalGranted = rows.reduce((s, r) => s + r.granted, 0);
    return { rows, full, modules: rows.length, total, totalGranted };
  }, [has]);

  return (
    <div className="space-y-5">
      <PageHeader
        title="Permissions"
        description="Permission catalogue (module.action) — green badges are granted to your account. Edit per role under Roles, or per admin under Admins."
        breadcrumbs={[{ label: "Admin" }, { label: "Administration" }, { label: "Permissions" }]}
      />

      {/* Summary strip */}
      <div className="grid gap-3 sm:grid-cols-3">
        {[
          { label: "Modules with full access", value: `${stats.full} / ${stats.modules}`, tone: "forest" },
          { label: "Granted permissions", value: `${stats.totalGranted} / ${stats.total}`, tone: "brand" },
          { label: "Your role", value: "Current session", tone: "ink" },
        ].map((s, i) => (
          <motion.div
            key={s.label}
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.3, delay: i * 0.05, ease }}
            className="relative overflow-hidden rounded-2xl border border-black/5 bg-white p-4 shadow-[0_8px_30px_rgba(14,26,58,.06)]"
          >
            <span
              className={`absolute inset-x-0 top-0 h-1 ${
                s.tone === "forest" ? "bg-forest" : s.tone === "brand" ? "bg-brand" : "bg-ink"
              }`}
              aria-hidden
            />
            <p className="text-[10px] font-bold uppercase tracking-wider text-mute">{s.label}</p>
            <p className="mt-1.5 text-xl font-extrabold tracking-tight text-ink">{s.value}</p>
          </motion.div>
        ))}
      </div>

      {/* Module cards */}
      <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
        {stats.rows.map(({ module, actions, icon, granted, total }, i) => {
          const fullAccess = granted === total;
          const none = granted === 0;
          return (
            <motion.article
              key={module}
              initial={{ opacity: 0, y: 14 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.3, delay: Math.min(i, 11) * 0.03, ease }}
              className="group relative overflow-hidden rounded-2xl border border-black/5 bg-white p-5 shadow-[0_8px_30px_rgba(14,26,58,.06)] transition-shadow hover:shadow-[0_16px_44px_rgba(14,26,58,.12)]"
            >
              {/* Accent bar: full = forest, partial = brand, none = mute */}
              <span
                className={`absolute inset-x-0 top-0 h-1 ${
                  fullAccess ? "bg-forest" : none ? "bg-black/15" : "bg-brand"
                }`}
                aria-hidden
              />

              <div className="flex items-center justify-between gap-3">
                <div className="flex min-w-0 items-center gap-2.5">
                  <span
                    className={`grid h-10 w-10 shrink-0 place-items-center rounded-xl transition-colors ${
                      fullAccess
                        ? "bg-forest/10 text-forest group-hover:bg-forest group-hover:text-white"
                        : none
                          ? "bg-black/5 text-mute"
                          : "bg-brand/12 text-brand group-hover:bg-brand group-hover:text-white"
                    }`}
                  >
                    <AdminIcon name={icon} size={18} />
                  </span>
                  <div className="min-w-0">
                    <h2 className="truncate text-sm font-extrabold capitalize text-ink">
                      {module.replace(/_/g, " ")}
                    </h2>
                    <p className="text-[10px] font-semibold text-mute">
                      {granted} of {total} granted
                    </p>
                  </div>
                </div>
                <span
                  className={`shrink-0 rounded-full px-2 py-1 text-[10px] font-extrabold ${
                    fullAccess ? "bg-forest/10 text-forest" : none ? "bg-black/5 text-mute" : "bg-brand/12 text-brand"
                  }`}
                >
                  {fullAccess ? "FULL" : none ? "NONE" : "PARTIAL"}
                </span>
              </div>

              {/* Progress sliver */}
              <div className="mt-3 h-1.5 overflow-hidden rounded-full bg-black/[.06]">
                <motion.div
                  initial={{ width: 0 }}
                  animate={{ width: `${Math.round((granted / total) * 100)}%` }}
                  transition={{ duration: 0.7, delay: Math.min(i, 11) * 0.03, ease }}
                  className={`h-full rounded-full ${fullAccess ? "bg-forest" : none ? "bg-transparent" : "bg-brand"}`}
                />
              </div>

              <div className="mt-3.5 flex flex-wrap gap-1.5">
                {actions.map((a) => {
                  const ok = has(`${module}.${a}`);
                  return (
                    <span
                      key={a}
                      className={`inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-[10px] font-extrabold transition ${
                        ok ? "bg-forest/10 text-forest" : "bg-black/[.04] text-mute line-through decoration-black/20"
                      }`}
                    >
                      <span
                        aria-hidden
                        className={`h-1.5 w-1.5 rounded-full ${ok ? "bg-forest" : "bg-black/20"}`}
                      />
                      {a}
                    </span>
                  );
                })}
              </div>
            </motion.article>
          );
        })}
      </div>
    </div>
  );
}
