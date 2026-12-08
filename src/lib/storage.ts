import { supabase } from "@/integrations/supabase/client";
import { approvedImagePath, profileImagePath, storefrontImageBucket, validateImage, type StorefrontImageBucket } from "./storage-rules";

async function signedInUser() {
  const { data, error } = await supabase.auth.getUser();
  if (error || !data.user) throw new Error("Please sign in again.");
  return data.user;
}

export async function getPrivateProfileImage(path: string) {
  const user = await signedInUser();
  profileImagePath.parse(path);
  if (!path.startsWith(`${user.id}/`)) throw new Error("This profile image is private.");
  const { data, error } = await supabase.storage.from("profile-images").createSignedUrl(path, 300);
  if (error || !data) throw new Error("Your profile image could not be loaded.");
  return data.signedUrl;
}

export async function saveCustomerProfileImage(file: File) {
  const extension = validateImage(file, true);
  const user = await signedInUser();
  const path = `${user.id}/${crypto.randomUUID()}.${extension}`;
  const { error: uploadError } = await supabase.storage.from("profile-images").upload(path, file, { contentType: file.type, upsert: false });
  if (uploadError) throw new Error("Your profile image could not be uploaded.");
  const { error } = await supabase.from("profiles").update({ profile_image: path }).eq("id", user.id).select("id").single();
  if (error) {
    await supabase.storage.from("profile-images").remove([path]);
    throw new Error("Your profile image could not be saved.");
  }
  return path;
}

export async function removeCustomerProfileImage(path: string) {
  const user = await signedInUser();
  profileImagePath.parse(path);
  if (!path.startsWith(`${user.id}/`)) throw new Error("This profile image is private.");
  const { error } = await supabase.from("profiles").update({ profile_image: null }).eq("id", user.id).select("id").single();
  if (error) throw new Error("Your profile image could not be removed.");
  const { error: storageError } = await supabase.storage.from("profile-images").remove([path]);
  if (storageError) throw new Error("Your photo was unlinked, but its file could not be removed.");
}

// Storage policies enforce operational readiness and publishing permission on every write.
export async function uploadApprovedStoreImage(bucket: StorefrontImageBucket, file: File) {
  storefrontImageBucket.parse(bucket);
  const extension = validateImage(file);
  await signedInUser();
  const path = `approved/${crypto.randomUUID()}.${extension}`;
  const { error } = await supabase.storage.from(bucket).upload(path, file, { contentType: file.type, upsert: false });
  if (error) throw new Error("This image could not be published. Check your access permissions.");
  return path;
}

export async function removeApprovedStoreImage(bucket: StorefrontImageBucket, path: string) {
  storefrontImageBucket.parse(bucket);
  approvedImagePath.parse(path);
  await signedInUser();
  const { error } = await supabase.storage.from(bucket).remove([path]);
  if (error) throw new Error("This image could not be removed. Check your access permissions.");
}