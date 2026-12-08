import { z } from "zod";

export const storefrontImageBucket = z.enum(["product-images", "category-images", "brand-assets"]);
export type StorefrontImageBucket = z.infer<typeof storefrontImageBucket>;
export const approvedImagePath = z.string().regex(/^approved\/[0-9a-f-]{36}\.(jpg|png|webp)$/);
export const profileImagePath = z.string().regex(/^[0-9a-f-]{36}\/[0-9a-f-]{36}\.(jpg|png|webp)$/);
const extensions: Record<string, string> = { "image/jpeg": "jpg", "image/png": "png", "image/webp": "webp" };

export function validateImage(file: { type: string; size: number }, profile = false) {
  const extension = extensions[file.type];
  if (!extension) throw new Error("Choose a JPG, PNG or WebP image.");
  if (file.size <= 0 || file.size > (profile ? 2 : 5) * 1024 * 1024) {
    throw new Error(profile ? "Profile images must be 2 MB or smaller." : "Store images must be 5 MB or smaller.");
  }
  return extension;
}