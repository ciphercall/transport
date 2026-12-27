export function validateDeploymentEnv(env) {
  const errors = [];
  const api = (env.VITE_API_BASE_URL || "").trim().replace(/\/+$/, "");
  if (api && !/^https:\/\//i.test(api))
    errors.push(
      "VITE_API_BASE_URL must be empty for the hosting proxy, or an HTTPS backend origin.",
    );
  if (api) {
    try {
      const url = new URL(api);
      if (
        url.pathname !== "/" ||
        url.search ||
        url.hash ||
        url.username ||
        url.password
      )
        errors.push(
          "VITE_API_BASE_URL must contain only the backend origin, without /api/v2, query parameters or credentials.",
        );
    } catch {
      errors.push("VITE_API_BASE_URL is not a valid URL.");
    }
  }
  const key = (env.VITE_GOOGLE_MAPS_API_KEY || "").trim();
  if (!key || /^(your_|replace|example)/i.test(key))
    errors.push(
      "Set VITE_GOOGLE_MAPS_API_KEY in .env.production.local or the build environment.",
    );
  const files = (env.VITE_BACKEND_URL || "").trim();
  if (files && !/^https:\/\//i.test(files))
    errors.push(
      "VITE_BACKEND_URL must be empty for proxied storage files, or an HTTPS origin.",
    );
  return errors;
}
