import { dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { loadEnv } from "vite";
import { validateDeploymentEnv } from "./deployment-config.mjs";

const projectRoot = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const env = loadEnv("production", projectRoot, "VITE_");
const errors = validateDeploymentEnv(env);
if (errors.length) {
  console.error("Deployment configuration needs attention:");
  for (const error of errors) console.error(`- ${error}`);
  process.exitCode = 1;
} else {
  console.log(
    "Deployment environment check passed (credentials are not printed).",
  );
  console.log(
    env.VITE_API_BASE_URL?.trim()
      ? "Using the configured HTTPS backend."
      : "Using same-origin APIs. Install the hosting proxy before going live.",
  );
  console.log(
    "Google billing, API enablement, website restrictions and authenticated live GPS requests still need verification on the live domain.",
  );
}
