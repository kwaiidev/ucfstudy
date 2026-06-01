"use server";

import { revalidatePath } from "next/cache";
import { createClient } from "@/lib/supabase/server";

export type ProfileUpdateState = { error?: string; success?: boolean };

export async function updateProfile(
  _prevState: ProfileUpdateState,
  formData: FormData,
): Promise<ProfileUpdateState> {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return { error: "You must be signed in to update your profile." };
  }

  const displayName = String(formData.get("display_name") ?? "").trim();

  if (displayName.length === 0) {
    return { error: "Display name cannot be empty." };
  }

  const { error } = await supabase
    .from("profiles")
    .update({
      display_name: displayName,
      major: String(formData.get("major") ?? "").trim() || null,
      year: String(formData.get("year") ?? "").trim() || null,
      bio: String(formData.get("bio") ?? "").trim() || null,
    })
    .eq("id", user.id);

  if (error) {
    return { error: error.message };
  }

  revalidatePath("/profile");
  return { success: true };
}
