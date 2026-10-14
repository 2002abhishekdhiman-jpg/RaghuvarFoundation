/**
 * File upload service — Site Content jaise editors ke "Image URL" fields ke
 * saath "Upload" button. File backend jaati hai, wahan se Cloudinary par
 * signed upload hota hai, aur secure_url wapas milta hai.
 *
 * Save alag step hai: yeh sirf URL return karta hai, form ka Save button
 * us URL ko settings me likhta hai.
 */
import { apiUpload, type ApiEnvelope } from "@/lib/api-client";

export interface UploadedFile {
  /** Cloudinary ka permanent https URL — isi ko image fields me paste karte hain. */
  url: string;
  public_id: string;
  width: number | null;
  height: number | null;
  bytes: number | null;
  format: string | null;
}

export const uploadService = {
  /**
   * @param file   image file (jpg/png/gif/webp/avif, max 10 MB)
   * @param folder Cloudinary folder (optional — default CLOUDINARY_FOLDER)
   */
  image(file: File, folder?: string) {
    const form = new FormData();
    form.append("file", file);
    if (folder) form.append("folder", folder);
    return apiUpload<ApiEnvelope<UploadedFile>>("/admin/uploads", form);
  },
};
