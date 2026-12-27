import React from "react";
import { act, cleanup, render, screen, waitFor } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { clearCache } from "./cacheHelpers";
import { getCacheState } from "./cacheState";
import useCacheClear from "@/hooks/useCacheClear";

const mocks = vi.hoisted(() => ({
  cacheClear: vi.fn(),
  dispatch: vi.fn(),
  confirm: vi.fn(),
  success: vi.fn(),
  error: vi.fn(),
}));
vi.mock("@/services/DashboardService", () => ({
  default: class {
    cacheClear = mocks.cacheClear;
  },
}));
vi.mock("@/store", () => ({ default: { dispatch: mocks.dispatch } }));
vi.mock("./appUpdate", () => ({ confirmAppUpdate: mocks.confirm }));
vi.mock("react-toastify", () => ({
  toast: { success: mocks.success, error: mocks.error },
}));

const t = (key) => key;
beforeEach(() => {
  vi.clearAllMocks();
  mocks.confirm.mockResolvedValue(false);
  localStorage.setItem("token", "session-token");
  localStorage.setItem("user", "session-user");
  sessionStorage.setItem("session", "keep");
});
afterEach(cleanup);

describe("shared cache clearing", () => {
  it("locks both controls, resets data once, remounts the page and preserves session storage", async () => {
    let finish;
    mocks.cacheClear.mockReturnValue(
      new Promise((resolve) => {
        finish = resolve;
      }),
    );
    const mounted = vi.fn();
    function Page() {
      React.useEffect(() => {
        mounted();
      }, []);
      return <div>Page data</div>;
    }
    function Harness() {
      const { clearing, revision } = useCacheClear();
      return (
        <>
          <button disabled={clearing}>Desktop</button>
          <button disabled={clearing}>Mobile</button>
          <Page key={revision} />
        </>
      );
    }
    render(<Harness />);
    let pending;
    act(() => {
      pending = clearCache(t);
    });
    expect(screen.getByText("Desktop")).toBeDisabled();
    expect(screen.getByText("Mobile")).toBeDisabled();
    await clearCache(t);
    expect(mocks.cacheClear).toHaveBeenCalledTimes(1);
    expect(mocks.dispatch).not.toHaveBeenCalled();
    await act(async () => {
      finish();
      await pending;
    });
    expect(mocks.dispatch).toHaveBeenCalledWith(
      expect.objectContaining({ type: "api/resetApiState" }),
    );
    expect(mounted).toHaveBeenCalledTimes(2);
    expect(screen.getByText("Desktop")).toBeEnabled();
    expect(localStorage.getItem("token")).toBe("session-token");
    expect(localStorage.getItem("user")).toBe("session-user");
    expect(sessionStorage.getItem("session")).toBe("keep");
  });

  it("keeps the lock while the version prompt is pending", async () => {
    mocks.cacheClear.mockResolvedValue([]);
    let dismiss;
    mocks.confirm.mockReturnValue(
      new Promise((resolve) => {
        dismiss = resolve;
      }),
    );
    const pending = clearCache(t);
    await waitFor(() => expect(mocks.confirm).toHaveBeenCalled());
    expect(getCacheState().clearing).toBe(true);
    await clearCache(t);
    expect(mocks.cacheClear).toHaveBeenCalledTimes(1);
    dismiss(false);
    await pending;
    expect(getCacheState().clearing).toBe(false);
  });

  it("shows failures without resetting the page and allows a retry", async () => {
    const log = vi.spyOn(console, "error").mockImplementation(() => {});
    const revision = getCacheState().revision;
    mocks.cacheClear.mockRejectedValueOnce(new Error("server unavailable"));
    await clearCache(t);
    expect(getCacheState()).toEqual({ clearing: false, revision });
    expect(mocks.dispatch).not.toHaveBeenCalled();
    expect(mocks.error).toHaveBeenCalledWith(
      "mainHeader.Something went wrong!",
    );
    mocks.cacheClear.mockResolvedValueOnce([]);
    await clearCache(t);
    expect(getCacheState().revision).toBe(revision + 1);
    log.mockRestore();
  });
});
