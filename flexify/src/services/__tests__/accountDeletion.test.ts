import { beforeEach, describe, expect, it, jest } from "@jest/globals";
import { FunctionsFetchError, FunctionsHttpError } from "@supabase/supabase-js";
import supabaseClient from "@/supabase/supabase";
import { requestAccountDeletion } from "@/services/accountDeletion";

jest.mock("@/supabase/supabase", () => ({
  __esModule: true,
  default: { functions: { invoke: jest.fn() } },
}));

const invoke = supabaseClient.functions.invoke as unknown as jest.Mock<() => Promise<unknown>>;
const httpError = (status: number) => new FunctionsHttpError(new Response("{}", { status }));

describe("requestAccountDeletion", () => {
  beforeEach(() => {
    invoke.mockReset();
  });

  it("reports a deleted account", async () => {
    invoke.mockResolvedValue({ data: { deleted: true }, error: null });
    expect(await requestAccountDeletion()).toBe("deleted");
  });

  it("reports an ended session on 401, as when a retry follows a lost response", async () => {
    invoke.mockResolvedValue({ data: null, error: httpError(401) });
    expect(await requestAccountDeletion()).toBe("session-ended");
  });

  it.each([
    ["a server error", httpError(500)],
    ["a missing function", httpError(404)],
    ["no connection", new FunctionsFetchError({})],
  ])("throws on %s so the user stays signed in", async (_name, error) => {
    invoke.mockResolvedValue({ data: null, error });
    await expect(requestAccountDeletion()).rejects.toThrow(/try again/i);
  });
});
