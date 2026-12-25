import {
  AuthError,
  isAuthRetryableFetchError,
  isAuthSessionMissingError,
  SupabaseClient,
} from "@supabase/supabase-js";
import supabaseClient, { createMemoryOnlyClient } from "@/supabase/supabase";

/** Supabase accepts one reset email per account per minute. */
export const RESEND_DELAY_MS = 60_000;

const CONNECTION_MESSAGE = "Couldn't connect. Check your internet connection and try again.";
const TOO_MANY_MESSAGE = "Too many attempts. Wait a few minutes and try again.";

/** Status 0 means the request never got an answer. */
const isConnectionError = (error: AuthError) =>
  isAuthRetryableFetchError(error) && error.status === 0;

/** A limit on this device's requests, which says nothing about the account. */
const isDeviceRateLimited = (error: AuthError) => error.code === "over_request_rate_limit";

/** Error codes meaning the temporary reset session can't be used any more. */
const ENDED_SESSION_CODES = [
  "session_not_found",
  "session_expired",
  "refresh_token_not_found",
  "refresh_token_already_used",
  "user_not_found",
  "bad_jwt",
];

/**
 * Asks for a reset code by email.
 *
 * Resolves whatever the server decided, because some replies (such as "too soon
 * to resend") only happen for addresses that have an account. Throws only for
 * problems that don't depend on the address.
 */
export async function requestResetCode(email: string): Promise<void> {
  const { error } = await supabaseClient.auth.resetPasswordForEmail(email);
  if (!error) return;
  if (isConnectionError(error)) throw new Error(CONNECTION_MESSAGE);
  if (isDeviceRateLimited(error)) throw new Error(TOO_MANY_MESSAGE);
  console.warn("Password reset request error:", error.code ?? error.status);
}

export type SavePasswordResult =
  | { status: "saved" }
  /** The server refused this password. The user can try another. */
  | { status: "rejected"; message: string }
  /** The reset ran out of time. The user needs a new code. */
  | { status: "expired" };

/** One attempt at resetting a password, from checking the code to signing in. */
export class PasswordReset {
  private client: SupabaseClient | null = null;
  /** A password that may have been saved although no confirmation arrived. */
  private unconfirmedPassword: string | null = null;

  /** "invalid" covers wrong, expired and used codes, and unknown addresses. */
  async verifyCode(email: string, code: string): Promise<"verified" | "invalid"> {
    const client = createMemoryOnlyClient();
    const { data, error } = await client.auth.verifyOtp({ email, token: code, type: "recovery" });

    if (error) {
      if (isConnectionError(error)) throw new Error(CONNECTION_MESSAGE);
      if (isDeviceRateLimited(error)) throw new Error(TOO_MANY_MESSAGE);
      if (error.status && error.status >= 500) {
        throw new Error("Couldn't check the code. Please try again.");
      }
      return "invalid";
    }
    if (!data.session) return "invalid";

    this.client = client;
    this.unconfirmedPassword = null;
    return "verified";
  }

  async savePassword(password: string): Promise<SavePasswordResult> {
    if (!this.client) return { status: "expired" };
    const { error } = await this.client.auth.updateUser({ password });

    if (!error) return { status: "saved" };
    if (error.code === "same_password") {
      // A retry after a lost reply: the first try had worked.
      if (this.unconfirmedPassword === password) return { status: "saved" };
      return {
        status: "rejected",
        message: "That's already your password. Choose a different one.",
      };
    }
    if (error.code === "weak_password") return { status: "rejected", message: error.message };
    if (isAuthSessionMissingError(error) || ENDED_SESSION_CODES.includes(error.code ?? "")) {
      return { status: "expired" };
    }
    if (isAuthRetryableFetchError(error)) this.unconfirmedPassword = password;
    if (isConnectionError(error)) throw new Error(CONNECTION_MESSAGE);
    if (isDeviceRateLimited(error)) throw new Error(TOO_MANY_MESSAGE);
    console.warn("Password update error:", error.code ?? error.status);
    throw new Error("Couldn't save your new password. Please try again.");
  }

  /**
   * Signs the app in once the new password is saved. Returns false if that
   * didn't work, in which case the user can sign in with the new password.
   */
  async signIn(): Promise<boolean> {
    if (!this.client) return false;
    try {
      // Ends sessions on other devices, in case someone else knew the old password.
      await this.client.auth.signOut({ scope: "others" });
      const { data } = await this.client.auth.getSession();
      if (!data.session) return false;
      const { access_token, refresh_token } = data.session;
      const { error } = await supabaseClient.auth.setSession({ access_token, refresh_token });
      return !error;
    } catch {
      return false;
    } finally {
      this.client = null;
    }
  }
}
