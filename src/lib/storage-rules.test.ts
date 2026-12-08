import { describe, expect, it } from "vitest";
import { approvedImagePath, profileImagePath, storefrontImageBucket, validateImage } from "./storage-rules";

describe("Stage 2 image security rules", () => {
  it("keeps private profiles out of public storefront image requests", () => {
    expect(storefrontImageBucket.safeParse("profile-images").success).toBe(false);
    expect(storefrontImageBucket.safeParse("product-images").success).toBe(true);
  });
  it("only accepts approved storefront paths", () => {
    expect(approvedImagePath.safeParse("draft/image.png").success).toBe(false);
    expect(approvedImagePath.safeParse("approved/ca14c3ae-a277-4524-9556-0679f11907d6.png").success).toBe(true);
    expect(approvedImagePath.safeParse("approved/../../private.png").success).toBe(false);
  });
  it("requires owner-folder profile paths", () => {
    expect(profileImagePath.safeParse("shared/avatar.png").success).toBe(false);
    expect(profileImagePath.safeParse("ca14c3ae-a277-4524-9556-0679f11907d6/ca14c3ae-a277-4524-9556-0679f11907d6.png").success).toBe(true);
  });
  it("rejects executable and vector image formats", () => {
    expect(() => validateImage({ type: "image/svg+xml", size: 100 })).toThrow();
    expect(() => validateImage({ type: "text/html", size: 100 })).toThrow();
    expect(validateImage({ type: "image/png", size: 100 })).toBe("png");
  });
  it("enforces the private 2 MB limit", () => {
    expect(() => validateImage({ type: "image/jpeg", size: 2 * 1024 * 1024 + 1 }, true)).toThrow();
    expect(validateImage({ type: "image/jpeg", size: 2 * 1024 * 1024 }, true)).toBe("jpg");
  });
  it("enforces the storefront 5 MB limit", () => {
    expect(() => validateImage({ type: "image/webp", size: 5 * 1024 * 1024 + 1 })).toThrow();
    expect(validateImage({ type: "image/webp", size: 5 * 1024 * 1024 })).toBe("webp");
  });
});