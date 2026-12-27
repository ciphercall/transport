import React from "react";
import { afterEach, expect, it, vi } from "vitest";
import { cleanup, render, screen } from "@testing-library/react";
import { renderToStaticMarkup } from "react-dom/server";
import { readFileSync, writeFileSync, readdirSync } from "node:fs";
import { View, Printing, normalizeSettlementReport } from "./ViewOrPrinting";

vi.mock("react-i18next", () => ({
  useTranslation: () => ({
    t: (key, options) =>
      options?.defaultValue ||
      {
        "companyHeader.company_name": "PEOPLES POULTRY & HATCHERY LTD",
        "companyHeader.office_address":
          "3 Shahid Tajuddin Ahmed Sharani, 3rd Floor, Maghbazar, Dhaka-1217",
        "companyHeader.office_phone": "01705-478819",
        "companyHeader.feed_mill_address":
          "Soling Bazar, Garobazar, Ghatail, Tangail",
        "companyHeader.feed_mill_mobile": "01705-463366",
      }[key] ||
      key.split(".").pop(),
    i18n: { resolvedLanguage: "en" },
  }),
}));
afterEach(cleanup);
function writePreview(record) {
  if (process.env.SETTLEMENT_PREVIEW) {
    const css = readFileSync(
      "src/pages/suspense-expense-settlement/settlementReport.css",
      "utf8",
    );
    const appCss = readdirSync("dist/assets")
      .filter((name) => /^index-.*\.css$/.test(name))
      .map((name) => readFileSync(`dist/assets/${name}`, "utf8"))
      .join("\n");
    writeFileSync(
      "/tmp/settlement-print.html",
      `<html><meta charset="utf-8"><style>${appCss}\n${css}</style>${renderToStaticMarkup(<Printing data={record} />)}</html>`,
    );
  }
}

const data = {
  id: 717,
  tripCode: "TP-0717",
  tripTitle: "People's feed mill to Asra",
  tripType: "company",
  challanNumber: "00",
  orderNo: "00",
  gatePassNo: "01",
  startDateTime: "2026-06-06T05:00:00Z",
  unloadDateTime: "2026-06-20T03:05:00Z",
  loadPoints: [{ area_name_en: "People's feed mill" }],
  unloadPoints: [{ area_name_en: "Asra" }],
  vehicle: {
    vehicle: {
      tVehicleNo: "Gazipur Dha-41-0003",
      numberPlate: "Gazipur Dha-41-0003 /( Feed Tank-1)",
    },
    driver: { employeeName: "Md. Ashadul Haque (emp-476)" },
    helper: { employeeName: "Md. Hasidul Islam (emp-1653)" },
    odometerStart: "117740",
    odometerEnd: "118707",
    tank_capacity: "400",
    opening_fuel_qty: "400",
    opening_fuel_is_full: true,
  },
  cargo: { goods: "PPHL FEED", qty: "1", unit: { name: "Piece" } },
  customer: {
    customerName: "PPHL Farm Feed Delivery",
    referencePhone: "01738118979",
  },
  fuelCalculation: {
    trip_km: "967",
    closing_fill_qty: "304.60",
    closing_remaining_qty: "95.40",
    trip_fuel_consumed_qty: "304.60",
    trip_fuel_avg_rate: "115",
    trip_fuel_total_cost: "35029",
    avg_mileage: "3.1747",
    fuel_calc_method: "full_to_full",
  },
  settlement: {
    id: 497,
    status: "pending",
    settlement_date: "2026-07-09",
    advance_amount: "100",
    expense_total: "100",
    fuel_total: "0",
    used_total: "100",
    return_amount: "0",
    payable_amount: "0",
    cash_return_received: "0",
    cash_paid_to_driver: "0",
    driver_due_carried: "0",
    driver_payable_carried: "0",
    cr_by: "Transport Accounts HeadOffice",
    created_at: "2026-07-09 18:26",
    suspense: [
      {
        id: 686,
        voucher_number: "TSI26060686",
        issue_date: "2026-06-20",
        advance_amount: "100",
        purpose: "trip advance",
        payment_method: "cash",
        status: "approved",
        remaining_amount: null,
      },
    ],
    expense: [
      {
        id: 2153,
        date: "2026-06-20",
        expense_head_name: "Tare Repair Cost",
        voucher_number: "TV26062153",
        amount: "100",
        payment_method: "driver suspense",
        status: "authorized",
      },
    ],
    fuel_details: [],
  },
};

it("renders the nested response with trip, settlement and independent fuel calculation totals", () => {
  render(<View data={data} />);
  expect(screen.getByText(/TP-0717/)).toBeInTheDocument();
  expect(
    screen.queryByText("Settlement Expense Details"),
  ).not.toBeInTheDocument();
  expect(
    screen.queryByText("Fuel Details", { selector: "h3" }),
  ).not.toBeInTheDocument();
  expect(screen.getByText("TSI26060686")).toBeInTheDocument();
  expect(
    document
      .querySelector(".settlement-extra-financial")
      .querySelectorAll("section"),
  ).toHaveLength(1);
  expect(screen.queryByText("Calculated Fuel Cost")).not.toBeInTheDocument();
  expect(screen.getByText("Md. Hasidul Islam (emp-1653)")).toBeInTheDocument();
  expect(
    screen.getByText("Fuel", { selector: "dt" }).closest("div"),
  ).toHaveTextContent("৳ 0.00");
});

it("supports legacy flat responses and missing optional arrays without invalid numbers", () => {
  render(
    <Printing
      data={{
        id: 1,
        trip: { trip_code: "OLD-1", tripTitle: "Legacy trip" },
        employee: { employeeName: "Legacy driver" },
        vehicle: { tVehicleNo: "Truck 1" },
        advance_amount: "0",
      }}
    />,
  );
  expect(screen.getByText(/OLD-1/)).toBeInTheDocument();
  expect(screen.getByText("Legacy driver")).toBeInTheDocument();
  expect(document.body.textContent).not.toMatch(/undefined|NaN|Infinity/);
  expect(
    normalizeSettlementReport({
      settlement: { expense: null, fuel_details: null },
    }).expenses,
  ).toEqual([]);
});

it("uses trip-style screen cards and a separate paper header with the same financial data", () => {
  const view = renderToStaticMarkup(<View data={data} />);
  const print = renderToStaticMarkup(<Printing data={data} />);
  writePreview(data);
  expect(view).toContain("settlement-screen");
  expect(view).not.toContain("PEOPLES POULTRY");
  expect(print).toContain("PEOPLES POULTRY");
  expect(print).not.toContain("settlement-screen");
  for (const value of ["TSI26060686"]) {
    expect(view).toContain(value);
    expect(print).toContain(value);
  }
  expect(print).not.toContain("Calculated Fuel Cost");
  expect(print).not.toContain("Settlement Expense Details");
  expect(print).not.toContain("TV26062153");
  expect(print).toContain("Settlement Summary");
});

it("prints the reference trip accounts independently of the settlement", () => {
  const reference = {
    ...data,
    vehicle: { ...data.vehicle, odometerStart: "1212", odometerEnd: "1500" },
    tripSuspensAmount: "2424",
    totals: {
      customerBillAmount: "1224",
      supplierAmount: "3434",
      expenseAmount: "5679",
      outSidefuelAmount: "25874",
      inSidefuelAmount: "0",
      outSidefuelQty: "243",
      insideSidefuelQty: "0",
    },
    expenses: [
      { id: 1, amount: 2, voucher_number: "TV1" },
      { id: 2, amount: 5677, voucher_number: "TV2" },
    ],
  };
  reference.clients = [
    {
      referenceName: "Sylhet Depot",
      tripType: "up",
      ClientBill: [
        { id: 1, head_name: "Demurrage", voucher_number: "1212", amount: 1212 },
        { id: 2, head_name: "Demurrage", voucher_number: "0212", amount: 12 },
      ],
    },
  ];
  reference.suppliers = [
    {
      id: 1,
      supplier: { tradeName: "DEMO TRANSPORTER A" },
      accountLedgerName: { name: "Collection Cost" },
      voucher_number: "2323",
      amount: 3434,
    },
  ];
  reference.tripFuelDetails = [
    {
      id: 1,
      fuel: { fuel_name: "CNG" },
      fuel_qty: 11,
      unit_price: 222,
      total_amount: 2442,
      voucher_no: "OFD2611238",
    },
    {
      id: 2,
      fuel: { fuel_name: "LPG" },
      fuel_qty: 232,
      unit_price: 101,
      total_amount: 23432,
      voucher_no: "OFD2611241",
    },
  ];
  // Match the supplied Settlement-498 PDF, including long and Bengali cells.
  writePreview({
    ...reference,
    id: 958,
    tripCode: "TP-0958",
    tripTitle: "Khulna to Mono Feed Mill, Gazipur",
    challanNumber: "4545",
    orderNo: "4545",
    gatePassNo: "4545",
    note: "Dignissimos at sunt",
    status: "delivered",
    startDateTime: "2026-07-11T00:00:00",
    unloadDateTime: "2026-07-11T00:00:00",
    loadPoints: [{ area_name_en: "Khulna" }],
    unloadPoints: [{ area_name_en: "Mono Feed Mill, Gazipur" }],
    vehicle: {
      ...reference.vehicle,
      vehicle: { tVehicleNo: "DM-GA-4969" },
      driver: { employeeName: "ABU ESHA SHEIKH (emp-140)" },
      helper: { employeeName: "Abdul Mannan (emp-209)" },
      tank_capacity: 200,
      opening_fuel_qty: 200,
    },
    cargo: { goods: "egg", qty: 1212, unit: { name: "Piece" } },
    customer: { customerName: "Sylhet Depot", referencePhone: "01332830807" },
    fuelCalculation: {
      trip_km: 288,
      closing_fill_qty: 0,
      closing_remaining_qty: 0,
      trip_fuel_consumed_qty: 0,
      trip_fuel_avg_rate: 0,
      trip_fuel_total_cost: 0,
      avg_mileage: 0,
      fuel_calc_method: "full_to_full",
    },
    expenses: [
      {
        id: 1,
        date: "2026-11-15",
        accountLedgerName: { name: "CNG Cost" },
        voucher_number: "TV26112932",
        payment_method: "driver suspense",
        amount: 2,
      },
      {
        id: 2,
        date: "2026-11-15",
        accountLedgerName: { name: "(চাঁদা) Collection Cost" },
        voucher_number: "678878",
        payment_method: "driver suspense",
        amount: 5677,
      },
    ],
    suppliers: [
      {
        ...reference.suppliers[0],
        date: "2026-11-15",
        accountLedgerName: { name: "(চাঁদা) Collection Cost" },
      },
    ],
    tripFuelDetails: reference.tripFuelDetails.map((row) => ({
      ...row,
      fuel_date: "2026-11-15",
    })),
    settlement: {
      ...data.settlement,
      id: 498,
      status: "approved",
      settlement_date: "2026-11-08",
      advance_amount: 1212,
      expense_total: 0,
      expense: [],
      fuel_total: 18000,
      used_total: 18000,
      payable_amount: 16788,
      cash_paid_to_driver: 16788,
      driver_payable_carried: 16788,
      cr_by: "Super Admin",
      app_by: "Super Admin",
      approved_at: "2026-11-18T15:37:00",
      created_at: "2026-11-08T17:18:00",
      suspense: [
        {
          id: 1,
          issue_date: "2026-07-11",
          voucher_number: "TSI26070925",
          purpose: "trip advance",
          payment_method: "cash",
          status: "approved",
          advance_amount: 1212,
        },
      ],
    },
  });
  render(<Printing data={reference} />);
  expect(screen.getByText("৳ -33,763.00")).toBeInTheDocument();
  expect(screen.getByText("৳ -2,210.00")).toBeInTheDocument();
  expect(screen.getByText("৳ 29,129.00")).toBeInTheDocument();
  expect(screen.getByText("(243 ÷ 288) = 0.84 L/km")).toBeInTheDocument();
  expect(screen.getByText("(288 ÷ 243) = 1.19 km/L")).toBeInTheDocument();
  expect(
    screen.getByText("Total used", { selector: "dt" }).closest("div"),
  ).toHaveTextContent("৳ 100.00");
});

it("positions trip fuel beside the vehicle and keeps it separate from settlement fuel totals", () => {
  render(
    <Printing
      data={{
        ...data,
        tripFuelDetails: [
          {
            id: 1,
            fuel: { fuel_name: "Diesel" },
            fuel_qty: "10",
            unit_price: "115",
            total_amount: "1150",
            voucher_no: "OUT-1",
          },
          {
            id: 2,
            fuel: { fuel_name: "Diesel" },
            fuel_qty: "5",
            unit_price: "115",
            total_amount: "575",
            voucher_no: "OUT-2",
          },
        ],
      }}
    />,
  );
  const fuel = screen.getByText("OUT-1").closest(".settlement-vehicle-fuel");
  expect(fuel).toHaveTextContent("Md. Ashadul Haque");
  expect(fuel).toHaveTextContent("৳ 1,725.00");
  expect(
    screen.getByText("Fuel", { selector: "dt" }).closest("div"),
  ).toHaveTextContent("৳ 0.00");
  expect(
    screen.getByText("Total used", { selector: "dt" }).closest("div"),
  ).toHaveTextContent("৳ 100.00");
});
