import { useCallback, useEffect, useMemo, useState } from "react";

const STORAGE_PREFIX = "pphl:notification-read";
const UPDATE_EVENT = "pphl:notification-read-updated";

const demoEvents = [
  {
    event_key: "transport.trip.approval_requested",
    label: "Trip approval requested",
    default_priority: "high",
    placeholders: ["{id}", "{trip_id}", "{voucher_number}"],
    condition_fields: {},
    recipient_kinds: ["role", "user", "requester", "approver"],
    reminder_allowed: true,
  },
  {
    event_key: "transport.trip.approved",
    label: "Trip approved",
    default_priority: "normal",
    placeholders: ["{id}", "{trip_id}", "{voucher_number}"],
    condition_fields: {},
    recipient_kinds: ["role", "user", "requester", "approver"],
    reminder_allowed: false,
  },
  {
    event_key: "transport.trip.settlement_pending",
    label: "Trip settlement pending",
    default_priority: "high",
    placeholders: ["{id}", "{trip_id}"],
    condition_fields: {
      min_expense: { label: "Minimum expense", type: "number" },
    },
    recipient_kinds: ["role", "user", "requester", "approver"],
    reminder_allowed: true,
  },
  {
    event_key: "transport.vehicle.fitness_expiring",
    label: "Vehicle fitness expiring",
    default_priority: "high",
    placeholders: ["{id}", "{vehicle_no}"],
    condition_fields: {},
    recipient_kinds: ["role", "user", "requester", "approver"],
    reminder_allowed: false,
  },
  {
    event_key: "transport.vehicle.insurance_expiring",
    label: "Vehicle insurance expiring",
    default_priority: "high",
    placeholders: ["{id}", "{vehicle_no}"],
    condition_fields: {},
    recipient_kinds: ["role", "user", "requester", "approver"],
    reminder_allowed: false,
  },
  {
    event_key: "transport.maintenance.due",
    label: "Maintenance due",
    default_priority: "high",
    placeholders: ["{id}", "{vehicle_no}"],
    condition_fields: {},
    recipient_kinds: ["role", "user", "requester", "approver"],
    reminder_allowed: true,
  },
];

const demoRows = [
  {
    id: "demo-trip",
    event: "transport.trip.approval_requested",
    title: {
      en: "Trip approval requested",
      bn: "ট্রিপ অনুমোদনের অনুরোধ",
    },
    body: {
      en: "Review outstanding trip requests.",
      bn: "অপেক্ষমাণ ট্রিপ অনুমোদনের অনুরোধগুলো দেখুন।",
    },
    priority: "high",
  },
  {
    id: "demo-fitness",
    event: "transport.vehicle.fitness_expiring",
    title: {
      en: "Vehicle fitness expiring",
      bn: "যানবাহনের ফিটনেস মেয়াদ শেষ হচ্ছে",
    },
    body: {
      en: "Review vehicle documents.",
      bn: "যানবাহনের ডকুমেন্টগুলো পর্যালোচনা করুন।",
    },
    priority: "high",
  },
  {
    id: "demo-trip-approved",
    event: "transport.trip.approved",
    title: { en: "Trip approved", bn: "ট্রিপ অনুমোদিত" },
    body: {
      en: "Check the updated trip schedule.",
      bn: "আপডেট হওয়া ট্রিপ সময়সূচি দেখুন।",
    },
    priority: "normal",
  },
  {
    id: "demo-insurance",
    event: "transport.vehicle.insurance_expiring",
    title: { en: "Insurance renewal due", bn: "ইনস্যুরেন্স নবায়ন প্রয়োজন" },
    body: {
      en: "Check vehicle registration and insurance.",
      bn: "যানবাহনের রেজিস্ট্রেশন ও ইনস্যুরেন্স দেখুন।",
    },
    priority: "normal",
  },
];

const normalize = (value) =>
  String(value ?? "")
    .trim()
    .toLowerCase();

const getUserIdentity = (user) =>
  user?.userId ||
  user?.id ||
  user?.employeeId ||
  user?.employee?.employeeId ||
  user?.email ||
  user?.username ||
  "anonymous";

const readStoredIds = (storageKey) => {
  try {
    return JSON.parse(localStorage.getItem(storageKey) || "[]");
  } catch {
    return [];
  }
};

const useDemoNotifications = (user) => {
  const storageKey = `${STORAGE_PREFIX}:${normalize(getUserIdentity(user))}`;
  const [readIds, setReadIds] = useState(() => readStoredIds(storageKey));

  useEffect(() => {
    setReadIds(readStoredIds(storageKey));
  }, [storageKey]);

  useEffect(() => {
    const syncReadState = (event) => {
      if (event.type === "storage" && event.key !== storageKey) return;
      if (event.type === UPDATE_EVENT && event.detail !== storageKey) return;
      setReadIds(readStoredIds(storageKey));
    };
    window.addEventListener("storage", syncReadState);
    window.addEventListener(UPDATE_EVENT, syncReadState);
    return () => {
      window.removeEventListener("storage", syncReadState);
      window.removeEventListener(UPDATE_EVENT, syncReadState);
    };
  }, [storageKey]);

  const persistReadIds = useCallback(
    (nextIds) => {
      const uniqueIds = [...new Set(nextIds.map(String))];
      localStorage.setItem(storageKey, JSON.stringify(uniqueIds));
      setReadIds(uniqueIds);
      window.dispatchEvent(new CustomEvent(UPDATE_EVENT, { detail: storageKey }));
    },
    [storageKey],
  );

  const notifications = useMemo(
    () =>
      demoRows.map((row) => ({
        ...row,
        title: { ...row.title },
        body: { ...row.body },
        unread: !readIds.includes(row.id),
        createdAt: new Date().toISOString(),
        routeKey: null,
        recordId: null,
      })),
    [readIds],
  );

  const markAsRead = useCallback(
    async (id) => {
      const normalizedId = String(id);
      if (!readIds.includes(normalizedId)) {
        persistReadIds([...readIds, normalizedId]);
      }
    },
    [persistReadIds, readIds],
  );

  const markAllAsRead = useCallback(async () => {
    persistReadIds(notifications.map((notification) => notification.id));
  }, [persistReadIds, notifications]);

  return {
    enabled: false,
    notifications,
    unreadCount: notifications.filter((notification) => notification.unread)
      .length,
    loading: false,
    error: false,
    nextCursor: null,
    context: {
      enabled: false,
      sandbox: true,
      manage: false,
      companies: [],
      events: demoEvents,
    },
    revision: 0,
    refresh: () => {},
    markAsRead,
    markAllAsRead,
    open: async () => {},
  };
};

export default useDemoNotifications;
