import supabaseClient from "@/supabase/supabase";

/**
 * Deletes the user's profile photos except `keepPath`. Failures are only logged:
 * the new photo is already saved, and the next upload tries the cleanup again.
 */
export async function removeOldAvatars(userId: string, keepPath: string): Promise<void> {
  try {
    const bucket = supabaseClient.storage.from("avatars");
    const { data, error } = await bucket.list(userId, { limit: 1000 });
    if (error) throw error;

    const oldPaths = data.map((file) => `${userId}/${file.name}`).filter((p) => p !== keepPath);
    if (oldPaths.length === 0) return;

    const { error: removeError } = await bucket.remove(oldPaths);
    if (removeError) throw removeError;
  } catch (e: any) {
    console.warn("Old avatar cleanup failed:", e?.message);
  }
}
