# Transport PCNS frontend

The bell, inbox page and rule editor are driven by `/api/v2/pcns/*` on the Transport backend, which
now serves PCNS **embedded** from its own database (`pcns_notifications` / `pcns_events`) — no
separate Hub service, subdomain or token proxy. Transport is Laravel 10 so realtime is polling-only:
`context.socket` is always `false`.

## Files

| Path | Purpose |
|---|---|
| `src/services/NotificationService.js` | API client (`/api/v2/pcns`), `inboxItem()` normalizer (`title`/`body` as `{en,bn}`, validated `route_key`/`record_id`) |
| `src/hooks/useFrontendNotifications.js` | `NotificationProvider` (live Remote provider or Demo provider) + `useFrontendNotifications()` context |
| `src/hooks/useDemoNotifications.js` | Static demo inbox (local read state) used when `VITE_PCNS_ENABLED !== "true"` |
| `src/pcns/socket.js` | Dependency-free Pusher-protocol Reverb client (`ws://localhost` local, `wss://` prod) with backoff/watchdog |
| `src/pcns/Item.jsx` | Notification row (icon, localized title/body, priority, time, unread dot, mark-as-read) and `open()` click flow |
| `src/pcns/RulesPage.jsx` | `/notifications/rules` rule editor driven by `context.events` (conditions, recipients, templates, preview) |
| `src/components/NotificationIcon.jsx` | Event → icon/tone map |
| `src/components/partials/header/Tools/Notification.jsx` | Header bell popover (latest 5, unread badge, mark all read, view all, rules link for managers) |
| `src/pages/utility/notifications.jsx` | Full inbox (All/Unread, priority filter, mark read/read-all, cursor pagination) |
| `src/constant/notificationPermissions.js` | 10 notification permission keys displayed by the role/permission admin UI |
| `src/test/pcns.test.jsx` | Provider, demo mode, permission grouping, polling, bell tests |

## Behavior

- Live mode (`VITE_PCNS_ENABLED=true`): provider loads `/context` (for `manage`, `companies`, `events`,
  `socket`), inbox + unread count; refreshes on tab visibility and `online`.
  - `context.socket === true` (only on apps with embedded Reverb): `connectNotifications()` is called
    with `/socket-token` credentials; polling runs every 5 s until the WebSocket connects, then 45 s.
  - `context.socket !== true` (Transport always): the socket is never opened; the provider polls every
    15 s in the foreground and 60 s while the tab is hidden.
- Deep links: clicking an item marks it read and calls `GET inbox/resolve?route_key&record_id`; the
  backend re-checks record access (`Access::canView`) and returns the path from the local route
  registry (`Events::routes()`). The frontend only navigates to a returned path starting with `/` (never `//`); 403 shows a
  toast and refreshes the inbox.
- Demo mode (flag not true): static sample rows with local read state and a "Demo" badge; no inbox
  API calls.
- Rule editor requires `notification.manage`; non-managers get a 403 message. Templates only accept
  the event's allowlisted placeholders (`{id}`, `{trip_id}`, `{voucher_number}`, `{vehicle_no}`).

## Tests and build

```bash
# NODE_ENV must be test in this environment (the shell may export production)
NODE_ENV=test npx vitest run src/test/pcns.test.jsx
npm run build
```
