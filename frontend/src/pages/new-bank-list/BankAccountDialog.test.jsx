import {
  cleanup,
  fireEvent,
  render,
  screen,
  waitFor,
} from "@testing-library/react";
import { afterEach, expect, it, vi } from "vitest";
import BankAccountDialog from "./BankAccountDialog";
import { labels } from "./labels";
const { update, create } = vi.hoisted(() => ({
  update: vi.fn().mockResolvedValue({}),
  create: vi.fn().mockResolvedValue({}),
}));
vi.mock("@/services/BankListService", () => ({
  default: class {
    update = update;
    create = create;
    getOne = async () => ({
      id: 7,
      bankName: "Example",
      company: { id: 3 },
      accountHolder: "Holder",
      accountNo: "00123",
      contactNo: "012345",
      isCash: "No",
      isMobileBanking: "Yes",
      status: "active",
    });
  },
}));
vi.mock("@/services/CompanyService", () => ({
  default: class {
    getAll = async () => [{ id: 3, nameEn: "Company" }];
  },
}));
vi.mock("react-toastify", () => ({ toast: { success: vi.fn() } }));
afterEach(cleanup);
it("edits with PATCH semantics and preserves account numbers, boolean flags and status", async () => {
  const onSuccess = vi.fn(),
    onClose = vi.fn();
  render(
    <BankAccountDialog
      selection={{ mode: "edit", id: 7 }}
      onSuccess={onSuccess}
      onClose={onClose}
      t={(key) => key}
      l={labels.en}
      language="en"
    />,
  );
  await screen.findByDisplayValue("00123");
  fireEvent.change(screen.getByDisplayValue("Example"), {
    target: { value: "Changed Bank" },
  });
  fireEvent.click(screen.getByRole("button", { name: "Save account" }));
  await waitFor(() => expect(update).toHaveBeenCalled());
  const [id, payload] = update.mock.calls[0];
  expect(id).toBe(7);
  expect(Object.fromEntries(payload)).toMatchObject({
    _method: "PATCH",
    accountNo: "00123",
    companyId: "3",
    bankName: "Changed Bank",
    isCash: "No",
    isMobileBanking: "Yes",
    status: "active",
  });
  expect(onSuccess).toHaveBeenCalledOnce();
  expect(onClose).toHaveBeenCalledOnce();
});
