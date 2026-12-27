import {
  cleanup,
  fireEvent,
  render,
  screen,
  waitFor,
} from "@testing-library/react";
import { afterEach, beforeEach, expect, it, vi } from "vitest";
import NewBankListIndex, { filterAccounts } from "./NewBankListIndex";
import { balanceValue, isYes } from "./labels";
const { getAll, updateStatus } = vi.hoisted(() => ({
  getAll: vi.fn(),
  updateStatus: vi.fn().mockResolvedValue({}),
}));
vi.mock("react-redux", () => ({
  useSelector: (fn) => fn({ auth: { user: { permissions: [] } } }),
}));
vi.mock("@/services/AuthorizationService", () => ({
  default: class {
    canRender = () => true;
  },
}));
vi.mock("@/services/BankListService", () => ({
  default: class {
    getAll = getAll;
    updateStatus = updateStatus;
  },
}));
vi.mock("react-i18next", () => ({
  useTranslation: () => ({
    t: (key, opts) => opts?.defaultValue || key,
    i18n: { resolvedLanguage: "en" },
  }),
}));
vi.mock("@/components/ui/authorization/Renderer", () => ({
  default: ({ children }) => children,
}));
vi.mock("@/components/encaps/banklists/DeleteBankListDialog", () => ({
  default: () => null,
}));
vi.mock("@/components/encaps/banklists/UpdateBankListStatus", () => ({
  default: ({ label }) => <span>{label}</span>,
}));
const rows = [
  {
    id: 1,
    bankName: "Alpha Bank",
    accountNo: "001234",
    accountHolder: "Amina",
    bankBranch: "Dhaka",
    company: { id: 1, nameEn: "Company One" },
    bankaAccountType: "Current Account",
    status: "active",
    partyCurrentBalance: "1,234.50",
  },
  {
    id: 2,
    bankName: "Beta Bank",
    accountNo: "005678",
    company: { id: 2, nameEn: "Company Two" },
    bankaAccountType: "Savings Account",
    status: "inactive",
    partyCurrentBalance: "0",
  },
];
afterEach(() => {
  cleanup();
  vi.unstubAllGlobals();
});
beforeEach(() => {
  vi.stubGlobal(
    "ResizeObserver",
    class {
      observe() {}
      unobserve() {}
      disconnect() {}
    },
  );
  updateStatus.mockReset();
  updateStatus.mockResolvedValue({});
  getAll.mockReset();
  getAll.mockResolvedValue(rows);
});
it("combines bank search with company, type and status filters", () => {
  expect(
    filterAccounts(rows, "0012", {
      company: "1",
      type: "Current Account",
      status: "active",
    }),
  ).toEqual([rows[0]]);
  expect(filterAccounts(rows, " dhaka ", {})).toEqual([rows[0]]);
  expect(filterAccounts(rows, "Amina", { status: "inactive" })).toEqual([]);
  expect(balanceValue("1,234.50")).toBe(1234.5);
  expect(balanceValue(null)).toBeNull();
  expect(balanceValue("invalid")).toBeNull();
  expect(isYes("No")).toBe(false);
});
it("loads real service data, applies filters immediately and clears them together", async () => {
  render(<NewBankListIndex />);
  expect(await screen.findByText("Alpha Bank")).toBeVisible();
  fireEvent.change(screen.getByRole("searchbox"), {
    target: { value: "001234" },
  });
  expect(screen.queryByText("Beta Bank")).not.toBeInTheDocument();
  fireEvent.change(screen.getByLabelText("fields.status"), {
    target: { value: "inactive" },
  });
  expect(screen.getByText("No accounts found")).toBeVisible();
  fireEvent.click(screen.getByRole("button", { name: "Clear filters" }));
  expect(screen.getByText("Beta Bank")).toBeVisible();
  expect(screen.getByText("Alpha Bank")).toBeVisible();
  expect(getAll).toHaveBeenCalledTimes(1);
});
it("offers a working retry after a failed request", async () => {
  getAll.mockRejectedValueOnce(new Error("offline"));
  render(<NewBankListIndex />);
  expect(await screen.findByRole("alert")).toHaveTextContent(
    "Could not load bank accounts",
  );
  fireEvent.click(screen.getByRole("button", { name: "Try again" }));
  await waitFor(() => expect(screen.getByText("Alpha Bank")).toBeVisible());
});

it("confirms status changes and updates filtered rows and summaries without reloading", async () => {
  render(<NewBankListIndex />);
  await screen.findByText("Alpha Bank");
  fireEvent.change(screen.getByLabelText("fields.status"), {
    target: { value: "active" },
  });
  fireEvent.click(
    screen.getByRole("button", { name: "Change status: Alpha Bank (001234)" }),
  );
  fireEvent.click(await screen.findByRole("menuitem", { name: "Inactive" }));
  const dialog = await screen.findByRole("dialog");
  expect(dialog).toHaveTextContent("Alpha Bank");
  expect(dialog).toHaveTextContent("001234");
  expect(updateStatus).not.toHaveBeenCalled();
  fireEvent.click(screen.getByRole("button", { name: "Confirm change" }));
  await waitFor(() =>
    expect(screen.queryByRole("dialog")).not.toBeInTheDocument(),
  );
  expect(updateStatus).toHaveBeenCalledWith(1, "inactive");
  expect(getAll).toHaveBeenCalledTimes(1);
  expect(screen.getByText("No accounts found")).toBeVisible();
  fireEvent.click(screen.getByRole("button", { name: "Clear filters" }));
  expect(screen.getByText("Alpha Bank")).toBeVisible();
  expect(
    screen.getByRole("button", { name: "Change status: Alpha Bank (001234)" }),
  ).toHaveTextContent("Inactive");
});

it("keeps the old status on failure, blocks duplicate saves and allows retry", async () => {
  let rejectSave;
  updateStatus.mockImplementationOnce(
    () =>
      new Promise((_, reject) => {
        rejectSave = reject;
      }),
  );
  render(<NewBankListIndex />);
  await screen.findByText("Alpha Bank");
  fireEvent.click(
    screen.getByRole("button", { name: "Change status: Alpha Bank (001234)" }),
  );
  fireEvent.click(await screen.findByRole("menuitem", { name: "Inactive" }));
  fireEvent.click(screen.getByRole("button", { name: "Confirm change" }));
  expect(screen.getByRole("button", { name: "Saving…" })).toBeDisabled();
  expect(screen.getByRole("button", { name: "Cancel" })).toBeDisabled();
  rejectSave(new Error("offline"));
  expect(await screen.findByRole("alert")).toHaveTextContent(
    "previous status is unchanged",
  );
  expect(
    screen.getByRole("button", {
      name: "Change status: Alpha Bank (001234)",
      hidden: true,
    }),
  ).toHaveTextContent("Active");
  fireEvent.click(screen.getByRole("button", { name: "Try again" }));
  await waitFor(() =>
    expect(screen.queryByRole("dialog")).not.toBeInTheDocument(),
  );
  expect(updateStatus).toHaveBeenCalledTimes(2);
  expect(getAll).toHaveBeenCalledTimes(1);
});
