// Account deletion logic, kept free of Deno and Supabase imports so Jest can
// test it. index.ts connects it to the real services.

/** Storage's remove() and list() both take at most 1000 objects per call. */
const BATCH_SIZE = 1000;

export interface StoredEntry {
  name: string;
  isFolder: boolean;
}

export interface AccountDeps {
  /** Returns null if the token is invalid. Throws if it couldn't be checked. */
  getUserId: (token: string) => Promise<string | null>;
  listFolder: (folder: string, offset: number, limit: number) => Promise<StoredEntry[]>;
  removeFiles: (paths: string[]) => Promise<void>;
  deleteUser: (userId: string) => Promise<void>;
}

/** Uses the project's default secret key, or the legacy service_role key. */
export function pickSecretKey(secretKeysJson?: string, legacyKey?: string): string {
  let key: string | undefined;
  try {
    key = JSON.parse(secretKeysJson || "{}").default;
  } catch {
    // Not valid JSON: use the legacy key.
  }
  key = key || legacyKey;
  if (!key) throw new Error("No Supabase secret key is available");
  return key;
}

async function collectFiles(deps: AccountDeps, folder: string): Promise<string[]> {
  const paths: string[] = [];
  for (let offset = 0; ; offset += BATCH_SIZE) {
    const entries = await deps.listFolder(folder, offset, BATCH_SIZE);
    for (const entry of entries) {
      const path = `${folder}/${entry.name}`;
      if (entry.isFolder) paths.push(...(await collectFiles(deps, path)));
      else paths.push(path);
    }
    if (entries.length < BATCH_SIZE) return paths;
  }
}

export async function handleDeleteAccount(req: Request, deps: AccountDeps): Promise<Response> {
  if (req.method !== "POST") {
    return Response.json({ error: "Method not allowed" }, { status: 405 });
  }

  // The user comes only from the verified token. The body is never read.
  const token = /^Bearer\s+(\S+)$/i.exec(req.headers.get("Authorization") ?? "")?.[1];

  try {
    const userId = token ? await deps.getUserId(token) : null;
    if (!userId) {
      return Response.json({ error: "Not signed in" }, { status: 401 });
    }

    // Files go first: Supabase won't delete a user who still owns any. Table
    // rows are removed by their "on delete cascade" links to auth.users.
    const paths = await collectFiles(deps, userId);
    for (let i = 0; i < paths.length; i += BATCH_SIZE) {
      await deps.removeFiles(paths.slice(i, i + BATCH_SIZE));
    }
    await deps.deleteUser(userId);

    return Response.json({ deleted: true });
  } catch (error) {
    console.error("Account deletion failed:", error);
    return Response.json({ error: "Could not delete the account" }, { status: 500 });
  }
}
