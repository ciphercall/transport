const DEVELOPMENT_BACKEND = "";

export function resolveApiBase(value, production = false) {
  const configured = typeof value === "string" ? value.trim() : "";
  if (!configured) return DEVELOPMENT_BACKEND;
  // Services already append /api/v2. Accept an accidentally pasted API URL
  // without duplicating the path on every request.
  return configured.replace(/\/+$/, "").replace(/\/api(?:\/v2)?$/, "");
}
