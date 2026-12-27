import { cleanup, renderHook } from "@testing-library/react";
import { afterEach, expect, it, vi } from "vitest";
import useGpsTranslation from "./useGpsTranslation";

const language = vi.hoisted(() => ({ resolvedLanguage: "en" }));
vi.mock("react-i18next", () => ({
  useTranslation: () => ({
    // Some react-i18next configurations return a new translator each render.
    t: (key) => `${language.resolvedLanguage}:${key}`,
    i18n: language,
  }),
}));
afterEach(() => {
  cleanup();
  language.resolvedLanguage = "en";
});

it("keeps effect dependencies stable across renders and updates on language changes", () => {
  const { result, rerender } = renderHook(() => useGpsTranslation());
  const initial = result.current;
  rerender();
  expect(result.current).toBe(initial);
  expect(result.current("Start")).toBe("en:gpsDashboard.start");
  language.resolvedLanguage = "bn";
  rerender();
  expect(result.current).not.toBe(initial);
  expect(result.current("Start")).toBe("bn:gpsDashboard.start");
});
