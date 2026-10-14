"use client";

/**
 * Notification row click → professional detail modal.
 * - donation notification → poora donation record (donor details, amount, status, cause)
 * - contact notification → poora form submission (name, email, phone, subject, message)
 * Fetch fail ho (permission/backend) to notification payload ke data se fallback.
 */
import { useRouter } from "next/navigation";
import { useQuery } from "@tanstack/react-query";
import { Modal } from "@/components/admin/ui/Modal";
import AdminIcon from "@/components/admin/AdminIcon";
import { Badge, Button, Skeleton, type BadgeTone } from "@/components/admin/ui";
import { crudService } from "@/lib/services/admin.service";
import { apiClient, ApiError, type ApiEnvelope } from "@/lib/api-client";
import { inr } from "@/lib/format";
import type { AdminNotification } from "@/lib/services/notifications.service";
import type { CrudRow } from "@/lib/types/backend";

function DetailRow({ label, value, mono = false }: { label: string; value: React.ReactNode; mono?: boolean }) {
  if (value === null || value === undefined || value === "") return null;
  return (
    <div className="flex items-start justify-between gap-4 border-b border-black/5 py-2.5 last:border-0">
      <dt className="shrink-0 text-[11px] font-bold uppercase tracking-wider text-mute">{label}</dt>
      <dd className={`min-w-0 break-words text-right text-xs font-bold text-ink ${mono ? "font-mono" : ""}`}>{value}</dd>
    </div>
  );
}

function statusTone(status?: string): BadgeTone {
  const s = (status ?? "").toLowerCase();
  if (["success", "active", "read", "approved", "paid"].includes(s)) return "success";
  if (["pending", "new", "created", "processing"].includes(s)) return "warn";
  if (["failed", "rejected", "refunded", "archived"].includes(s)) return "danger";
  return "neutral";
}

export default function NotificationDetailModal({
  notification,
  onClose,
}: {
  notification: AdminNotification | null;
  onClose: () => void;
}) {
  const router = useRouter();
  const kind = notification?.data.kind;
  const recordId =
    kind === "donation" ? Number(notification?.data.donation_id) : Number(notification?.data.message_id);

  const donationQuery = useQuery({
    queryKey: ["crud", "donations", "detail", recordId],
    queryFn: () => crudService.get("donations", recordId),
    enabled: Boolean(notification && kind === "donation" && recordId),
    staleTime: 30_000,
    retry: false,
  });

  const contactQuery = useQuery({
    queryKey: ["crud", "contact-messages", "detail", recordId],
    queryFn: () =>
      apiClient<ApiEnvelope<CrudRow>>(`/admin/contact-messages/${recordId}`),
    enabled: Boolean(notification && kind === "contact" && recordId),
    staleTime: 30_000,
    retry: false,
  });

  if (!notification) return null;

  const loading =
    (kind === "donation" && donationQuery.isPending) || (kind === "contact" && contactQuery.isPending);
  const fetchError =
    (kind === "donation" && donationQuery.isError) || (kind === "contact" && contactQuery.isError);

  const d = (donationQuery.data?.data ?? {}) as CrudRow;
  const c = (contactQuery.data?.data ?? {}) as CrudRow;
  const fallback = notification.data;

  const title = kind === "donation" ? "Donation Details" : "Contact Submission";

  // Values: API record pehle, notification payload fallback
  const donorName = String(d.donor_name ?? fallback.donor_name ?? fallback.name ?? "—");
  const donorEmail = String(d.donor_email ?? fallback.donor_email ?? fallback.email ?? "—");
  const amount = d.amount ?? fallback.amount;
  const status = String(d.payment_status ?? c.status ?? "");

  return (
    <Modal
      open={Boolean(notification)}
      onClose={onClose}
      title={title}
      description={
        kind === "donation"
          ? "Full donation record fetched from the database."
          : "Full contact form submission fetched from the database."
      }
      icon={
        <AdminIcon name={kind === "donation" ? "donation" : "mail"} size={18} />
      }
      wide
      footer={
        <>
          <Button tone="ghost" onClick={onClose}>
            Close
          </Button>
          <Button
            onClick={() => {
              const href = fallback.href ?? "/admin/dashboard";
              onClose();
              router.push(href);
            }}
          >
            Open in list
          </Button>
        </>
      }
    >
      {/* Identity header */}
      <div className="mb-4 flex items-center gap-3.5 rounded-2xl bg-cream/70 p-4">
        <span
          className={`grid h-12 w-12 shrink-0 place-items-center rounded-2xl text-base font-extrabold text-white ${
            kind === "donation" ? "bg-forest" : "bg-brand"
          }`}
          aria-hidden
        >
          {donorName.slice(0, 1).toUpperCase()}
        </span>
        <div className="min-w-0">
          <p className="truncate text-sm font-extrabold text-ink">{donorName}</p>
          <p className="truncate text-xs text-mute">{donorEmail}</p>
        </div>
        {status && (
          <span className="ml-auto shrink-0">
            <Badge value={status} tone={statusTone(status)} />
          </span>
        )}
      </div>

      {loading && (
        <div className="space-y-3">
          <Skeleton className="h-5 w-full" />
          <Skeleton className="h-5 w-5/6" />
          <Skeleton className="h-5 w-2/3" />
        </div>
      )}

      {fetchError && !loading && (
        <p className="mb-3 rounded-xl border border-danger/20 bg-danger/5 px-4 py-3 text-xs font-semibold text-danger-dark">
          Full record could not be loaded ({((kind === "donation" ? donationQuery.error : contactQuery.error) as ApiError)?.message ?? "error"}) — showing summary from the notification.
        </p>
      )}

      {!loading && kind === "donation" && (
        <dl>
          <DetailRow label="Donation #" value={String(d.donation_number ?? fallback.donation_number ?? "—")} mono />
          <DetailRow label="Amount" value={<span className="text-brand">{inr(Number(amount ?? 0))}</span>} />
          <DetailRow label="Type" value={String(d.donation_type ?? fallback.donation_type ?? "—")} />
          <DetailRow label="Cause" value={String(d.cause && typeof d.cause === "object" ? (d.cause as { title?: string }).title ?? "" : d.cause ?? fallback.cause ?? "Where needed most")} />
          <DetailRow label="Phone" value={String(d.donor_phone ?? "")} />
          <DetailRow label="Email" value={String(d.donor_email ?? fallback.donor_email ?? "")} />
          <DetailRow label="Receipt" value={String(d.receipt_number ?? "")} mono />
          <DetailRow
            label="Date"
            value={
              d.created_at
                ? new Date(String(d.created_at)).toLocaleString("en-IN", { dateStyle: "medium", timeStyle: "short" })
                : ""
            }
          />
          <DetailRow label="Anonymous" value={d.anonymous ? "Yes" : "No"} />
        </dl>
      )}

      {!loading && kind === "contact" && (
        <dl>
          <DetailRow label="Name" value={String(c.name ?? fallback.name ?? "—")} />
          <DetailRow label="Email" value={String(c.email ?? fallback.email ?? "—")} />
          <DetailRow label="Phone" value={String(c.phone ?? fallback.phone ?? "")} />
          <DetailRow label="Subject" value={String(c.subject ?? fallback.subject ?? "General")} />
          <DetailRow label="Status" value={String(c.status ?? "new")} />
          <DetailRow
            label="Received"
            value={
              c.created_at
                ? new Date(String(c.created_at)).toLocaleString("en-IN", { dateStyle: "medium", timeStyle: "short" })
                : new Date(notification.created_at).toLocaleString("en-IN", { dateStyle: "medium", timeStyle: "short" })
            }
          />
        </dl>
      )}

      {/* Full message (contact) — alag block kyunki lamba hota hai */}
      {!loading && kind === "contact" && (
        <div className="mt-4 rounded-2xl border border-black/5 bg-cream/50 p-4">
          <p className="text-[11px] font-bold uppercase tracking-wider text-mute">Message</p>
          <p className="mt-1.5 whitespace-pre-wrap text-sm leading-relaxed text-ink">
            {String(c.message ?? fallback.body ?? "—")}
          </p>
        </div>
      )}

      {/* Quick actions */}
      {!loading && kind === "contact" && (
        <div className="mt-4 flex flex-wrap gap-2">
          {String(c.email ?? fallback.email ?? "") && (
            <a
              href={`mailto:${String(c.email ?? fallback.email)}?subject=Re: ${encodeURIComponent(String(c.subject ?? "Your enquiry"))}`}
              className="inline-flex min-h-10 items-center rounded-xl bg-ink/5 px-4 text-xs font-bold text-ink transition hover:bg-brand hover:text-white"
            >
              Reply by email
            </a>
          )}
          {String(c.phone ?? fallback.phone ?? "") && (
            <a
              href={`tel:${String(c.phone ?? fallback.phone)}`}
              className="inline-flex min-h-10 items-center rounded-xl bg-ink/5 px-4 text-xs font-bold text-ink transition hover:bg-forest hover:text-white"
            >
              Call
            </a>
          )}
        </div>
      )}
    </Modal>
  );
}
