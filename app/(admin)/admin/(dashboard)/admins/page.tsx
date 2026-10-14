"use client";

import { useEffect, useState } from "react";
import { motion } from "framer-motion";
import { keepPreviousData, useQuery, useQueryClient } from "@tanstack/react-query";
import { adminService } from "@/lib/services/auth.service";
import { crudService } from "@/lib/services/admin.service";
import { ApiError } from "@/lib/api-client";
import { qk } from "@/lib/query/keys";
import { Button, ErrorState, TableSkeleton } from "@/components/admin/ui";
import { Modal } from "@/components/admin/ui/Modal";
import { ConfirmDialog } from "@/components/admin/ui/Modal";
import { useLookup } from "@/components/admin/CrudPage";
import AdminIcon from "@/components/admin/AdminIcon";
import { PERMISSION_MODULES, moduleSlugs, prettyAction, prettyModule } from "@/lib/permissions";
import type { AdminUser } from "@/lib/types/backend";

const ease = [0.22, 1, 0.36, 1] as const;

interface RoleRow {
  id: number;
  name: string;
  slug: string;
  permission_slugs?: string[] | null;
}

type PermMode = "role" | "custom";

const emptyForm = {
  name: "",
  email: "",
  phone: "",
  password: "",
  role_slug: "admin",
  branch_id: "",
  data_scope: "OWN_BRANCH",
  status: "active",
};

export default function AdminsPage() {
  const queryClient = useQueryClient();
  const [search, setSearch] = useState("");
  const [debouncedSearch, setDebouncedSearch] = useState("");
  const [page, setPage] = useState(1);

  const [editing, setEditing] = useState<AdminUser | null>(null);
  const [creating, setCreating] = useState(false);
  const [form, setForm] = useState({ ...emptyForm });
  const [saving, setSaving] = useState(false);
  const [formErr, setFormErr] = useState<string | null>(null);
  const [fieldErrors, setFieldErrors] = useState<Record<string, string[]>>({});
  const [busyId, setBusyId] = useState<number | null>(null);
  const [confirmDel, setConfirmDel] = useState<AdminUser | null>(null);
  const [deleting, setDeleting] = useState(false);
  const [listErr, setListErr] = useState<string | null>(null);

  // Permissions — "role" = inherit role set (permissions: null),
  // "custom" = enable checkboxes se chosen slugs (permissions: [...]).
  const [permMode, setPermMode] = useState<PermMode>("role");
  const [perms, setPerms] = useState<string[]>([]);

  // 350 ms debounce — submit button ki zaroorat nahi
  useEffect(() => {
    const t = setTimeout(() => {
      setDebouncedSearch(search);
      setPage(1);
    }, 350);
    return () => clearTimeout(t);
  }, [search]);

  // List — TanStack Query (revisit par instant, 60 s stale)
  const listQuery = useQuery({
    queryKey: qk.crud("admins", { search: debouncedSearch || undefined, page }),
    queryFn: () => adminService.list({ search: debouncedSearch || undefined, page }) as never,
    placeholderData: keepPreviousData,
    staleTime: 60_000,
    retry: (n, err) => !(err instanceof ApiError && err.status < 500) && n < 2,
  });
  const rows: AdminUser[] = (listQuery.data as { data?: AdminUser[] } | undefined)?.data ?? [];
  const meta = (listQuery.data as { meta?: { current_page: number; last_page: number; total: number } } | undefined)?.meta ?? null;
  const state = listQuery.isPending ? "loading" : listQuery.isError ? "error" : "ready";
  const errMsg = listQuery.error instanceof ApiError ? listQuery.error.message : "Failed to load admins";

  // Lookups — 10 min cached, dobara mount par fetch nahi
  const rolesQuery = useQuery({
    queryKey: qk.lookup("roles"),
    queryFn: async () => ((await crudService.list("roles", { per_page: 100 })).data ?? []) as unknown as RoleRow[],
    staleTime: 10 * 60_000,
    meta: { persist: true },
  });
  // Branches: shared useLookup (CrudPage ke saath ek hi query key + ek hi
  // {value,label} shape) — warna cache collision se key={undefined} aata tha.
  const branchLookup = useLookup("branches");
  const roles = rolesQuery.data ?? [];
  const branches = branchLookup.data ?? [];

  const invalidate = () => {
    queryClient.invalidateQueries({ queryKey: ["crud", "admins"] });
    queryClient.invalidateQueries({ queryKey: qk.me() });
  };

  const openCreate = () => {
    setForm({ ...emptyForm });
    setPermMode("role");
    setPerms([]);
    setCreating(true);
    setEditing(null);
    setFormErr(null);
    setFieldErrors({});
  };

  const openEdit = (a: AdminUser) => {
    setForm({
      name: a.name,
      email: a.email,
      phone: a.phone ?? "",
      password: "", // never prefill
      role_slug: a.role?.slug ?? "admin",
      branch_id: a.branch ? String(a.branch.id) : "",
      data_scope: a.data_scope,
      status: a.status,
    });
    // null = role se inherit; array = Super Admin ka chosen set.
    const override = a.permissions_override;
    setPermMode(Array.isArray(override) ? "custom" : "role");
    setPerms(Array.isArray(override) ? override : []);
    setEditing(a);
    setCreating(false);
    setFormErr(null);
    setFieldErrors({});
  };

  const closeModal = () => {
    setCreating(false);
    setEditing(null);
    setFormErr(null);
    setFieldErrors({});
  };

  const save = async () => {
    setSaving(true);
    setFormErr(null);
    setFieldErrors({});
    try {
      // null = role se inherit; [...] = custom enable-checkbox set.
      const permissions = permMode === "custom" ? perms : null;
      if (editing) {
        const body: Record<string, unknown> = {
          name: form.name,
          phone: form.phone || null,
          role_slug: form.role_slug,
          branch_id: form.branch_id ? Number(form.branch_id) : null,
          data_scope: form.data_scope,
          status: form.status,
          permissions,
        };
        await crudService.update("admins", editing.id, body);
      } else {
        await crudService.create("admins", {
          ...form,
          branch_id: form.branch_id ? Number(form.branch_id) : null,
          permissions,
        });
      }
      closeModal();
      invalidate();
    } catch (err) {
      if (err instanceof ApiError) {
        setFormErr(err.message);
        setFieldErrors(err.errors ?? {});
      } else {
        setFormErr("Something went wrong.");
      }
    } finally {
      setSaving(false);
    }
  };

  const toggleStatus = async (a: AdminUser) => {
    setBusyId(a.id);
    try {
      await crudService.action("admins", a.id, a.status === "active" ? "disable" : "enable");
      invalidate();
    } catch (err) {
      setListErr(err instanceof ApiError ? err.message : "Action failed");
    } finally {
      setBusyId(null);
    }
  };

  const confirmDelete = async () => {
    if (!confirmDel) return;
    setDeleting(true);
    setListErr(null);
    try {
      await crudService.remove("admins", confirmDel.id);
      setConfirmDel(null);
      invalidate();
    } catch (err) {
      // Backend donation-records wagarah par delete rok deta hai — message dikhao.
      setListErr(err instanceof ApiError ? err.message : "Delete failed");
      setConfirmDel(null);
    } finally {
      setDeleting(false);
    }
  };

  const inputCls =
    "w-full rounded-xl border border-black/10 bg-white px-3.5 py-2.5 text-sm outline-none transition focus:border-brand";

  const assignableRoles = roles.filter((r) => r.slug !== "super-admin" && r.slug !== "member");

  const totalPerms = PERMISSION_MODULES.reduce((s, m) => s + m.actions.length, 0);
  const activeRole = roles.find((r) => r.slug === form.role_slug);
  const rolePerms = activeRole?.permission_slugs ?? [];
  const effectiveCount = permMode === "custom" ? perms.length : rolePerms.length;

  const togglePerm = (slug: string) =>
    setPerms((prev) => (prev.includes(slug) ? prev.filter((s) => s !== slug) : [...prev, slug]));

  const toggleModule = (m: (typeof PERMISSION_MODULES)[number]) => {
    const slugs = moduleSlugs(m);
    const allOn = slugs.every((s) => perms.includes(s));
    setPerms((prev) =>
      allOn ? prev.filter((s) => !slugs.includes(s)) : [...new Set([...prev, ...slugs])],
    );
  };

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-xl font-extrabold">Admins</h1>
          <p className="mt-0.5 text-xs text-mute">Manage back-office accounts, roles and branch access.</p>
        </div>
        <Button onClick={openCreate}>+ Create Admin</Button>
      </div>

      <div className="flex gap-2">
        <input
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Search by name or email…"
          className="w-full max-w-sm rounded-xl border border-black/10 bg-white px-4 py-2.5 text-sm outline-none transition focus:border-brand"
        />
        {listQuery.isFetching && !listQuery.isPending && (
          <span className="self-center rounded-full bg-brand/10 px-3 py-1 text-[11px] font-bold text-brand">Updating…</span>
        )}
      </div>

      {listErr && (
        <div className="flex items-start justify-between gap-3 rounded-xl border border-danger/20 bg-danger/5 px-4 py-3 text-xs font-semibold text-danger-dark">
          <span>{listErr}</span>
          <button onClick={() => setListErr(null)} aria-label="Dismiss" className="shrink-0 font-bold hover:underline">
            ✕
          </button>
        </div>
      )}

      {state === "loading" && <TableSkeleton rows={5} />}

      {state === "error" && <ErrorState message={errMsg} onRetry={() => listQuery.refetch()} />}

      {state === "ready" && rows.length === 0 && (
        <div className="rounded-2xl border border-dashed border-black/10 bg-white p-10 text-center">
          <p className="text-sm font-bold">No admins found</p>
          <p className="mt-1 text-xs text-mute">Try a different search or create the first admin account.</p>
        </div>
      )}

      {state === "ready" && rows.length > 0 && (
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4, ease }}
          className="overflow-x-auto rounded-2xl border border-black/5 bg-white shadow-[0_8px_30px_rgba(14,26,58,.06)]"
        >
          <table className="w-full min-w-[760px] text-left text-xs">
            <thead>
              <tr className="border-b border-black/5 text-[10px] uppercase tracking-wider text-mute">
                <th className="px-5 py-3.5 font-bold">Name</th>
                <th className="px-5 py-3.5 font-bold">Role</th>
                <th className="px-5 py-3.5 font-bold">Branch</th>
                <th className="px-5 py-3.5 font-bold">Status</th>
                <th className="px-5 py-3.5 font-bold">Last Login</th>
                <th className="px-5 py-3.5 font-bold">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-black/5">
              {rows.map((a) => (
                <tr key={a.id} className="transition hover:bg-cream/60">
                  <td className="px-5 py-3.5">
                    <b className="block text-ink">{a.name}</b>
                    <span className="text-mute">{a.email}</span>
                  </td>
                  <td className="px-5 py-3.5 font-semibold">{a.role?.name ?? "—"}</td>
                  <td className="px-5 py-3.5">{a.branch?.name ?? "—"}</td>
                  <td className="px-5 py-3.5">
                    <span
                      className={`rounded-full px-2.5 py-1 text-[10px] font-extrabold ${
                        a.status === "active" ? "bg-forest/10 text-forest" : "bg-[#e5484d]/10 text-[#c53740]"
                      }`}
                    >
                      {a.status}
                    </span>
                  </td>
                  <td className="px-5 py-3.5 text-mute">
                    {a.last_login_at ? new Date(a.last_login_at).toLocaleDateString("en-IN") : "Never"}
                  </td>
                  <td className="px-5 py-3.5">
                    <div className="flex flex-wrap items-center gap-1.5">
                      <button
                        onClick={() => openEdit(a)}
                        className="rounded-lg bg-ink/5 px-2.5 py-1.5 text-[10px] font-bold text-ink transition hover:bg-brand hover:text-white"
                      >
                        Edit
                      </button>
                      {a.role?.slug !== "super-admin" && (
                        <>
                          <button
                            onClick={() => toggleStatus(a)}
                            disabled={busyId === a.id}
                            className={`rounded-lg px-2.5 py-1.5 text-[10px] font-bold transition ${
                              a.status === "active"
                                ? "bg-[#e5484d]/10 text-[#c53740] hover:bg-[#e5484d]/20"
                                : "bg-forest/10 text-forest hover:bg-forest/20"
                            }`}
                          >
                            {a.status === "active" ? "Disable" : "Enable"}
                          </button>
                          <button
                            onClick={() => {
                              setListErr(null);
                              setConfirmDel(a);
                            }}
                            className="rounded-lg bg-[#e5484d]/10 px-2.5 py-1.5 text-[10px] font-bold text-[#c53740] transition hover:bg-[#e5484d] hover:text-white"
                          >
                            Delete
                          </button>
                        </>
                      )}
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>

          {meta && meta.last_page > 1 && (
            <div className="flex items-center justify-between border-t border-black/5 px-5 py-3">
              <p className="text-[11px] text-mute">
                Page {meta.current_page} of {meta.last_page} · {meta.total} total
              </p>
              <div className="flex gap-2">
                <button
                  disabled={meta.current_page <= 1}
                  onClick={() => setPage(meta.current_page - 1)}
                  className="rounded-lg bg-ink/5 px-3 py-1.5 text-[11px] font-bold disabled:opacity-40"
                >
                  ← Prev
                </button>
                <button
                  disabled={meta.current_page >= meta.last_page}
                  onClick={() => setPage(meta.current_page + 1)}
                  className="rounded-lg bg-ink/5 px-3 py-1.5 text-[11px] font-bold disabled:opacity-40"
                >
                  Next →
                </button>
              </div>
            </div>
          )}
        </motion.div>
      )}

      {/* Create/Edit modal — shared Modal (focus trap, Esc, animated) */}
      <Modal
        open={creating || Boolean(editing)}
        onClose={closeModal}
        title={editing ? "Edit Admin" : "Create Admin"}
        description={
          editing
            ? "Update this admin's role, permissions, branch access and status."
            : "Add a new admin account with role, permissions and data scope."
        }
        icon={<AdminIcon name="users" size={18} />}
        wide
        footer={
          <>
            <Button tone="ghost" onClick={closeModal}>
              Cancel
            </Button>
            <Button loading={saving} onClick={save} className="min-w-36">
              {saving ? "Saving…" : editing ? "Save Changes" : "Create Admin"}
            </Button>
          </>
        }
      >
        {formErr && (
          <div className="mb-4 rounded-xl border border-danger/20 bg-danger/5 px-4 py-3 text-xs font-semibold text-danger-dark">
            {formErr}
          </div>
        )}

        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label className="mb-1.5 block text-[11px] font-bold uppercase tracking-wider text-mute">Name *</label>
            <input value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} className={inputCls} />
            {fieldErrors.name && <p className="mt-1 text-[11px] text-danger-dark">{fieldErrors.name[0]}</p>}
          </div>
          <div>
            <label className="mb-1.5 block text-[11px] font-bold uppercase tracking-wider text-mute">Email *</label>
            <input
              type="email"
              value={form.email}
              disabled={Boolean(editing)}
              onChange={(e) => setForm({ ...form, email: e.target.value })}
              className={`${inputCls} disabled:bg-black/5`}
            />
            {fieldErrors.email && <p className="mt-1 text-[11px] text-danger-dark">{fieldErrors.email[0]}</p>}
          </div>
          <div>
            <label className="mb-1.5 block text-[11px] font-bold uppercase tracking-wider text-mute">Phone</label>
            <input value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} className={inputCls} />
          </div>
          {!editing && (
            <div>
              <label className="mb-1.5 block text-[11px] font-bold uppercase tracking-wider text-mute">Password * (min 10 chars)</label>
              <input
                type="password"
                value={form.password}
                onChange={(e) => setForm({ ...form, password: e.target.value })}
                className={inputCls}
              />
              {fieldErrors.password && <p className="mt-1 text-[11px] text-danger-dark">{fieldErrors.password[0]}</p>}
            </div>
          )}
          <div>
            <label className="mb-1.5 block text-[11px] font-bold uppercase tracking-wider text-mute">Role *</label>
            <select value={form.role_slug} onChange={(e) => setForm({ ...form, role_slug: e.target.value })} className={inputCls}>
              {assignableRoles.map((r) => (
                <option key={r.id} value={r.slug}>
                  {r.name}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label className="mb-1.5 block text-[11px] font-bold uppercase tracking-wider text-mute">Branch</label>
            <select value={form.branch_id} onChange={(e) => setForm({ ...form, branch_id: e.target.value })} className={inputCls}>
              <option value="">— None —</option>
              {branches.map((b) => (
                <option key={b.value} value={b.value}>
                  {b.label}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label className="mb-1.5 block text-[11px] font-bold uppercase tracking-wider text-mute">Data Scope</label>
            <select value={form.data_scope} onChange={(e) => setForm({ ...form, data_scope: e.target.value })} className={inputCls}>
              <option value="GLOBAL">Global</option>
              <option value="OWN_BRANCH">Own Branch</option>
              <option value="ASSIGNED_RECORDS">Assigned Records</option>
              <option value="OWN_RECORDS">Own Records</option>
            </select>
          </div>
          <div>
            <label className="mb-1.5 block text-[11px] font-bold uppercase tracking-wider text-mute">Status</label>
            <select value={form.status} onChange={(e) => setForm({ ...form, status: e.target.value })} className={inputCls}>
              <option value="active">Active</option>
              <option value="disabled">Disabled</option>
            </select>
          </div>
        </div>

        {/* ---------------- Permissions — enable checkboxes ---------------- */}
        <div className="mt-5 rounded-2xl border border-black/5 bg-cream/50 p-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <p className="text-[11px] font-bold uppercase tracking-wider text-mute">Permissions</p>
              <p className="mt-0.5 text-[11px] text-mute">
                {permMode === "role"
                  ? `Inherits the ${activeRole?.name ?? "role"} permission set (${rolePerms.length} of ${totalPerms}).`
                  : `${perms.length} of ${totalPerms} permissions enabled.`}
              </p>
            </div>
            <div className="flex rounded-xl bg-black/5 p-1 text-[11px] font-bold">
              <button
                type="button"
                onClick={() => setPermMode("role")}
                className={`rounded-lg px-3 py-1.5 transition ${permMode === "role" ? "bg-white text-ink shadow-sm" : "text-mute hover:text-ink"}`}
              >
                Role default
              </button>
              <button
                type="button"
                onClick={() => setPermMode("custom")}
                className={`rounded-lg px-3 py-1.5 transition ${permMode === "custom" ? "bg-brand text-white shadow-sm" : "text-mute hover:text-ink"}`}
              >
                Custom
              </button>
            </div>
          </div>

          {fieldErrors.permissions && (
            <p className="mt-2 text-[11px] text-danger-dark">{fieldErrors.permissions[0]}</p>
          )}

          {permMode === "custom" && (
            <>
              <div className="mt-3 flex flex-wrap items-center gap-2 border-t border-black/5 pt-3">
                <button
                  type="button"
                  onClick={() => setPerms(PERMISSION_MODULES.flatMap(moduleSlugs))}
                  className="rounded-lg bg-forest/10 px-2.5 py-1.5 text-[10px] font-bold text-forest transition hover:bg-forest/20"
                >
                  Enable all
                </button>
                <button
                  type="button"
                  onClick={() => setPerms([])}
                  className="rounded-lg bg-black/5 px-2.5 py-1.5 text-[10px] font-bold text-mute transition hover:bg-black/10 hover:text-ink"
                >
                  Disable all
                </button>
                <span className="ml-auto text-[10px] font-bold text-mute">
                  {perms.length} / {totalPerms} enabled
                </span>
              </div>

              <div className="mt-3 grid gap-2.5 sm:grid-cols-2">
                {PERMISSION_MODULES.map((m) => {
                  const slugs = moduleSlugs(m);
                  const on = slugs.filter((s) => perms.includes(s)).length;
                  const full = on === slugs.length;
                  return (
                    <div
                      key={m.module}
                      className={`rounded-xl border bg-white p-3 transition ${
                        full ? "border-forest/30" : on > 0 ? "border-brand/40" : "border-black/5"
                      }`}
                    >
                      <label className="flex cursor-pointer items-center justify-between gap-2">
                        <span className="text-[11px] font-extrabold uppercase tracking-wider text-ink">
                          {prettyModule(m.module)}
                        </span>
                        <span className="flex items-center gap-2">
                          <span className={`text-[10px] font-bold ${full ? "text-forest" : "text-mute"}`}>
                            {on}/{slugs.length}
                          </span>
                          <input
                            type="checkbox"
                            checked={full}
                            ref={(el) => {
                              if (el) el.indeterminate = on > 0 && !full;
                            }}
                            onChange={() => toggleModule(m)}
                            aria-label={`Toggle all ${m.module} permissions`}
                            className="h-4 w-4 rounded border-black/20 accent-[#f0a30a]"
                          />
                        </span>
                      </label>
                      <div className="mt-2 flex flex-wrap gap-1.5">
                        {m.actions.map((a) => {
                          const slug = `${m.module}.${a}`;
                          const checked = perms.includes(slug);
                          return (
                            <label
                              key={slug}
                              className={`inline-flex cursor-pointer items-center gap-1.5 rounded-lg border px-2 py-1 text-[10px] font-bold transition ${
                                checked
                                  ? "border-brand/40 bg-brand/12 text-ink"
                                  : "border-black/10 bg-black/[.03] text-mute hover:text-ink"
                              }`}
                            >
                              <input
                                type="checkbox"
                                checked={checked}
                                onChange={() => togglePerm(slug)}
                                className="h-3.5 w-3.5 rounded border-black/20 accent-[#f0a30a]"
                              />
                              {prettyAction(a)}
                            </label>
                          );
                        })}
                      </div>
                    </div>
                  );
                })}
              </div>
            </>
          )}
        </div>
      </Modal>

      {/* Delete confirmation */}
      <ConfirmDialog
        open={Boolean(confirmDel)}
        onClose={() => setConfirmDel(null)}
        onConfirm={confirmDelete}
        loading={deleting}
        title="Delete admin?"
        message={
          confirmDel
            ? `${confirmDel.name} (${confirmDel.email}) will be removed. Accounts with donation records must be disabled instead.`
            : ""
        }
        confirmLabel="Delete Admin"
      />
    </div>
  );
}
