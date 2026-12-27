import { afterEach, describe, expect, it, vi } from "vitest";
import AuthService from "./AuthService";

describe("AuthService activity tracking", () => {
  afterEach(() => {
    localStorage.clear();
    vi.restoreAllMocks();
  });

  it("registers activity listeners once and removes them during cleanup", () => {
    const addListener = vi.spyOn(window, "addEventListener");
    const removeListener = vi.spyOn(window, "removeEventListener");
    const service = new AuthService();

    const firstCleanup = service.setupActivityListeners();
    const secondCleanup = service.setupActivityListeners();

    expect(secondCleanup).toBe(firstCleanup);
    expect(addListener).toHaveBeenCalledTimes(service.activityEvents.length);

    firstCleanup();

    expect(removeListener).toHaveBeenCalledTimes(service.activityEvents.length);
  });
});
