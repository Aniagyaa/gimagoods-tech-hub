import { describe, expect, it } from "vitest";
import { loadEnv } from "vite";

// Integration regression: use the public Data API, never privileged credentials.
const env = loadEnv("test", process.cwd(), "VITE_");
const url = env["VITE_SUPABASE_URL"];
const key = env["VITE_SUPABASE_PUBLISHABLE_KEY"];
if (!url || !key) throw new Error("Contact security tests require the public backend configuration.");

const valid = {
  full_name: "Security Regression",
  email: "contact-security@example.com",
  phone: "0598809921",
  subject: "Security regression",
  message: "This rejected message must never be stored.",
};

async function rejectedInsert(patch: Record<string, unknown>, code: string) {
  if (!url || !key) throw new Error("Contact security tests require the public backend configuration.");
  const response = await fetch(`${url}/rest/v1/contact_submissions`, {
    method: "POST",
    headers: { apikey: key, "Content-Type": "application/json", Prefer: "return=minimal" },
    body: JSON.stringify({ ...valid, ...patch }),
  });
  expect(response.ok).toBe(false);
  const result = await response.json() as { code?: string };
  expect(result.code).toBe(code);
}

describe("public contact insert protection (live database)", () => {
  it.each([
    ["full_name", " "],
    ["email", "not-email"],
    ["phone", "letters-only"],
    ["subject", " "],
    ["message", "short"],
  ])("rejects malformed %s without server-form validation", async (field, value) => {
    await rejectedInsert({ [field]: value }, "42501");
  });
  it.each([
    ["full_name", 101], ["email", 256], ["phone", 26],
    ["subject", 151], ["message", 5001],
  ])("rejects oversized %s", async (field, length) => {
    await rejectedInsert({ [field]: "x".repeat(length) }, "42501");
  });
  it("rejects caller-supplied message identifiers", async () => {
    await rejectedInsert({ id: "ca14c3ae-a277-4524-9556-0679f11907d6" }, "42501");
  });
  it("rejects caller-supplied submission dates", async () => {
    await rejectedInsert({ created_at: "2000-01-01T00:00:00Z" }, "42501");
  });
});