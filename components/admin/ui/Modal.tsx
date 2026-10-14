"use client";

/**
 * Accessible modal: focus trap, Esc to close, backdrop blur, animated.
 * ConfirmDialog isi primitive par bana hai.
 */
import { useEffect, useRef, useState, type ReactNode } from "react";
import { createPortal } from "react-dom";
import { motion } from "framer-motion";
import { Button } from "./index";

const ease = [0.22, 1, 0.36, 1] as const;

function useFocusTrap(open: boolean, onClose: () => void) {
  const ref = useRef<HTMLDivElement>(null);
  // Modal body ko attach karne wala ref — Modal isko dialog par lagata hai

  // Har render par inline arrow naya hota hai — agar onClose dep me rakhein to
  // controlled-input keystroke par effect re-run hota, cleanup previous focus
  // restore karta aur first focusable (cross button) par focus chala jata.
  // Isliye latest onClose ko ref me rakhte hain, deps sirf [open].
  const onCloseRef = useRef(onClose);
  useEffect(() => {
    onCloseRef.current = onClose;
  }, [onClose]);

  useEffect(() => {
    if (!open) return;
    const previouslyFocused = document.activeElement as HTMLElement | null;
    const node = ref.current;

    const focusables = () =>
      node
        ? Array.from(
            node.querySelectorAll<HTMLElement>(
              'a[href], button:not([disabled]), textarea, input, select, [tabindex]:not([tabindex="-1"])',
            ),
          ).filter((el) => !el.hasAttribute("disabled"))
        : [];

    // Sirf ek baar — agar user pehle input me type kare to focus wapas
    // cross button par na khisak jaye.
    focusables()[0]?.focus();

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        e.stopPropagation();
        onCloseRef.current();
        return;
      }
      if (e.key !== "Tab") return;
      const els = focusables();
      if (els.length === 0) return;
      const first = els[0];
      const last = els[els.length - 1];
      if (e.shiftKey && document.activeElement === first) {
        e.preventDefault();
        last.focus();
      } else if (!e.shiftKey && document.activeElement === last) {
        e.preventDefault();
        first.focus();
      }
    };

    document.addEventListener("keydown", onKeyDown, true);
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    return () => {
      document.removeEventListener("keydown", onKeyDown, true);
      document.body.style.overflow = prevOverflow;
      previouslyFocused?.focus?.();
    };
  }, [open]);

  return ref;
}

export function Modal({
  open,
  onClose,
  title,
  description,
  children,
  footer,
  wide = false,
  icon,
}: {
  open: boolean;
  onClose: () => void;
  title: string;
  description?: string;
  children: ReactNode;
  footer?: ReactNode;
  wide?: boolean;
  /** Header ke left me tone-colored icon chip */
  icon?: ReactNode;
}) {
  const dialogRef = useFocusTrap(open, onClose);

  // Portal: modal parent (header/sidebar me backdrop-blur/transform ho sakta
  // hai) ke containing block se bahar — warna overlay poori screen nahi leta.
  const [mounted, setMounted] = useState(false);
  useEffect(() => setMounted(true), []);
  if (!open || !mounted) return null;

  return createPortal(
    <div
      className="fixed inset-0 z-50 grid place-items-center bg-ink/50 p-4 backdrop-blur-sm"
      onMouseDown={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <motion.div
        ref={dialogRef}
        role="dialog"
        aria-modal="true"
        aria-label={title}
        initial={{ opacity: 0, scale: 0.97, y: 12 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        transition={{ duration: 0.25, ease }}
        onMouseDown={(e) => e.stopPropagation()}
        className={`flex max-h-[88dvh] w-full flex-col overflow-hidden rounded-3xl border border-black/5 bg-white shadow-[0_24px_70px_rgba(14,26,58,.25)] ${
          wide ? "max-w-3xl" : "max-w-lg"
        }`}
      >
        {/* Header — brand accent bar + icon + close */}
        <div className="relative flex items-start gap-3 border-b border-black/5 px-6 py-4">
          <span className="absolute inset-x-0 top-0 h-1 bg-brand" aria-hidden />
          {icon && (
            <span className="mt-0.5 grid h-9 w-9 shrink-0 place-items-center rounded-xl bg-brand/12 text-brand">
              {icon}
            </span>
          )}
          <div className="min-w-0 flex-1">
            <h2 className="text-base font-extrabold text-ink md:text-lg">{title}</h2>
            {description && <p className="mt-0.5 text-xs text-mute">{description}</p>}
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close dialog"
            className="grid h-9 w-9 shrink-0 place-items-center rounded-xl text-mute transition hover:bg-cream hover:text-ink"
          >
            <svg aria-hidden viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
              <path d="M6 6l12 12M18 6L6 18" />
            </svg>
          </button>
        </div>
        <div className="min-h-0 flex-1 overflow-y-auto px-6 py-5">{children}</div>
        {footer && (
          <div className="flex flex-wrap justify-end gap-3 border-t border-black/5 bg-cream/60 px-6 py-4">
            {footer}
          </div>
        )}
      </motion.div>
    </div>,
    document.body,
  );
}

export function ConfirmDialog({
  open,
  onClose,
  onConfirm,
  title = "Delete?",
  message = "This will permanently remove this entry. This action cannot be undone.",
  confirmLabel = "Delete",
  loading = false,
}: {
  open: boolean;
  onClose: () => void;
  onConfirm: () => void;
  title?: string;
  message?: string;
  confirmLabel?: string;
  loading?: boolean;
}) {
  return (
    <Modal
      open={open}
      onClose={onClose}
      title={title}
      footer={
        <>
          <Button tone="ghost" onClick={onClose}>
            Cancel
          </Button>
          <Button tone="danger" loading={loading} onClick={onConfirm}>
            {confirmLabel}
          </Button>
        </>
      }
    >
      <p className="text-sm text-mute">{message}</p>
    </Modal>
  );
}
