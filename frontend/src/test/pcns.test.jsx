import PermissionService from "@/services/PermissionService";
import { notificationPermissions } from "@/constant/notificationPermissions";
import Notification from "@/components/partials/header/Tools/Notification";
import React from "react";
import { it, vi, expect, afterEach } from "vitest";
import {
  render,
  screen,
  fireEvent,
  cleanup,
  act,
} from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";
import { NotificationProvider } from "@/hooks/useFrontendNotifications";
import { pcns, inboxItem } from "@/services/NotificationService";
import Page from "@/pages/utility/notifications";
import RulesPage from "@/pcns/RulesPage";
import { connectNotifications } from "@/pcns/socket";

const mode = vi.hoisted(() => ({ live: false }));
vi.mock("@/services/NotificationService", async (original) => ({
  ...(await original()),
  get live() {
    return mode.live;
  },
}));
vi.mock("react-redux", () => ({
  useSelector: (selector) => selector({ auth: { user } }),
}));
const user = { id: 1, permissions: ["notification.manage"] };
vi.mock("@/pcns/socket", () => ({
  connectNotifications: vi.fn(),
}));
function mount(child = <Page />) {
  return render(
    <MemoryRouter>
      <NotificationProvider>{child}</NotificationProvider>
    </MemoryRouter>,
  );
}
afterEach(() => {
  cleanup();
  vi.useRealTimers();
  vi.restoreAllMocks();
  connectNotifications.mockClear();
  localStorage.clear();
  mode.live = false;
});

it("normalizes inbox rows and validates record ids", () => {
  const item = inboxItem({
    id: 9,
    route_key: "transport.trip_settlement.view",
    record_id: 4,
    title: { en: "Settlement pending", bn: "সেটেলমেন্ট অপেক্ষমাণ" },
    body: { en: "Review #4", bn: "পর্যালোচনা #4" },
    priority: "high",
  });
  expect(item.id).toBe("9");
  expect(item.recordId).toBe("4");
  expect(item.routeKey).toBe("transport.trip_settlement.view");
  expect(item.title.en).toBe("Settlement pending");
  expect(item.unread).toBe(true);
  expect(inboxItem({ id: 1, route_key: "x", record_id: "../4" }).recordId).toBeNull();
  expect(inboxItem({ id: 1, title: "Plain" }).title).toEqual({ en: "Plain", bn: "Plain" });
});

it("filters the demo and persists reads", () => {
  mount();
  fireEvent.change(screen.getByLabelText("Priority"), {
    target: { value: "high" },
  });
  expect(screen.queryByText("Trip approved")).toBeNull();
  fireEvent.click(screen.getByText("Mark entire inbox as read"));
  cleanup();
  mount();
  expect(screen.getByText(/0 unread/)).toBeInTheDocument();
});

it("keeps rule editing out of the inbox", () => {
  mount();
  expect(screen.queryByText(/Notification rules/)).toBeNull();
});

it("renders the rules page only for notification managers", () => {
  mount(<RulesPage />);
  expect(screen.getByText(/Permission required/)).toBeInTheDocument();
});

it("groups notification IDs separately from existing role actions", () => {
  const map = new PermissionService().groupByKey([
    { permissionName: "trip.approved", permissionId: 1 },
    ...notificationPermissions.map(({ name }, i) => ({
      permissionName: name,
      permissionId: i + 2,
    })),
  ]);
  expect(map.trip).toEqual([{ label: "approved", value: 1 }]);
  expect(map.Notifications.map((a) => a.value)).toEqual([
    2, 3, 4, 5, 6, 7, 8, 9, 10, 11,
  ]);
  expect(map.Notifications[1].label).toBe("Trip approved");
});

it("loads and polls the API, and skips the socket when disabled", async () => {
  mode.live = true;
  vi.useFakeTimers();
  vi.spyOn(pcns, "getContext").mockResolvedValue({
    enabled: true,
    manage: true,
    socket: false,
    events: [],
    companies: [],
  });
  const get = vi.spyOn(pcns, "getInbox").mockResolvedValue({
    data: [
      {
        id: 5,
        title: { en: "Remote trip", bn: "রিমোট ট্রিপ" },
        body: { en: "Body", bn: "বডি" },
        route_key: "transport.trip_settlement.view",
        record_id: 7,
        priority: "high",
      },
    ],
  });
  const count = vi
    .spyOn(pcns, "getUnreadCount")
    .mockResolvedValue({ data: { unread: 1 } });
  await act(async () => mount());
  expect(screen.getByText("Remote trip")).toBeInTheDocument();
  expect(count).toHaveBeenCalled();
  expect(connectNotifications).not.toHaveBeenCalled();
  expect(get).toHaveBeenCalledTimes(1);
  await act(async () => {
    await vi.advanceTimersByTimeAsync(14999);
  });
  expect(get).toHaveBeenCalledTimes(1);
  await act(async () => {
    await vi.advanceTimersByTimeAsync(1);
  });
  expect(get).toHaveBeenCalledTimes(2);
  cleanup();
  await act(async () => {
    await vi.advanceTimersByTimeAsync(60000);
  });
  expect(get).toHaveBeenCalledTimes(2);
});

it("connects the socket only when the context enables it", async () => {
  mode.live = true;
  vi.useFakeTimers();
  let resolveContext;
  vi.spyOn(pcns, "getContext").mockReturnValue(
    new Promise((resolve) => {
      resolveContext = resolve;
    }),
  );
  vi.spyOn(pcns, "getInbox").mockResolvedValue({ data: [] });
  vi.spyOn(pcns, "getUnreadCount").mockResolvedValue({ data: { unread: 0 } });
  await act(async () => mount());
  expect(connectNotifications).not.toHaveBeenCalled();
  await act(async () => {
    resolveContext({
      enabled: true,
      manage: false,
      socket: true,
      events: [],
      companies: [],
    });
  });
  expect(connectNotifications).toHaveBeenCalledTimes(1);
  cleanup();
});

it("renders the bell through the provider", () => {
  mount(<Notification />);
  expect(screen.getByLabelText(/Notifications/)).toBeInTheDocument();
});
