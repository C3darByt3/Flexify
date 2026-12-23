import { describe, expect, it, jest } from "@jest/globals";
import { AccountDeps, handleDeleteAccount, pickSecretKey, StoredEntry } from "./handler";

const USER = "11111111-1111-1111-1111-111111111111";

function request(headers: Record<string, string> = { Authorization: "Bearer good" }, init = {}) {
  return new Request("https://x.test/delete-account", { method: "POST", headers, ...init });
}

/** In-memory stand-in for the bucket: full paths, listed one folder level at a time. */
function setup(paths: string[] = [], overrides: Partial<AccountDeps> = {}) {
  const files = new Set(paths);
  const calls: string[] = [];
  const deps: AccountDeps = {
    getUserId: async (token) => (token === "good" ? USER : null),
    listFolder: async (folder, offset, limit) => {
      const seen = new Map<string, StoredEntry>();
      for (const path of files) {
        if (!path.startsWith(`${folder}/`)) continue;
        const [name, ...rest] = path.slice(folder.length + 1).split("/");
        seen.set(name, { name, isFolder: rest.length > 0 });
      }
      return [...seen.values()].slice(offset, offset + limit);
    },
    removeFiles: async (batch) => {
      calls.push(`remove:${batch.length}`);
      batch.forEach((p) => files.delete(p));
    },
    deleteUser: async (id) => {
      calls.push(`deleteUser:${id}`);
    },
    ...overrides,
  };
  return { deps, files, calls };
}

describe("handleDeleteAccount", () => {
  it("removes the user's files before the user, and nobody else's", async () => {
    const { deps, files, calls } = setup([
      `${USER}/avatar-1.jpg`,
      `${USER}/nested/deeper/b.png`,
      "someone-else/avatar-1.jpg",
    ]);
    const res = await handleDeleteAccount(request(), deps);
    expect(res.status).toBe(200);
    expect([...files]).toEqual(["someone-else/avatar-1.jpg"]);
    expect(calls).toEqual(["remove:2", `deleteUser:${USER}`]);
  });

  it("works when the user has no files", async () => {
    const { deps, calls } = setup();
    expect((await handleDeleteAccount(request(), deps)).status).toBe(200);
    expect(calls).toEqual([`deleteUser:${USER}`]);
  });

  it("removes at most 1000 files per call", async () => {
    const { deps, files, calls } = setup(
      Array.from({ length: 2300 }, (_, i) => `${USER}/avatar-${i}.jpg`)
    );
    await handleDeleteAccount(request(), deps);
    expect(files.size).toBe(0);
    expect(calls.slice(0, 3)).toEqual(["remove:1000", "remove:1000", "remove:300"]);
  });

  it("ignores a user id in the request body", async () => {
    const { deps, calls } = setup();
    await handleDeleteAccount(
      request(undefined, { body: JSON.stringify({ user_id: "victim", id: "victim" }) }),
      deps
    );
    expect(calls).toEqual([`deleteUser:${USER}`]);
  });

  it.each([
    ["no header", {}],
    ["a non-bearer header", { Authorization: "Basic good" }],
    ["an unverified token", { Authorization: "Bearer bad" }],
  ])("returns 401 and deletes nothing with %s", async (_name, headers) => {
    const { deps, calls } = setup([`${USER}/a.jpg`]);
    const res = await handleDeleteAccount(request(headers as Record<string, string>), deps);
    expect(res.status).toBe(401);
    expect(calls).toEqual([]);
  });

  it("rejects methods other than POST", async () => {
    const { deps, calls } = setup();
    const res = await handleDeleteAccount(
      new Request("https://x.test", { headers: { Authorization: "Bearer good" } }),
      deps
    );
    expect(res.status).toBe(405);
    expect(calls).toEqual([]);
  });

  it.each(["getUserId", "listFolder", "removeFiles"] as const)(
    "keeps the account and returns a generic 500 when %s fails",
    async (step) => {
      const log = jest.spyOn(console, "error").mockImplementation(() => {});
      const { deps, calls } = setup([`${USER}/a.jpg`], {
        [step]: async () => {
          throw new Error("internal detail");
        },
      });
      const res = await handleDeleteAccount(request(), deps);
      expect(res.status).toBe(500);
      expect(await res.text()).not.toContain("internal detail");
      expect(calls.some((c) => c.startsWith("deleteUser"))).toBe(false);
      log.mockRestore();
    }
  );

  it("returns 500 when deleting the user fails", async () => {
    const log = jest.spyOn(console, "error").mockImplementation(() => {});
    const { deps } = setup([], {
      deleteUser: async () => {
        throw new Error("nope");
      },
    });
    expect((await handleDeleteAccount(request(), deps)).status).toBe(500);
    log.mockRestore();
  });
});

describe("pickSecretKey", () => {
  it("prefers the new default secret key", () => {
    expect(pickSecretKey('{"default":"sb_secret_x"}', "legacy")).toBe("sb_secret_x");
  });
  it.each([undefined, "", "{}", "not json"])("falls back to the legacy key for %p", (value) => {
    expect(pickSecretKey(value, "legacy")).toBe("legacy");
  });
  it("throws when there is no key", () => {
    expect(() => pickSecretKey(undefined, undefined)).toThrow();
  });
});
