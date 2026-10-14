"use client";

/**
 * "Image URL" fields ke saath file-upload option (Cloudinary).
 *
 * - <ImageUploadButton> sirf button hai — file pick → POST /admin/uploads →
 *   Cloudinary secure_url onUploaded() me. Isko kisi bhi row/field me daal sakte ho.
 * - <ImageUrlField> poora field hai: label + URL input + Upload button +
 *   chhota preview. Value par save abhi bhi parent ka Save button karta hai.
 *
 * Button sirf tab dikhta hai jab user ko `media.upload` permission ho —
 * warna field sirf URL input ki tarah rehta hai.
 */
import { useRef, useState } from "react";
import { uploadService } from "@/lib/services/upload.service";
import { ApiError } from "@/lib/api-client";
import { toast } from "@/components/admin/ui/Toast";
import { Button } from "@/components/admin/ui";
import { useAdminUser } from "@/components/admin/AuthProvider";

const INPUT_CLS =
  "min-h-11 w-full min-w-0 rounded-xl border border-black/10 bg-white px-3.5 py-2.5 text-sm outline-none transition focus:border-brand";

type ButtonProps = {
  /** Cloudinary secure_url yahan aata hai — parent usse form state me likhe. */
  onUploaded: (url: string) => void;
  /** Media library me folder (optional). */
  folder?: string;
  accept?: string;
  /** "icon" = sirf ⬆ (compact rows), "full" = ⬆ Upload. */
  variant?: "icon" | "full";
  className?: string;
};

export function ImageUploadButton({
  onUploaded,
  folder,
  accept = "image/*",
  variant = "full",
  className = "",
}: ButtonProps) {
  const { can } = useAdminUser();
  const inputRef = useRef<HTMLInputElement>(null);
  const [busy, setBusy] = useState(false);

  if (!can("media.upload")) return null;

  const handleFile = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = ""; // same file dobara choose karne par bhi change fire ho
    if (!file) return;

    setBusy(true);
    try {
      const res = await uploadService.image(file, folder);
      const url = res.data?.url;
      if (!url) throw new ApiError(0, "Cloudinary se URL nahi mila");
      onUploaded(url);
      toast.success("Uploaded to Cloudinary");
    } catch (err) {
      toast.error(err instanceof ApiError ? err.message : "Upload failed");
    } finally {
      setBusy(false);
    }
  };

  const label = variant === "icon" ? "⬆" : "⬆ Upload";

  return (
    <>
      <input
        ref={inputRef}
        type="file"
        accept={accept}
        className="hidden"
        onChange={handleFile}
        aria-hidden
        tabIndex={-1}
      />
      <Button
        tone="ghost"
        loading={busy}
        onClick={() => inputRef.current?.click()}
        title={busy ? "Uploading…" : "File choose karke Cloudinary par upload karo"}
        aria-label="Upload file to Cloudinary"
        className={`shrink-0 ${variant === "icon" ? "px-3" : ""} ${className}`}
      >
        {busy ? "Uploading…" : label}
      </Button>
    </>
  );
}

type FieldProps = {
  label: string;
  value: string;
  onChange: (value: string) => void;
  placeholder?: string;
  hint?: string;
  folder?: string;
  className?: string;
};

/** Label + URL input + Upload button + preview — Site Content ke image fields ka default control. */
export function ImageUrlField({ label, value, onChange, placeholder, hint, folder, className = "" }: FieldProps) {
  const trimmed = value.trim();

  return (
    <div className={className}>
      <label className="mb-1.5 block text-[11px] font-bold uppercase tracking-wider text-mute">{label}</label>

      <div className="flex items-center gap-2">
        {trimmed !== "" && (
          <span className="grid h-11 w-11 shrink-0 place-items-center overflow-hidden rounded-xl border border-black/10 bg-cream">
            {/* eslint-disable-next-line @next/next/no-img-element -- admin preview: arbitrary URL, host unknown */}
            <img src={trimmed} alt="" className="h-full w-full object-cover" />
          </span>
        )}
        <input
          value={value}
          onChange={(e) => onChange(e.target.value)}
          placeholder={placeholder}
          className={`${INPUT_CLS} flex-1`}
        />
        <ImageUploadButton onUploaded={onChange} folder={folder} />
      </div>

      {hint && <p className="mt-1 text-[11px] text-mute">{hint}</p>}
    </div>
  );
}
