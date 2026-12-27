import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import Swal from "sweetalert2";
import { confirmAppUpdate } from "./appUpdate";

vi.mock("sweetalert2", () => ({ default: { fire: vi.fn() } }));
const t = (key) => key;
const currentBuild = Number(import.meta.env.VITE_APP_BUILD);
beforeEach(() => {
  vi.stubEnv("PROD", true);
  vi.stubGlobal("fetch", vi.fn());
  Swal.fire.mockReset();
});
afterEach(() => {
  vi.unstubAllEnvs();
  vi.unstubAllGlobals();
});

describe("app update check", () => {
  it("fetches a fresh manifest and asks before allowing a reload", async () => {
    fetch.mockResolvedValue({
      ok: true,
      json: async () => ({ build: currentBuild + 1 }),
    });
    Swal.fire.mockResolvedValue({ isConfirmed: true });
    expect(await confirmAppUpdate(t)).toBe(true);
    expect(fetch).toHaveBeenCalledWith(
      expect.stringMatching(/version\.json\?check=/),
      expect.objectContaining({ cache: "no-store" }),
    );
    expect(Swal.fire).toHaveBeenCalledWith(
      expect.objectContaining({ showCancelButton: true }),
    );
  });

  it("keeps the current app when the update is declined", async () => {
    fetch.mockResolvedValue({
      ok: true,
      json: async () => ({ build: currentBuild + 1 }),
    });
    Swal.fire.mockResolvedValue({ isConfirmed: false });
    expect(await confirmAppUpdate(t)).toBe(false);
  });

  it.each([currentBuild, currentBuild - 1, "invalid", undefined])(
    "does not prompt for build %s",
    async (build) => {
      fetch.mockResolvedValue({ ok: true, json: async () => ({ build }) });
      expect(await confirmAppUpdate(t)).toBe(false);
      expect(Swal.fire).not.toHaveBeenCalled();
    },
  );

  it("allows data refresh when the version request fails", async () => {
    fetch.mockRejectedValue(new Error("offline"));
    expect(await confirmAppUpdate(t)).toBe(false);
    expect(Swal.fire).not.toHaveBeenCalled();
  });
});
