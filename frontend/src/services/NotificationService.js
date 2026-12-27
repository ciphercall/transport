import ServiceBase from "./ServiceBase";

const basePath = "/api/v2/pcns";

export function validRecordId(value) {
  const id = String(value ?? "");
  return /^[A-Za-z0-9_-]{1,64}$/.test(id) ? id : null;
}

export function validNotificationId(value) {
  const id = String(value ?? "");
  return /^[A-Za-z0-9_-]{1,64}$/.test(id) ? id : null;
}

export function normalizeInboxItem(row = {}) {
  const localized = (value) => {
    if (value && typeof value === "object") {
      return { en: String(value.en ?? ""), bn: String(value.bn ?? value.en ?? "") };
    }
    const text = String(value ?? "");
    return { en: text, bn: text };
  };
  const recordId = validRecordId(row.record_id);
  return {
    id: String(row.id ?? ""),
    event: row.event_key ?? row.event ?? null,
    title: localized(row.title),
    body: localized(row.body ?? row.message),
    priority: row.priority ?? "normal",
    unread: row.unread ?? !row.read_at,
    createdAt: row.created_at ?? null,
    readAt: row.read_at ?? null,
    routeKey: typeof row.route_key === "string" ? row.route_key : null,
    recordId,
  };
}

export default class NotificationService extends ServiceBase {
  async request(path, method = "get", params = {}) {
    const response = await this.axios({
      url: `${basePath}/${path}`,
      method,
      [method === "get" ? "params" : "data"]: params,
      timeout: 12000,
    });
    return response.data;
  }

  getContext() {
    return this.request("context");
  }

  getInbox({ company, priority, unread, cursor, limit = 20 } = {}) {
    const params = {
      limit: Number.isInteger(Number(limit))
        ? Math.max(1, Math.min(Number(limit), 100))
        : 20,
    };
    if (company) params.company = company;
    if (priority) params.priority = priority;
    if (unread) params.unread = 1;
    if (cursor) params.cursor = cursor;
    return this.request("inbox", "get", params);
  }

  getUnreadCount() {
    return this.request("inbox/unread-count");
  }

  markAsRead(id) {
    const clean = validNotificationId(id);
    if (!clean) throw new TypeError("Invalid notification ID");
    return this.request(`inbox/${clean}/read`, "patch");
  }

  markAllAsRead({ company, priority, unread } = {}) {
    const params = {};
    if (company) params.company = company;
    if (priority) params.priority = priority;
    if (unread) params.unread = 1;
    return this.request("inbox/read-all", "post", params);
  }

  resolveLink(route_key, record_id) {
    const clean = validRecordId(record_id);
    if (!clean || !route_key) throw new TypeError("Invalid notification link");
    return this.request("inbox/resolve", "get", {
      route_key,
      record_id: clean,
    });
  }

  getSocketToken() {
    return this.request("socket-token");
  }

  authorizeSocket(socket_id, token) {
    return this.request("socket-authorize", "post", { socket_id, token });
  }

  getRules() {
    return this.request("rules");
  }

  saveRule(payload, id = null) {
    return this.request(id ? `rules/${id}` : "rules", id ? "patch" : "post", payload);
  }

  previewRule(id, record_id) {
    return this.request(`rules/${id}/preview`, "post", { record_id });
  }
}

export const pcns = new NotificationService();
export const live = import.meta.env.VITE_PCNS_ENABLED === "true";
export const inboxItem = normalizeInboxItem;
