// Supabase Edge Function (Deno): deletes the signed-in user's account.
import { createClient } from "npm:@supabase/supabase-js@2";
import { corsHeaders } from "npm:@supabase/supabase-js@2/cors";
import { AccountDeps, handleDeleteAccount, pickSecretKey } from "./handler.ts";

const admin = createClient(
  Deno.env.get("SUPABASE_URL")!,
  pickSecretKey(
    Deno.env.get("SUPABASE_SECRET_KEYS"),
    Deno.env.get("SUPABASE_SERVICE_ROLE_KEY"),
  ),
  { auth: { persistSession: false, autoRefreshToken: false } },
);
const avatars = admin.storage.from("avatars");

const deps: AccountDeps = {
  async getUserId(token) {
    const { data, error } = await admin.auth.getUser(token);
    if (!error) return data.user.id;
    // 403 means the user's token was rejected. Anything else is a server
    // problem (401 is a bad server key), which must not sign the user out.
    if (error.status === 403) return null;
    throw error;
  },
  async listFolder(folder, offset, limit) {
    const { data, error } = await avatars.list(folder, { offset, limit });
    if (error) throw error;
    return data.map((item) => ({ name: item.name, isFolder: item.id === null }));
  },
  async removeFiles(paths) {
    const { error } = await avatars.remove(paths);
    if (error) throw error;
  },
  async deleteUser(userId) {
    const { error } = await admin.auth.admin.deleteUser(userId);
    // 404: another request already deleted this user.
    if (error && error.status !== 404) throw error;
  },
};

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") {
    return new Response("ok", { headers: corsHeaders });
  }
  const res = await handleDeleteAccount(req, deps);
  for (const [name, value] of Object.entries(corsHeaders)) {
    res.headers.set(name, value);
  }
  return res;
});
