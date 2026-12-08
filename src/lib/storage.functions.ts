import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";
import { approvedImagePath, storefrontImageBucket } from "./storage-rules";

// Public reads use a publishable client and storage policies, never administrative access.
export const getApprovedImageUrl = createServerFn({ method: "GET" })
  .inputValidator((input) => z.object({ bucket: storefrontImageBucket, path: approvedImagePath }).parse(input))
  .handler(async ({ data }) => {
    const url = process.env['SUPABASE_URL'];
    const key = process.env['SUPABASE_PUBLISHABLE_KEY'];
    if (!url || !key) throw new Error("Images are temporarily unavailable.");
    const { customerAuthClient } = await import("./customer-auth.server");
    const client = customerAuthClient(url, key);
    const { data: image, error } = await client.storage.from(data.bucket).createSignedUrl(data.path, 300);
    if (error || !image) throw new Error("This image is unavailable.");
    // The browser uses its configured public origin, not a server-only draft origin.
    const browserUrl = import.meta.env['VITE_SUPABASE_URL'];
    if (!browserUrl) throw new Error("Images are temporarily unavailable.");
    return { url: image.signedUrl.replace(url, browserUrl), expiresIn: 300 };
  });