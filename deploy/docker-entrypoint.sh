#!/bin/sh
set -eu
log() { printf 'transport-entrypoint: %s\n' "$*" >&2; }

normalize_app_key() {
  php -r '
$key = getenv("APP_KEY");
if ($key === false || $key === "") { fwrite(STDERR, "APP_KEY is empty\n"); exit(1); }
if (strncmp($key, "base64:", 7) === 0) {
    $raw = base64_decode(substr($key, 7), true);
    if ($raw !== false && strlen($raw) === 32) { echo $key; exit(0); }
} elseif (strlen($key) === 32) { echo $key; exit(0); }
echo "base64:" . base64_encode(hash("sha256", $key, true));
'
}

db_ready() {
  php -r '
$driver = getenv("DB_CONNECTION") ?: "pgsql";
$host   = getenv("DB_HOST") ?: "fleet-postgres";
$port   = getenv("DB_PORT") ?: ($driver === "mysql" ? "3306" : "5432");
$name   = getenv("DB_DATABASE") ?: "";
$scheme = $driver === "mysql" ? "mysql" : "pgsql";
try {
    new PDO("{$scheme}:host={$host};port={$port};dbname={$name}", (string) getenv("DB_USERNAME"), (string) getenv("DB_PASSWORD"), [PDO::ATTR_TIMEOUT => 3]);
    exit(0);
} catch (Throwable $e) { exit(1); }
' 2>/dev/null
}

case "${1:-}" in
  php-fpm*) role=fpm ;;
  php) role=cli ;;
  *) role=exec ;;
esac

if [ "$role" != "exec" ]; then
  if [ -z "${APP_KEY:-}" ]; then log "APP_KEY is required"; exit 1; fi
  normalized_key="$(normalize_app_key)"
  if [ -z "$normalized_key" ]; then log "APP_KEY could not be normalised - refusing to start"; exit 1; fi
  if [ "$normalized_key" != "$APP_KEY" ]; then log "APP_KEY derived to a valid Laravel key"; fi
  APP_KEY="$normalized_key"; export APP_KEY
  if [ -z "${JWT_SECRET:-}" ]; then log "JWT_SECRET is empty - /api/v2/a/login will fail until it is set"; fi
  n=0
  while [ "$n" -lt 60 ]; do
    if db_ready; then break; fi
    n=$((n + 1)); sleep 2
  done
  if ! db_ready; then log "database not ready yet - starting anyway"; fi
fi

exec "$@"
