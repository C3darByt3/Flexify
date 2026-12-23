import { FunctionsHttpError } from "@supabase/supabase-js";
import supabaseClient from "@/supabase/supabase";

/**
 * Asks the server to delete the signed-in user's account.
 *
 * "session-ended" means the server no longer accepts this session. That happens
 * when an earlier attempt deleted the account but its response never arrived.
 */
export async function requestAccountDeletion(): Promise<"deleted" | "session-ended"> {
  const { error } = await supabaseClient.functions.invoke("delete-account", {
    method: "POST",
    timeout: 30_000,
  });

  if (!error) return "deleted";
  if (error instanceof FunctionsHttpError && error.context?.status === 401) {
    return "session-ended";
  }
  console.warn("Account deletion error:", error.message);
  throw new Error("Couldn't delete your account. Check your connection and try again.");
}
