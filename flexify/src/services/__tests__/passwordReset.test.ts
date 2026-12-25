import { afterEach, beforeEach, describe, expect, it, jest } from "@jest/globals";
import AsyncStorage from "@react-native-async-storage/async-storage";

jest.mock("@react-native-async-storage/async-storage", () =>
  require("@react-native-async-storage/async-storage/jest/async-storage-mock")
);
jest.mock("expo-secure-store", () => {
  const items = new Map<string, string>();
  return {
    setItemAsync: async (key: string, value: string) => void items.set(key, value),
    getItemAsync: async (key: string) => items.get(key) ?? null,
    deleteItemAsync: async (key: string) => void items.delete(key),
  };
});

// Real Supabase clients talking to a fake server, so these tests also cover
// where Supabase keeps the session.
process.env.EXPO_PUBLIC_SUPABASE_URL = "https://supabase.test";
process.env.EXPO_PUBLIC_SUPABASE_KEY = "test-key";
const { default: appClient } =
  require("@/supabase/supabase") as typeof import("@/supabase/supabase");
const { PasswordReset, requestResetCode } =
  require("@/services/passwordReset") as typeof import("@/services/passwordReset");

type Reply = { status: number; body?: object } | "offline";
let replies: Record<string, Reply>;
let requests: Array<{ route: string; url: string; body: any }>;

const base64url = (value: object) => btoa(JSON.stringify(value)).replace(/=+$/, "");
const user = { id: "user-1", aud: "authenticated", email: "someone@example.com" };
const expiresAt = Math.floor(Date.now() / 1000) + 3600;
const session = {
  access_token: `${base64url({ alg: "HS256", typ: "JWT" })}.${base64url({
    sub: user.id,
    exp: expiresAt,
  })}.${base64url({})}`,
  refresh_token: "refresh-1",
  token_type: "bearer",
  expires_in: 3600,
  expires_at: expiresAt,
  user,
};
const refusal = (status: number, code: string, msg = code): Reply => ({
  status,
  body: { code: status, error_code: code, msg },
});

const realFetch = globalThis.fetch;
const appSession = async () => (await appClient.auth.getSession()).data.session;
const verified = async () => {
  const reset = new PasswordReset();
  expect(await reset.verifyCode(user.email, "123456")).toBe("verified");
  return reset;
};

beforeEach(async () => {
  jest.spyOn(console, "warn").mockImplementation(() => {});
  requests = [];
  replies = {
    "POST /recover": { status: 200, body: {} },
    "POST /verify": { status: 200, body: session },
    "PUT /user": { status: 200, body: user },
    "GET /user": { status: 200, body: user },
    "POST /logout": { status: 204 },
  };
  globalThis.fetch = (async (input: any, init: any) => {
    const url = String(input);
    const route = `${init?.method ?? "GET"} ${new URL(url).pathname.replace("/auth/v1", "")}`;
    requests.push({ route, url, body: init?.body ? JSON.parse(init.body) : null });
    const reply = replies[route];
    if (!reply || reply === "offline") throw new TypeError("Network request failed");
    return new Response(reply.status === 204 ? null : JSON.stringify(reply.body), {
      status: reply.status,
      headers: { "Content-Type": "application/json" },
    });
  }) as typeof fetch;
  await appClient.auth.signOut({ scope: "local" });
  await AsyncStorage.clear();
  requests = [];
});

afterEach(() => {
  globalThis.fetch = realFetch;
  jest.restoreAllMocks();
});

describe("requestResetCode", () => {
  it.each<[string, Reply]>([
    ["a sent email", { status: 200, body: {} }],
    ["a resend that came too soon", refusal(429, "over_email_send_rate_limit")],
    ["an address the email service won't send to", refusal(400, "email_address_not_authorized")],
    ["a failed send", refusal(500, "unexpected_failure")],
    ["a busy server", { status: 503, body: {} }],
  ])("looks the same for %s, so it can't reveal an account", async (_name, reply) => {
    replies["POST /recover"] = reply;
    await expect(requestResetCode(user.email)).resolves.toBeUndefined();
  });

  it("reports a lost connection", async () => {
    replies["POST /recover"] = "offline";
    await expect(requestResetCode(user.email)).rejects.toThrow(/connection/i);
  });

  it("reports too many requests from this device", async () => {
    replies["POST /recover"] = refusal(429, "over_request_rate_limit");
    await expect(requestResetCode(user.email)).rejects.toThrow(/too many/i);
  });
});

describe("PasswordReset", () => {
  it("sends the code as a recovery code", async () => {
    await verified();
    expect(requests[0].body).toMatchObject({
      email: user.email,
      token: "123456",
      type: "recovery",
    });
  });

  it("keeps the app signed out, and stores nothing, until the password is saved", async () => {
    const events: string[] = [];
    const { data } = appClient.auth.onAuthStateChange((event, s) => {
      if (s) events.push(event);
    });

    const reset = await verified();
    expect(await appSession()).toBeNull();
    expect(await reset.savePassword("new-password")).toEqual({ status: "saved" });
    expect(await appSession()).toBeNull();
    expect(await AsyncStorage.getAllKeys()).toEqual([]);
    expect(events).toEqual([]);

    expect(await reset.signIn()).toBe(true);
    expect((await appSession())?.user.id).toBe(user.id);
    expect(requests.find((r) => r.route === "POST /logout")?.url).toContain("scope=others");
    data.subscription.unsubscribe();
  });

  it("treats wrong, expired and used codes alike", async () => {
    replies["POST /verify"] = refusal(403, "otp_expired");
    expect(await new PasswordReset().verifyCode(user.email, "000000")).toBe("invalid");
  });

  it.each<[string, Reply, RegExp]>([
    ["no connection", "offline", /connection/i],
    ["too many tries", refusal(429, "over_request_rate_limit"), /too many/i],
    ["a server error", refusal(500, "unexpected_failure"), /try again/i],
  ])("doesn't call the code wrong on %s", async (_name, reply, message) => {
    replies["POST /verify"] = reply;
    await expect(new PasswordReset().verifyCode(user.email, "123456")).rejects.toThrow(message);
  });

  it("can't save a password without a checked code", async () => {
    expect(await new PasswordReset().savePassword("new-password")).toEqual({ status: "expired" });
    expect(requests).toEqual([]);
  });

  it("passes on why a password is too weak", async () => {
    const reset = await verified();
    replies["PUT /user"] = refusal(422, "weak_password", "Password should be longer.");
    expect(await reset.savePassword("abcdef")).toEqual({
      status: "rejected",
      message: "Password should be longer.",
    });
  });

  it("rejects the current password", async () => {
    const reset = await verified();
    replies["PUT /user"] = refusal(422, "same_password");
    expect(await reset.savePassword("old-password")).toMatchObject({ status: "rejected" });
  });

  it("succeeds on a retry when the first reply was lost after saving", async () => {
    const reset = await verified();
    replies["PUT /user"] = "offline";
    await expect(reset.savePassword("new-password")).rejects.toThrow(/connection/i);
    replies["PUT /user"] = refusal(422, "same_password");
    expect(await reset.savePassword("new-password")).toEqual({ status: "saved" });
  });

  it("asks for a new code when the reset session has ended", async () => {
    const reset = await verified();
    replies["PUT /user"] = refusal(403, "session_not_found");
    expect(await reset.savePassword("new-password")).toEqual({ status: "expired" });
  });

  it("leaves the app signed out if signing in fails after saving", async () => {
    const reset = await verified();
    await reset.savePassword("new-password");
    replies["GET /user"] = "offline";
    expect(await reset.signIn()).toBe(false);
    expect(await appSession()).toBeNull();
  });
});
