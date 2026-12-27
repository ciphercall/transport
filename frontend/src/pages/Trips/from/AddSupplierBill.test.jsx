import React from "react";
import { cleanup, render, screen } from "@testing-library/react";
import { afterEach, expect, it, vi } from "vitest";
import AddSupplierBill from "./AddSupplierBill";

afterEach(cleanup);

vi.mock("react-i18next", () => ({ useTranslation: () => ({ t: (key) => key }) }));
vi.mock("@/context/GlobalDataContext.jsx", () => ({
  useGlobalData: () => ({
    expensesAllData: [], suppliersData: [{ value: 2, label: "Supplier from filtered list" }], fetchData: vi.fn(),
  }),
}));
vi.mock("@/services/TripServices.js", () => ({ default: class {} }));
vi.mock("@/components/ui/FromField.jsx", () => ({
  LabelField: ({ children }) => <label>{children}</label>,
  InputField: () => <input />,
  DatePickerField: () => <input type="date" />,
  SelectField: ({ name, options = [] }) => <select aria-label={name}>
    {options.map((option) => <option key={option.value} value={option.value}>{option.label}</option>)}
  </select>,
}));

it.each([{}, { suppliers: [] }, { suppliers: [{ id: 1, supplier: null }] }])(
  "renders safely when supplier information is missing: %j",
  (data) => {
    render(<AddSupplierBill data={data} />);
    expect(screen.getByRole("combobox", { name: "supplierId" })).toBeInTheDocument();
    expect(screen.getByRole("option", { name: "Supplier from filtered list" })).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "tripInformationPage.submit" })).toBeDisabled();
  },
);

it("shows existing supplier information", () => {
  render(<AddSupplierBill data={{ suppliers: [{ id: 1, supplier: { id: 2, tradeName: "Supplier A", phone: "123" } }] }} />);
  expect(screen.getByText("Supplier A - 123")).toBeInTheDocument();
  expect(screen.queryByRole("combobox", { name: "supplierId" })).not.toBeInTheDocument();
});
