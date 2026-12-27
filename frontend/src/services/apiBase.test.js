import { expect, it } from "vitest";
import { resolveApiBase } from "./apiBase";

it("uses the live Laravel origin during development and production requests", () => {
  expect(resolveApiBase(undefined, false)).toBe("");
  expect(resolveApiBase(undefined, true)).toBe("https://transport.ciphercall.dev");
  expect(resolveApiBase("", true)).toBe("https://transport.ciphercall.dev");
});

it("avoids duplicating /api/v2 when a full backend API URL is pasted", () => {
  expect(resolveApiBase(" https://transport.ciphercall.dev/api/v2/ ")).toBe(
    "https://transport.ciphercall.dev",
  );
  expect(resolveApiBase("https://backend.example.com/")).toBe(
    "https://backend.example.com",
  );
});
