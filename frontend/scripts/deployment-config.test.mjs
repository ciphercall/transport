import { expect, it } from "vitest";
import { validateDeploymentEnv } from "./deployment-config.mjs";
const configured = {
  VITE_GOOGLE_MAPS_API_KEY: "test-browser-key",
};

it("accepts the same-origin proxy and a directly hosted HTTPS backend", () => {
  expect(validateDeploymentEnv(configured)).toEqual([]);
  expect(
    validateDeploymentEnv({
      ...configured,
      VITE_API_BASE_URL: "https://backend.example.com",
    }),
  ).toEqual([]);
});

it("rejects HTTP browser calls, duplicated API paths and missing API keys", () => {
  expect(
    validateDeploymentEnv({
      ...configured,
      VITE_API_BASE_URL: "http://example.com",
    }).join(" "),
  ).toContain("HTTPS");
  expect(
    validateDeploymentEnv({
      ...configured,
      VITE_API_BASE_URL: "https://backend.example.com/api/v2",
    }).join(" "),
  ).toContain("without /api/v2");
  expect(validateDeploymentEnv({}).length).toBe(1);
});
