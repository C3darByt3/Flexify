import { beforeEach, describe, expect, it, jest } from "@jest/globals";
import supabaseClient from "@/supabase/supabase";
import { removeOldAvatars } from "@/services/avatarStorage";

const mockList = jest.fn<(...args: unknown[]) => Promise<unknown>>();
const mockRemove = jest.fn<(...args: unknown[]) => Promise<unknown>>();

jest.mock("@/supabase/supabase", () => ({
  __esModule: true,
  default: {
    storage: {
      from: jest.fn(() => ({
        list: (...a: unknown[]) => mockList(...a),
        remove: (...a: unknown[]) => mockRemove(...a),
      })),
    },
  },
}));

describe("removeOldAvatars", () => {
  beforeEach(() => {
    mockList.mockReset();
    mockRemove.mockReset().mockResolvedValue({ data: [], error: null });
    jest.spyOn(console, "warn").mockImplementation(() => {});
  });

  it("removes every photo in the user's folder except the new one", async () => {
    mockList.mockResolvedValue({
      data: [{ name: "avatar-1.jpg" }, { name: "avatar-2.png" }, { name: "avatar-3.jpg" }],
      error: null,
    });
    await removeOldAvatars("u1", "u1/avatar-3.jpg");
    expect(supabaseClient.storage.from).toHaveBeenCalledWith("avatars");
    expect(mockList.mock.calls[0][0]).toBe("u1");
    expect(mockRemove).toHaveBeenCalledWith(["u1/avatar-1.jpg", "u1/avatar-2.png"]);
  });

  it("does nothing when only the new photo exists", async () => {
    mockList.mockResolvedValue({ data: [{ name: "avatar-3.jpg" }], error: null });
    await removeOldAvatars("u1", "u1/avatar-3.jpg");
    expect(mockRemove).not.toHaveBeenCalled();
  });

  it("never throws, so a failed cleanup can't fail the upload", async () => {
    mockList.mockResolvedValueOnce({ data: null, error: new Error("denied") });
    await expect(removeOldAvatars("u1", "u1/a.jpg")).resolves.toBeUndefined();
    mockList.mockRejectedValueOnce(new Error("offline"));
    await expect(removeOldAvatars("u1", "u1/a.jpg")).resolves.toBeUndefined();
    mockList.mockResolvedValueOnce({ data: [{ name: "b.jpg" }], error: null });
    mockRemove.mockResolvedValueOnce({ data: null, error: new Error("denied") });
    await expect(removeOldAvatars("u1", "u1/a.jpg")).resolves.toBeUndefined();
  });
});
