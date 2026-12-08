import { useRef, useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { Camera, Trash2, UserRound } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { useAuth } from "@/context/AuthContext";
import { getPrivateProfileImage, removeCustomerProfileImage, saveCustomerProfileImage } from "@/lib/storage";

export function ProfileImageSettings() {
  const { profile, refreshProfile } = useAuth();
  const input = useRef<HTMLInputElement>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const path = profile?.profile_image;
  const image = useQuery({
    queryKey: ["private-profile-image", path],
    queryFn: () => path ? getPrivateProfileImage(path) : Promise.resolve(null),
    enabled: Boolean(path), staleTime: 240000, refetchInterval: 240000,
  });
  async function upload(file: File) {
    setBusy(true); setError("");
    try {
      await saveCustomerProfileImage(file);
      await refreshProfile();
      toast.success("Profile photo saved.");
    } catch (err) { setError(err instanceof Error ? err.message : "Your photo could not be saved."); }
    finally { setBusy(false); if (input.current) input.current.value = ""; }
  }
  async function remove() {
    if (!path) return;
    setBusy(true); setError("");
    try { await removeCustomerProfileImage(path); await refreshProfile(); toast.success("Profile photo removed."); }
    catch (err) { setError(err instanceof Error ? err.message : "Your photo could not be removed."); await refreshProfile(); }
    finally { setBusy(false); }
  }
  return <section className="space-y-4">
    <h2 className="text-xl font-bold">Profile Photo</h2>
    <div className="flex flex-wrap items-center gap-4">
      <div className="grid size-20 shrink-0 place-items-center overflow-hidden rounded-lg border border-border bg-muted">
        {image.data ? <img src={image.data} alt="Your profile" className="size-full object-cover" /> : <UserRound className="size-8 text-muted-foreground" />}
      </div>
      <input ref={input} type="file" accept="image/jpeg,image/png,image/webp" hidden aria-label="Profile photo file" onChange={(event) => { const file = event.target.files?.[0]; if (file) void upload(file); }} />
      <Button type="button" variant="outline" disabled={busy} onClick={() => input.current?.click()}><Camera />{busy ? "Saving…" : "Choose Photo"}</Button>
      {path && <Button type="button" variant="ghost" disabled={busy} aria-label="Remove profile photo" onClick={() => void remove()}><Trash2 /></Button>}
    </div>
    {(error || image.isError) && <p role="alert" className="text-sm text-destructive">{error || "Your photo could not be loaded. Please try again."}</p>}
  </section>;
}