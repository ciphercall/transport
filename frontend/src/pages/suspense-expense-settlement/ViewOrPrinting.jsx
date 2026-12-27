import React from "react";
import { useTranslation } from "react-i18next";
import HeaderCom from "@/components/printing/HeaderCom.jsx";
import { tripReportTotals } from "./tripReportTotals";
import "./settlementReport.css";

const list = (value) => (Array.isArray(value) ? value.filter(Boolean) : []);
const text = (value) =>
  value === null || value === undefined || value === "" ? "—" : String(value);
const number = (value) => (Number.isFinite(Number(value)) ? Number(value) : 0);
const amount = (value) =>
  value == null
    ? "—"
    : `৳ ${number(value).toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
const quantity = (value, unit = "") =>
  value == null
    ? "—"
    : `${number(value).toLocaleString("en-US", { maximumFractionDigits: 4 })}${unit}`;
const date = (value, time = false) => {
  if (!value) return "—";
  const parsed = new Date(value);
  if (Number.isNaN(parsed.getTime())) return text(value);
  return time
    ? parsed.toLocaleString("en-GB")
    : parsed.toLocaleDateString("en-GB");
};

export function normalizeSettlementReport(data = {}) {
  const settlement = data.settlement || data;
  const trip = data.settlement ? data : settlement.trip || {};
  return {
    settlement,
    trip,
    vehicle: trip.vehicle || {},
    fuel: trip.fuelCalculation || {},
    suspense: list(settlement.suspense),
    expenses: list(settlement.expense),
    fuels: list(settlement.fuel_details),
  };
}

function Info({ label, value }) {
  return (
    <div className="settlement-info">
      <span>{label}:</span>
      <strong>{text(value)}</strong>
    </div>
  );
}
function Section({ title, children }) {
  return (
    <section className="settlement-section">
      <h3>{title}</h3>
      {children}
    </section>
  );
}
function Summary({ rows }) {
  return (
    <dl className="settlement-summary">
      {rows.map(([label, value]) => (
        <div key={label}>
          <dt>{label}</dt>
          <dd>{text(value)}</dd>
        </div>
      ))}
    </dl>
  );
}
function Table({ columns, rows, total, totalLabel, footer }) {
  return (
    <div className="settlement-table-scroll">
      <table>
        <thead>
          <tr>
            {columns.map(([label]) => (
              <th key={label}>{label}</th>
            ))}
          </tr>
        </thead>
        <tbody>
          {rows.length ? (
            rows.map((row, index) => (
              <tr key={row.id ?? index}>
                {columns.map(([label, render]) => (
                  <td key={label}>{text(render(row))}</td>
                ))}
              </tr>
            ))
          ) : (
            <tr>
              <td colSpan={columns.length} className="settlement-empty">
                —
              </td>
            </tr>
          )}
        </tbody>
        {(total !== undefined || footer) && (
          <tfoot>
            {footer ? (
              <tr>
                <td colSpan={columns.length - 2} className="text-right">
                  {totalLabel}
                </td>
                <td colSpan={2}>{footer}</td>
              </tr>
            ) : (
              <tr>
                <td colSpan={columns.length - 1}>{totalLabel}</td>
                <td>{amount(total)}</td>
              </tr>
            )}
          </tfoot>
        )}
      </table>
    </div>
  );
}

export function SettlementReport({ data, screen = false }) {
  const { t, i18n } = useTranslation();
  const label = (key, fallback) =>
    t(`tripSettlements.${key}`, { defaultValue: fallback });
  const tripLabel = (key, fallback) =>
    t(`tripViewPage.${key}`, { defaultValue: fallback });
  const {
    settlement: s,
    trip,
    vehicle: v,
    suspense,
  } = normalizeSettlementReport(data);
  const accounts = tripReportTotals(trip);
  const tripMoneyRows = [
    [
      tripLabel("totalCustomerBill", "Total Customer Bill"),
      amount(accounts.customer),
    ],
    [
      tripLabel("totalSupplierBill", "Total Supplier Bill"),
      amount(accounts.supplier),
    ],
    [tripLabel("totalBill", "Total Bill"), amount(accounts.totalBill)],
    [tripLabel("totalExpense", "Total Expense"), amount(accounts.expense)],
    [tripLabel("outsideFuel", "Outside Fuel"), amount(accounts.outsideFuel)],
    [tripLabel("insideFuel", "Inside Fuel"), amount(accounts.insideFuel)],
    [tripLabel("grossTotal", "Gross Total"), amount(accounts.grossTotal)],
  ];
  const translated = (value) =>
    value
      ? label(
          String(value).toLowerCase().replaceAll(" ", "_"),
          String(value).replaceAll("_", " "),
        )
      : "—";
  const points = (items) =>
    list(items)
      .map(
        (p) =>
          (i18n.resolvedLanguage === "bn" ? p.area_name_bn : p.area_name_en) ||
          p.area_name_en,
      )
      .join(", ");
  const vehicleNo =
    v.vehicle?.numberPlate ||
    v.vehicle?.tVehicleNo ||
    v.vehicleNumber ||
    s.vehicle?.tVehicleNo;
  const driver =
    v.driver?.employeeName || v.outsideDriverInfo || s.employee?.employeeName;
  const totalLabel = label("total", "Total");
  const sum = (rows, key) =>
    rows.reduce((total, row) => total + Math.round(number(row[key]) * 100), 0) /
    100;
  const financialRows = [
    [label("advance", "Advance"), amount(s.advance_amount)],
    [label("expense", "Expense"), amount(s.expense_total)],
    [label("fuel", "Fuel"), amount(s.fuel_total)],
    [label("used", "Total used"), amount(s.used_total)],
    [label("return", "Return amount"), amount(s.return_amount)],
    [label("payable", "Payable amount"), amount(s.payable_amount)],
    [
      label("cash_return_received", "Cash return received"),
      amount(s.cash_return_received),
    ],
    [
      label("cash_paid_to_driver", "Cash paid to driver"),
      amount(s.cash_paid_to_driver),
    ],
    [
      label("driver_due_carried", "Driver due carried"),
      amount(s.driver_due_carried),
    ],
    [
      label("driver_payable_carried", "Driver payable carried"),
      amount(s.driver_payable_carried),
    ],
  ];
  const displayedFuel = list(trip.tripFuelDetails);
  const fuelTable = (
    <Section
      title={tripLabel("outsideFuelInformation", "Outside Fuel Details")}
    >
      <Table
        totalLabel={totalLabel}
        total={sum(displayedFuel, "total_amount")}
        rows={displayedFuel}
        columns={[
          [label("date", "Date"), (r) => date(r.fuel_date || r.issue_date)],
          [label("fuel", "Fuel"), (r) => r.fuel?.fuel_name || r.fuel_name],
          [
            label("voucher", "Voucher"),
            (r) => r.voucher_no || r.voucher_number,
          ],
          [
            label("quantity_short", "Qty"),
            (r) => quantity(r.fuel_qty ?? r.quantity),
          ],
          [label("price", "Price"), (r) => amount(r.unit_price)],
          [
            label("total", "Total"),
            (r) => amount(r.total_amount ?? r.total_cost),
          ],
        ]}
      />
    </Section>
  );
  return (
    <article
      className={`settlement-report ${screen ? "settlement-screen" : ""}`}
    >
      {!screen && <HeaderCom showLogo={false} />}
      {data?._tripDetailsUnavailable && (
        <p role="status" className="mb-3 text-amber-700">
          {label(
            "trip_details_unavailable",
            "Some trip details could not be loaded. Missing figures are shown as —; refresh to retry.",
          )}
        </p>
      )}
      {!screen && (
        <h1>
          {label("report_title", "Trip Expense Settlement")} (
          {trip.tripCode || trip.trip_code || s.trip?.trip_code || "—"}) [
          {translated(s.status)}]
        </h1>
      )}
      <div className="settlement-grid settlement-basic">
        <Info
          label={tripLabel("challanNo", "Challan No")}
          value={trip.challanNumber}
        />
        <Info
          label={tripLabel("tripTitle", "Trip Title")}
          value={trip.tripTitle || s.trip?.tripTitle}
        />
        {screen && (
          <Info
            label={tripLabel("tripCode", "Trip Code")}
            value={trip.tripCode || trip.trip_code || s.trip?.trip_code}
          />
        )}
        <Info label={tripLabel("orderNo", "Order No")} value={trip.orderNo} />
        <Info
          label={tripLabel("gatePassNo", "Gate Pass No")}
          value={trip.gatePassNo}
        />
        <Info
          label={tripLabel("tripType", "Trip Type")}
          value={translated(trip.tripType)}
        />
        {screen && (
          <>
            <Info
              label={tripLabel("status", "Status")}
              value={translated(trip.status)}
            />
            <Info label={label("note", "Note")} value={trip.note} />
          </>
        )}
      </div>
      <div className="settlement-grid settlement-four">
        <Info
          label={tripLabel("startDateTime", "Start Date & Time")}
          value={date(trip.startDateTime, true)}
        />
        <Info
          label={tripLabel("unloadDateTime", "Unload Date & Time")}
          value={date(trip.unloadDateTime, true)}
        />
        <Info
          label={tripLabel("loadPoint", "Load Point")}
          value={points(trip.loadPoints)}
        />
        <Info
          label={tripLabel("unloadPoint", "Unload Point")}
          value={points(trip.unloadPoints)}
        />
      </div>
      {!screen && trip.note && (
        <Info label={label("note", "Note")} value={trip.note} />
      )}
      {!screen && trip.status && (
        <Info
          label={tripLabel("status", "Trip Status")}
          value={translated(trip.status)}
        />
      )}
      <Section
        title={
          screen
            ? tripLabel("vehicleInformation", "Vehicle Information")
            : `${tripLabel("vehicleInformation", "Vehicle Information")} [${text(vehicleNo)}] [S.A: ${amount(trip.tripSuspensAmount ?? s.advance_amount)}]`
        }
      >
        <div className={screen ? "" : "settlement-vehicle-fuel"}>
          <div>
            <div className="settlement-grid settlement-four">
              {screen && (
                <>
                  <Info
                    label={tripLabel("vehicleNo", "Vehicle No")}
                    value={
                      v.vehicle?.tVehicleNo ||
                      v.vehicleNumber ||
                      s.vehicle?.tVehicleNo
                    }
                  />
                  <Info
                    label={tripLabel("tripSuspense", "Trip Suspense")}
                    value={amount(trip.tripSuspensAmount ?? s.advance_amount)}
                  />
                  <Info
                    label={tripLabel("numberPlate", "Number Plate")}
                    value={v.vehicle?.numberPlate || vehicleNo}
                  />
                </>
              )}
              <Info label={label("driver", "Driver")} value={driver} />
              <Info
                label={tripLabel("helper", "Helper")}
                value={v.helper?.employeeName || v.outsideHelperInfo}
              />
              {screen && (
                <Info
                  label={tripLabel("odometerStart", "Odometer Start")}
                  value={quantity(v.odometerStart, " km")}
                />
              )}
              {!screen && (
                <>
                  <Info
                    label={tripLabel("goods", "Goods")}
                    value={trip.cargo?.goods}
                  />
                  <Info
                    label={tripLabel("quantity", "Quantity")}
                    value={
                      trip.cargo?.qty == null
                        ? null
                        : `${quantity(trip.cargo.qty)} ${trip.cargo?.unit?.name || ""}`
                    }
                  />
                </>
              )}
            </div>
            {!screen && trip.customer && (
              <Info
                label={tripLabel("customer", "Customer")}
                value={[
                  trip.customer.customerName ||
                    trip.customer.customerInfo?.tradeName,
                  trip.customer.referencePhone,
                ]
                  .filter(Boolean)
                  .join(" · ")}
              />
            )}
            {!screen && trip.tripSuspensAmount != null && (
              <Info
                label={tripLabel("tripSuspense", "Trip Suspense")}
                value={amount(trip.tripSuspensAmount)}
              />
            )}
          </div>
          {!screen && displayedFuel.length > 0 && (
            <div className="settlement-fuel-inset">{fuelTable}</div>
          )}
        </div>
      </Section>
      {screen && (
        <Section title={tripLabel("cargoInformation", "Cargo Information")}>
          <div className="settlement-grid settlement-four">
            <Info
              label={tripLabel("goods", "Goods")}
              value={trip.cargo?.goods}
            />
            <Info
              label={tripLabel("quantity", "Quantity")}
              value={
                trip.cargo?.qty == null
                  ? null
                  : `${quantity(trip.cargo.qty)} ${trip.cargo?.unit?.name || ""}`
              }
            />
            <Info
              label={tripLabel("customer", "Customer")}
              value={
                trip.customer?.customerName ||
                trip.customer?.customerInfo?.tradeName
              }
            />
            <Info
              label={tripLabel("phone", "Phone")}
              value={trip.customer?.referencePhone}
            />
          </div>
        </Section>
      )}
      <div className="settlement-print-pair settlement-bills-pair">
        {!screen && list(trip.clients).length > 0 && (
          <Section title={tripLabel("clientBills", "Customer Bills")}>
            <Table
              totalLabel={totalLabel}
              total={sum(
                list(trip.clients).flatMap((client) => list(client.ClientBill)),
                "amount",
              )}
              rows={list(trip.clients).flatMap((client, index) =>
                list(client.ClientBill).map((bill, billIndex) => ({
                  ...bill,
                  id: `${index}-${billIndex}`,
                  customerName: client.referenceName,
                  tripType: client.tripType,
                })),
              )}
              columns={[
                [tripLabel("customer", "Customer"), (r) => r.customerName],
                [label("type", "Type"), (r) => r.tripType],
                [tripLabel("ledger", "Bill Name"), (r) => r.head_name],
                [label("voucher", "Voucher"), (r) => r.voucher_number],
                [label("amount", "Amount"), (r) => amount(r.amount)],
              ]}
            />
          </Section>
        )}
        {!screen && list(trip.suppliers).length > 0 && (
          <Section title={tripLabel("supplierInfo", "Supplier Bills")}>
            <Table
              totalLabel={totalLabel}
              total={sum(list(trip.suppliers), "amount")}
              rows={list(trip.suppliers)}
              columns={[
                [
                  tripLabel("supplier", "Supplier"),
                  (r) => r.supplier?.tradeName,
                ],
                [
                  tripLabel("ledger", "Ledger"),
                  (r) => r.accountLedgerName?.name,
                ],
                [label("date", "Date"), (r) => date(r.date)],
                [label("voucher", "Voucher"), (r) => r.voucher_number],
                [label("amount", "Amount"), (r) => amount(r.amount)],
              ]}
            />
          </Section>
        )}
      </div>
      <div className="settlement-print-pair settlement-advance-pair">
        <Section title={label("settlement_view", "Settlement Information")}>
          <div className="settlement-grid settlement-four">
            <Info
              label={label("settlement_id", "Settlement ID")}
              value={s.id}
            />
            <Info
              label={label("date", "Settlement Date")}
              value={date(s.settlement_date)}
            />
            <Info
              label={label("method", "Payment Method")}
              value={translated(s.payment_method)}
            />
            <Info
              label={label("status", "Status")}
              value={translated(s.status)}
            />
          </div>
        </Section>
        <Section
          title={label("suspense_details", "Advance / Suspense Details")}
        >
          <Table
            totalLabel={totalLabel}
            total={sum(suspense, "advance_amount")}
            rows={suspense}
            columns={[
              [label("date", "Date"), (r) => date(r.issue_date)],
              [label("voucher", "Voucher"), (r) => r.voucher_number],
              [label("purpose", "Purpose"), (r) => r.purpose],
              [label("method", "Method"), (r) => translated(r.payment_method)],
              [label("status", "Status"), (r) => translated(r.status)],
              [
                label("settled", "Settled"),
                (r) =>
                  r.settled_amount == null ? "—" : amount(r.settled_amount),
              ],
              [
                label("remaining", "Remaining"),
                (r) =>
                  r.remaining_amount == null ? "—" : amount(r.remaining_amount),
              ],
              [label("amount", "Amount"), (r) => amount(r.advance_amount)],
            ]}
          />
        </Section>
      </div>
      <Section title={tripLabel("expensesInformation", "Expenses Information")}>
        <Table
          totalLabel={tripLabel("grossTotal", "Gross Total")}
          rows={list(trip.expenses)}
          columns={[
            [label("date", "Date"), (r) => date(r.date)],
            [
              tripLabel("ledger", "Ledger"),
              (r) => r.accountLedgerName?.name || r.expense_head_name,
            ],
            [
              tripLabel("employee", "Employee"),
              (r) => r.employee?.employeeName || driver,
            ],
            [label("voucher", "Voucher"), (r) => r.voucher_number],
            [label("payment", "Payment"), (r) => translated(r.payment_method)],
            [label("amount", "Amount"), (r) => amount(r.amount)],
          ]}
          footer={
            <Summary
              rows={[
                [totalLabel, amount(accounts.expense)],
                [
                  tripLabel("outsideFuel", "Outside Fuel"),
                  amount(accounts.outsideFuel),
                ],
                [
                  tripLabel("suspenseAmount", "Suspense Amount"),
                  amount(accounts.suspense),
                ],
                [
                  label("net_after_suspense", "Total after Suspense"),
                  amount(accounts.expenseAfterSuspense),
                ],
              ]}
            />
          }
        />
      </Section>
      <div className="settlement-grid settlement-two settlement-trip-financial">
        <Section title={tripLabel("fuelSummary", "KMPL Summary")}>
          <Summary
            rows={[
              [
                tripLabel("odometerStart", "Odometer Start"),
                quantity(v.odometerStart, " km"),
              ],
              [
                tripLabel("odometerEnd", "Odometer End"),
                quantity(v.odometerEnd, " km"),
              ],
              [
                tripLabel("tripOdometer", "Trip Odometer"),
                quantity(accounts.distance, " km"),
              ],
              [
                label("outside_fuel_qty", "Outside Fuel Qty"),
                quantity(accounts.outsideQty, " L"),
              ],
              [
                label("inside_fuel_qty", "Inside Fuel Qty"),
                quantity(accounts.insideQty, " L"),
              ],
              [
                tripLabel("perKm", "Per KM"),
                accounts.litersPerKm == null
                  ? "—"
                  : `(${accounts.fuelQty} ÷ ${accounts.distance}) = ${accounts.litersPerKm.toFixed(2)} L/km`,
              ],
              [
                tripLabel("perLiter", "Per Liter"),
                accounts.kmPerLiter == null
                  ? "—"
                  : `(${accounts.distance} ÷ ${accounts.fuelQty}) = ${accounts.kmPerLiter.toFixed(2)} km/L`,
              ],
            ]}
          />
        </Section>
        <Section title={tripLabel("financialSummary", "Financial Summary")}>
          <Summary rows={tripMoneyRows} />
        </Section>
      </div>
      <div className="settlement-grid settlement-two settlement-extra-financial">
        <Section title={label("settlement_summary", "Settlement Summary")}>
          <Summary rows={financialRows} />
          <div className="settlement-ledgers">
            <Info
              label={label("payable_ledger", "Payable Ledger")}
              value={s.payableLedger?.name}
            />
            <Info
              label={label("receivable_ledger", "Receivable Ledger")}
              value={s.receivableLedger?.name}
            />
            {s.note && <Info label={label("note", "Note")} value={s.note} />}
          </div>
        </Section>
      </div>
      <div className="settlement-signatures">
        {[
          label("prepared_by", "Prepared By"),
          label("approved_by", "Approved By"),
          tripLabel("driverSignature", "Driver Signature"),
          label("received_by", "Received By"),
        ].map((title) => (
          <div key={title}>
            <span />
            {title}
          </div>
        ))}
      </div>
      <footer className="settlement-audit">
        <div>
          {label("prepared_by", "Prepared By")}: {text(s.cr_by)}
          <br />
          {label("approved_by", "Approved By")}: {text(s.app_by)}
          {s.approved_at ? ` · ${date(s.approved_at, true)}` : ""}
        </div>
        <div>
          {date(s.created_at, true)}
          <br />
          Powered by PPHL Transport
        </div>
      </footer>
    </article>
  );
}

export const View = ({ data }) => <SettlementReport data={data} screen />;
export const Printing = ({ data }) => <SettlementReport data={data} />;
