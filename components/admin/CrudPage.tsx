"use client";

/**
 * Generic CRUD page — har admin list route isi se guzarta hai.
 * Data layer: TanStack Query (stale-while-revalidate) — revisit par
 * instant render, background refresh sirf staleTime ke baad.
 * Lookups (branches/causes/categories/users) 10 min cached — mount par
 * dobara fetch nahi hote.
 */
import { useEffect, useMemo, useState } from "react";
import { motion } from "framer-motion";
import { keepPreviousData, useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { crudService, lookupsService, type CrudModule, type CrudListParams } from "@/lib/services/admin.service";
import { ApiError } from "@/lib/api-client";
import { qk, DASHBOARD_FEEDERS } from "@/lib/query/keys";
import { useAdminUser } from "@/components/admin/AuthProvider";
import { Button, Badge, PageHeader, EmptyState, ErrorState, TableSkeleton } from "@/components/admin/ui";
import { Modal, ConfirmDialog } from "@/components/admin/ui/Modal";
import { toast } from "@/components/admin/ui/Toast";
import AdminIcon, { type AdminIconName } from "@/components/admin/AdminIcon";
import type { CrudRow } from "@/lib/types/backend";

const ease = [0.22, 1, 0.36, 1] as const;

/** Module → header icon (modal professional lage, har form ka apna glyph) */
const MODULE_ICON: Record<string, AdminIconName> = {
  causes: "cause",
  campaigns: "campaign",
  events: "calendar",
  blog: "blog",
  "blog-categories": "blog",
  gallery: "gallery",
  "gallery-categories": "gallery",
  team: "team",
  testimonials: "quote",
  faqs: "faq",
  documents: "document",
  media: "media",
  roles: "roles",
  branches: "branch",
  stories: "story",
  beneficiaries: "beneficiary",
  "impact-statistics": "chart",
  announcements: "megaphone",
  settings: "settings",
  admins: "users",
  donations: "donation",
  transactions: "transaction",
  volunteers: "volunteer",
  fundraisers: "fundraiser",
  "support-requests": "support",
  "contact-messages": "mail",
  "newsletter-subscribers": "newsletter",
  "activity-logs": "logs",
};

export interface FieldConfig {
  key: string;
  label: string;
  type?: "text" | "textarea" | "number" | "select" | "checkbox" | "date" | "datetime-local" | "email";
  options?: { value: string | number; label: string }[];
  /** Load options dynamically from lookup endpoints. */
  optionsKey?: "branches" | "causes" | "blogCategories" | "galleryCategories" | "users";
  required?: boolean;
  hideInTable?: boolean;
  /** Render hint for table cell */
  badge?: boolean;
  /** Show as money column */
  money?: boolean;
  placeholder?: string;
}

export interface ActionConfig {
  label: string;
  action: string;
  tone?: "positive" | "negative";
}

interface CrudPageProps {
  module: CrudModule;
  title: string;
  description: string;
  fields: FieldConfig[];
  /** Extra list params (filters) */
  listParams?: CrudListParams;
  canCreate?: boolean;
  canEdit?: boolean;
  canDelete?: boolean;
  /** Workflow actions per row, e.g. approve/reject */
  actions?: (row: CrudRow) => ActionConfig[];
  /** Read-only: hide edit/create/delete */
  readOnly?: boolean;
}

function fmt(value: unknown): string {
  if (value === null || value === undefined || value === "") return "—";
  if (typeof value === "boolean") return value ? "Yes" : "No";
  const s = String(value);
  if (/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}/.test(s)) {
    return new Date(s).toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" });
  }
  return s.length > 60 ? `${s.slice(0, 60)}…` : s;
}

/** Hook: 350 ms debounced value (search input ke liye). */
function useDebounced<T>(value: T, delay = 350): T {
  const [debounced, setDebounced] = useState(value);
  useEffect(() => {
    const t = setTimeout(() => setDebounced(value), delay);
    return () => clearTimeout(t);
  }, [value, delay]);
  return debounced;
}

const LOOKUP_FETCHERS = {
  branches: () => lookupsService.branches(),
  causes: () => lookupsService.causes(),
  blogCategories: () => lookupsService.blogCategories(),
  galleryCategories: () => lookupsService.galleryCategories(),
  users: () => lookupsService.users() as unknown as Promise<{ data: Record<string, unknown>[] }>,
} as const;

/**
 * Shared lookup cache — options shape `{value,label}`.
 * Exported: AdminsPage bhi yahi use karta hai, taaki ek hi query key
 * (qk.lookup("branches")) par HAMESHA ek hi data shape rahe.
 * (Do alag shapes same key par = React "unique key prop" warning.)
 */
export function useLookup(key: "branches" | "causes" | "blogCategories" | "galleryCategories" | "users" | undefined) {
  return useQuery({
    queryKey: qk.lookup(key ?? "none"),
    queryFn: async () => {
      const res = await LOOKUP_FETCHERS[key!]();
      const label = key === "branches" || key === "users" ? "name" : key === "causes" ? "title" : "name";
      const sub = key === "branches" ? "code" : key === "users" ? "email" : undefined;
      return (res.data ?? []).map((r) => ({
        value: r.id as number,
        label: sub && r[sub] ? `${r[label]} (${r[sub]})` : String(r[label] ?? r.id),
      }));
    },
    enabled: Boolean(key),
    staleTime: 10 * 60_000,
    meta: { persist: true },
  });
}

export default function CrudPage({
  module,
  title,
  description,
  fields,
  listParams,
  canCreate = true,
  canEdit = true,
  canDelete = true,
  actions,
  readOnly = false,
}: CrudPageProps) {
  const queryClient = useQueryClient();
  const { can } = useAdminUser();

  const [search, setSearch] = useState("");
  const debouncedSearch = useDebounced(search, 350);
  const [page, setPage] = useState(1);
  const perPage = 20;

  const [editing, setEditing] = useState<CrudRow | null>(null);
  const [creating, setCreating] = useState(false);
  const [form, setForm] = useState<Record<string, unknown>>({});
  const [formErr, setFormErr] = useState<string | null>(null);
  const [fieldErrors, setFieldErrors] = useState<Record<string, string[]>>({});
  const [deleting, setDeleting] = useState<CrudRow | null>(null);

  const tableFields = useMemo(() => fields.filter((f) => !f.hideInTable), [fields]);

  // Query key me sab params JSON-serialize — inline object prop bhi
  // identity change par key stable rakhta hai (infinite refetch nahi).
  const paramsKey = JSON.stringify({
    search: debouncedSearch || undefined,
    page,
    per_page: perPage,
    ...(listParams ?? {}),
  });

  const listQuery = useQuery({
    queryKey: ["crud", module, JSON.parse(paramsKey) as Record<string, unknown>],
    queryFn: () => crudService.list(module, JSON.parse(paramsKey) as CrudListParams),
    placeholderData: keepPreviousData, // pagination/search par skeleton flash nahi
    staleTime: 60_000,
    retry: (n, err) => !(err instanceof ApiError && err.status < 500) && n < 2,
  });

  // Reset page when search/filters change
  useEffect(() => {
    setPage(1);
  }, [debouncedSearch]);

  const rows = listQuery.data?.data ?? [];
  const meta = listQuery.data?.meta ?? null;
  const errMsg =
    listQuery.error instanceof ApiError
      ? listQuery.error.message
      : "Failed to load data. Is the backend running?";

  // ---- Lookups (sirf jo fields chahiye, 10 min cached) ----
  const neededLookups = useMemo(() => {
    const keys = new Set<string>();
    fields.forEach((f) => f.optionsKey && keys.add(f.optionsKey));
    return Array.from(keys) as ("branches" | "causes" | "blogCategories" | "galleryCategories" | "users")[];
  }, [fields]);

  const lookupQueries = {
    branches: useLookup(neededLookups.includes("branches") ? "branches" : undefined),
    causes: useLookup(neededLookups.includes("causes") ? "causes" : undefined),
    blogCategories: useLookup(neededLookups.includes("blogCategories") ? "blogCategories" : undefined),
    galleryCategories: useLookup(neededLookups.includes("galleryCategories") ? "galleryCategories" : undefined),
    users: useLookup(neededLookups.includes("users") ? "users" : undefined),
  } as const;

  const lookupOptions = useMemo(() => {
    const out: Record<string, { value: number; label: string }[]> = {};
    neededLookups.forEach((k) => {
      out[k] = lookupQueries[k].data ?? [];
    });
    return out;
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [neededLookups, lookupQueries.branches.data, lookupQueries.causes.data, lookupQueries.blogCategories.data, lookupQueries.galleryCategories.data, lookupQueries.users.data]);

  // ---- Mutations ----
  const invalidateAfterMutation = () => {
    queryClient.invalidateQueries({ queryKey: ["crud", module] });
    if (DASHBOARD_FEEDERS.has(module)) {
      queryClient.invalidateQueries({ queryKey: ["dashboard"] });
      queryClient.invalidateQueries({ queryKey: ["donation-overview"] });
    }
  };

  const saveMutation = useMutation({
    mutationFn: (body: Record<string, unknown>) =>
      editing ? crudService.update(module, editing.id, body) : crudService.create(module, body),
    onSuccess: () => {
      closeModal();
      invalidateAfterMutation();
      toast.success(editing ? "Changes saved" : `${title.replace(/s$/, "")} created`);
    },
    onError: (err) => {
      if (err instanceof ApiError) {
        setFormErr(err.message);
        setFieldErrors(err.errors ?? {});
      } else {
        setFormErr("Something went wrong.");
      }
    },
  });

  const deleteMutation = useMutation({
    mutationFn: (id: number) => crudService.remove(module, id),
    onSuccess: () => {
      setDeleting(null);
      invalidateAfterMutation();
      toast.success("Deleted");
    },
    onError: (err) => {
      setDeleting(null);
      toast.error(err instanceof ApiError ? err.message : "Delete failed");
    },
  });

  const actionMutation = useMutation({
    mutationFn: ({ id, action }: { id: number; action: string }) => crudService.action(module, id, action),
    onSuccess: () => {
      invalidateAfterMutation();
      toast.success("Updated");
    },
    onError: (err) => toast.error(err instanceof ApiError ? err.message : "Action failed"),
  });

  // ---- Form helpers ----
  const openCreate = () => {
    const initial: Record<string, unknown> = {};
    fields.forEach((f) => {
      initial[f.key] = f.type === "checkbox" ? false : "";
    });
    setForm(initial);
    setCreating(true);
    setEditing(null);
    setFormErr(null);
    setFieldErrors({});
  };

  const openEdit = (row: CrudRow) => {
    const initial: Record<string, unknown> = {};
    fields.forEach((f) => {
      const v = row[f.key];
      // JSON fields (points/stats/social_links) — textarea me editable banane
      // ke liye pretty string; warna "[object Object]" dikhta aur data loss hota.
      initial[f.key] =
        v !== null && typeof v === "object"
          ? JSON.stringify(v, null, 2)
          : (v ?? (f.type === "checkbox" ? false : ""));
    });
    setForm(initial);
    setEditing(row);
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

  const inputCls =
    "w-full rounded-xl border border-black/10 bg-white px-3.5 py-2.5 text-sm outline-none transition focus:border-brand min-h-11";

  const showCreate = !readOnly && canCreate;
  const showEdit = !readOnly && canEdit;
  const showDelete = !readOnly && canDelete;

  return (
    <div className="space-y-5">
      <PageHeader
        title={title}
        description={description}
        count={meta?.total}
        breadcrumbs={[{ label: "Admin" }, { label: title }]}
        actions={
          showCreate ? (
            <Button onClick={openCreate}>+ New {title.replace(/s$/, "")}</Button>
          ) : undefined
        }
      />

      {/* Toolbar */}
      <div className="flex flex-wrap items-center gap-2">
        <label className="relative min-w-0 flex-1 sm:max-w-sm">
          <span className="sr-only">Search {title}</span>
          <input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder={`Search ${title.toLowerCase()}…`}
            className="w-full rounded-xl border border-black/10 bg-white px-4 py-2.5 text-sm outline-none transition focus:border-brand"
          />
        </label>
        {listQuery.isFetching && !listQuery.isPending && (
          <span className="rounded-full bg-brand/10 px-3 py-1 text-[11px] font-bold text-brand">Updating…</span>
        )}
      </div>

      {listQuery.isPending ? (
        <TableSkeleton rows={6} />
      ) : listQuery.isError ? (
        <ErrorState message={errMsg} onRetry={() => listQuery.refetch()} />
      ) : rows.length === 0 ? (
        <EmptyState action={showCreate ? <Button onClick={openCreate}>Create the first entry</Button> : undefined} />
      ) : (
        <motion.div
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.3, ease }}
          className="overflow-x-auto rounded-2xl border border-black/5 bg-white shadow-[0_8px_30px_rgba(14,26,58,.06)]"
        >
          {/* Desktop table */}
          <table className="hidden w-full text-left text-xs md:table">
            <thead>
              <tr className="sticky top-0 z-10 border-b border-black/10 bg-cream/70 text-[10px] uppercase tracking-[0.12em] text-mute backdrop-blur">
                {tableFields.map((f) => (
                  <th key={f.key} className={`px-5 py-3.5 font-extrabold ${f.money ? "text-right" : ""}`}>
                    {f.label}
                  </th>
                ))}
                {showEdit || showDelete || actions ? (
                  <th className="px-5 py-3.5 text-right font-extrabold">Actions</th>
                ) : null}
              </tr>
            </thead>
            <tbody className="divide-y divide-black/5">
              {rows.map((row, i) => (
                <motion.tr
                  key={row.id}
                  initial={{ opacity: 0, y: 6 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.25, delay: Math.min(i, 11) * 0.03, ease }}
                  className="group table-row transition-colors hover:bg-cream/70"
                >
                  {tableFields.map((f, fi) => {
                    const isRelation = f.key.includes(".");
                    const value = isRelation
                      ? f.key.split(".").reduce<unknown>((acc, k) => (acc as Record<string, unknown>)?.[k], row)
                      : row[f.key];
                    return (
                      <td
                        key={f.key}
                        className={`px-5 py-3.5 align-middle ${
                          fi === 0
                            ? "border-l-2 border-transparent font-semibold text-ink transition-colors group-hover:border-brand"
                            : ""
                        } ${f.money ? "text-right font-bold tabular-nums" : ""}`}
                      >
                        {f.badge ? (
                          <Badge value={fmt(value)} />
                        ) : (
                          <span
                            className={
                              fi === 0
                                ? "block max-w-56 truncate text-[13px] font-bold text-ink"
                                : isRelation
                                  ? "font-semibold"
                                  : "text-ink/80"
                            }
                          >
                            {f.money ? `₹${fmt(value)}` : fmt(value)}
                          </span>
                        )}
                      </td>
                    );
                  })}
                  {(showEdit || showDelete || actions) && (
                    <td className="px-5 py-3.5">
                      <div className="flex items-center justify-end gap-1.5 opacity-70 transition-opacity group-hover:opacity-100">
                        {actions?.(row).map((a) => (
                          <button
                            key={a.action}
                            title={a.label}
                            onClick={() => actionMutation.mutate({ id: row.id, action: a.action })}
                            className={`min-h-9 rounded-lg px-2.5 py-1.5 text-[10px] font-bold transition hover:scale-[1.04] ${
                              a.tone === "negative"
                                ? "bg-danger/10 text-danger-dark hover:bg-danger hover:text-white"
                                : "bg-forest/10 text-forest hover:bg-forest hover:text-white"
                            }`}
                          >
                            {a.label}
                          </button>
                        ))}
                        {showEdit && (
                          <button
                            onClick={() => openEdit(row)}
                            title="Edit"
                            className="min-h-9 rounded-lg bg-ink/5 px-2.5 py-1.5 text-[10px] font-bold text-ink transition hover:scale-[1.04] hover:bg-brand hover:text-white"
                          >
                            Edit
                          </button>
                        )}
                        {showDelete && (
                          <button
                            onClick={() => setDeleting(row)}
                            title="Delete"
                            className="min-h-9 rounded-lg bg-danger/10 px-2.5 py-1.5 text-[10px] font-bold text-danger-dark transition hover:scale-[1.04] hover:bg-danger hover:text-white"
                          >
                            Delete
                          </button>
                        )}
                      </div>
                    </td>
                  )}
                </motion.tr>
              ))}
            </tbody>
          </table>

          {/* Mobile cards (< 640 px) — horizontal scroll nahi */}
          <ul className="divide-y divide-black/5 md:hidden">
            {rows.map((row) => (
              <li key={row.id} className="relative p-4 pl-5">
                <span className="absolute inset-y-0 left-0 w-1 bg-brand/70" aria-hidden />
                <dl className="space-y-1.5">
                  {tableFields.map((f) => {
                    const isRelation = f.key.includes(".");
                    const value = isRelation
                      ? f.key.split(".").reduce<unknown>((acc, k) => (acc as Record<string, unknown>)?.[k], row)
                      : row[f.key];
                    return (
                      <div key={f.key} className="flex items-start justify-between gap-3 text-xs">
                        <dt className="shrink-0 font-bold text-mute">{f.label}</dt>
                        <dd className="min-w-0 text-right">
                          {f.badge ? (
                            <Badge value={fmt(value)} />
                          ) : (
                            <span className="break-words">{f.money ? `₹${fmt(value)}` : fmt(value)}</span>
                          )}
                        </dd>
                      </div>
                    );
                  })}
                </dl>
                {(showEdit || showDelete || actions) && (
                  <div className="mt-3 flex flex-wrap gap-1.5">
                    {actions?.(row).map((a) => (
                      <button
                        key={a.action}
                        onClick={() => actionMutation.mutate({ id: row.id, action: a.action })}
                        className={`min-h-11 rounded-lg px-3 py-2 text-[11px] font-bold ${
                          a.tone === "negative" ? "bg-danger/10 text-danger-dark" : "bg-forest/10 text-forest"
                        }`}
                      >
                        {a.label}
                      </button>
                    ))}
                    {showEdit && (
                      <button
                        onClick={() => openEdit(row)}
                        className="min-h-11 rounded-lg bg-ink/5 px-3 py-2 text-[11px] font-bold text-ink"
                      >
                        Edit
                      </button>
                    )}
                    {showDelete && (
                      <button
                        onClick={() => setDeleting(row)}
                        className="min-h-11 rounded-lg bg-danger/10 px-3 py-2 text-[11px] font-bold text-danger-dark"
                      >
                        Delete
                      </button>
                    )}
                  </div>
                )}
              </li>
            ))}
          </ul>

          {meta && meta.last_page > 1 && (
            <div className="flex items-center justify-between border-t border-black/5 px-5 py-3">
              <p className="text-[11px] text-mute">
                Page {meta.current_page} of {meta.last_page} · {meta.total} total
              </p>
              <div className="flex gap-2">
                <Button
                  tone="ghost"
                  disabled={meta.current_page <= 1 || listQuery.isFetching}
                  onClick={() => setPage((p) => Math.max(1, p - 1))}
                >
                  ← Prev
                </Button>
                <Button
                  tone="ghost"
                  disabled={meta.current_page >= meta.last_page || listQuery.isFetching}
                  onClick={() => setPage((p) => p + 1)}
                >
                  Next →
                </Button>
              </div>
            </div>
          )}
        </motion.div>
      )}

      {/* Create/Edit modal */}
      <Modal
        open={creating || Boolean(editing)}
        onClose={closeModal}
        title={editing ? `Edit ${title.replace(/s$/, "")}` : `New ${title.replace(/s$/, "")}`}
        description={
          editing
            ? "Update the details below — changes apply immediately."
            : `Fill in the details to add a new ${title.replace(/s$/, "").toLowerCase()}.`
        }
        icon={<AdminIcon name={MODULE_ICON[module] ?? "grid"} size={18} />}
        wide
        footer={
          <>
            <Button tone="ghost" onClick={closeModal}>
              Cancel
            </Button>
            <Button loading={saveMutation.isPending} onClick={() => saveMutation.mutate(form)} className="min-w-36">
              {editing ? "Save Changes" : "Create"}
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
          {fields.map((f) => (
            <div key={f.key} className={f.type === "textarea" ? "sm:col-span-2" : ""}>
              <label className="mb-1.5 block text-[11px] font-bold uppercase tracking-wider text-mute">
                {f.label}
                {f.required && <span className="text-danger-dark"> *</span>}
              </label>
              {f.type === "textarea" ? (
                <textarea
                  rows={3}
                  value={String(form[f.key] ?? "")}
                  onChange={(e) => setForm({ ...form, [f.key]: e.target.value })}
                  className={inputCls}
                  placeholder={f.placeholder}
                />
              ) : f.type === "select" ? (
                <select
                  value={String(form[f.key] ?? "")}
                  onChange={(e) => setForm({ ...form, [f.key]: e.target.value })}
                  className={inputCls}
                >
                  <option value="">— Select —</option>
                  {(f.options ?? lookupOptions[f.optionsKey ?? ""] ?? []).map((o) => (
                    <option key={o.value} value={o.value}>
                      {o.label}
                    </option>
                  ))}
                </select>
              ) : f.type === "checkbox" ? (
                <label className="flex min-h-11 cursor-pointer items-center gap-2 text-sm">
                  <input
                    type="checkbox"
                    checked={Boolean(form[f.key])}
                    onChange={(e) => setForm({ ...form, [f.key]: e.target.checked })}
                    className="h-4 w-4 rounded border-black/20 accent-[#f0a30a]"
                  />
                  {f.label}
                </label>
              ) : (
                <input
                  type={f.type ?? "text"}
                  value={String(form[f.key] ?? "")}
                  onChange={(e) => setForm({ ...form, [f.key]: e.target.value })}
                  className={inputCls}
                  placeholder={f.placeholder}
                />
              )}
              {fieldErrors[f.key] && <p className="mt-1 text-[11px] text-danger-dark">{fieldErrors[f.key][0]}</p>}
            </div>
          ))}
        </div>
      </Modal>

      {/* Delete confirmation */}
      <ConfirmDialog
        open={Boolean(deleting)}
        onClose={() => setDeleting(null)}
        onConfirm={() => deleting && deleteMutation.mutate(deleting.id)}
        loading={deleteMutation.isPending}
      />
    </div>
  );
}
