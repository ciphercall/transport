import React, { useRef } from "react";
import { useReactToPrint } from "react-to-print";
import { PrinterIcon } from "@heroicons/react/24/solid";
import clsx from "clsx";
import PrintFooter from "@/components/printing/PrintFooter.jsx";
import { formatDateTime } from "@/utils/date.js";
import { useTranslation } from "react-i18next";

export default function ViewPrint({ data, poweredBy = "PPHL Transport" }) {
  const componentRef = useRef();
  const { t, i18n } = useTranslation("translation", {
    keyPrefix: "tripViewPage",
  });

  const printFn = useReactToPrint({
    contentRef: componentRef,
    documentTitle: `${t("trip")}-${data?.challanNumber || t("details")}`,
  });

  console.log("data", data);

  const supplierTotal = data?.suppliers.reduce(
    (sum, item) => sum + Number(item.amount || 0),
    0,
  );

  const ExpTotal = data?.expenses.reduce(
    (sum, item) => sum + Number(item.amount || 0),
    0,
  );

  const FuelTotalExp = data?.fuels.reduce(
    (sum, item) => sum + Number(item.total_cost || 0),
    0,
  );

  const FuelTotal = data?.fuels.reduce(
    (sum, item) => sum + Number(item.quantity || 0),
    0,
  );

  const totalFuelQty =
    data?.tripFuelDetails?.reduce(
      (sum, e) => sum + Number(e.fuel_qty || 0),
      0,
    ) || 0;

  const totalAmount =
    data?.tripFuelDetails?.reduce(
      (sum, e) => sum + Number(e.total_amount || 0),
      0,
    ) || 0;

  return (
    <>
      {/* Print Button */}
      <div className="mb-4 flex justify-end p-6">
        <PrinterIcon
          onClick={printFn}
          className="h-7 w-7 cursor-pointer text-blue-600 hover:text-green-600"
        />
      </div>

      {/* Hidden Print Content */}
      <div className="hidden print:block">
        <div ref={componentRef} className="">
          <style>{`
            @page { size: A4 portrait; margin: 6mm; }
            @media print {
              table { width: 100%; border-collapse: collapse; }
              th, td { border: 1px solid #ccc; padding: 6px; font-size: 12px; }
              th { background: #f2f2f2; }
            }
          `}</style>

          <div className="mb-2 w-full text-black-900">
            <p className="text-center text-xl font-bold uppercase tracking-wide text-black-500">
              Peoples Poultry & Hatchery LTD
            </p>

            <p className="mt-2 text-center text-xs">
              <span className="font-semibold">{t("office")}:</span> 3 Shahid
              Tajuddin Ahmed Sharani, 3rd Floor, Maghbazar, Dhaka-1217.
              <span className="font-semibold"> {t("phone")}:</span> 01705-478819
              (Office), 09611-525236 (IP)
            </p>

            <p className="mt-1 text-center text-xs">
              <span className="font-semibold">{t("feedMill")}:</span> Soling
              Bazar, Garobazar, Ghatail, Tangail.
              <span className="font-semibold"> {t("mobile")}:</span>{" "}
              01705-463366
            </p>
          </div>

          <div className="space-y-2 bg-white text-sm text-gray-800">
            {/* Header */}
            <div className="border-b text-center">
              <h1 className="text-base font-bold uppercase">
                {t("tripDetails")} ({data?.tripCode})[{data?.status}]
              </h1>
            </div>
            {/* Basic Info */}
            <div className="grid grid-cols-5 gap-2">
              <Info label={t("challanNo")} value={data?.challanNumber} />
              <Info label={t("tripTitle")} value={data?.tripTitle} />
              <Info label={t("orderNo")} value={data?.orderNo} />
              <Info label={t("gatePassNo")} value={data?.gatePassNo} />
              <Info label={t("tripType")} value={data?.tripType} />
              {data?.note && <Info label={t("note")} value={data?.note} />}
              <div className="col-span-5 grid grid-cols-4 gap-2">
                <Info
                  label={t("startDateTime")}
                  value={formatDateTime(data?.startDateTime)}
                  className="text-xs"
                />
                <Info
                  label={t("unloadDateTime")}
                  value={formatDateTime(data?.unloadDateTime)}
                  className="text-xs"
                />

                <Info
                  label={t("loadPoint")}
                  value={data?.loadPoints
                    ?.map(
                      (p) =>
                        (i18n.resolvedLanguage === "bn"
                          ? p.area_name_bn
                          : p.area_name_en) || p.area_name_en,
                    )
                    .join(", ")}
                />
                <Info
                  label={t("unloadPoint")}
                  value={data?.unloadPoints
                    ?.map(
                      (p) =>
                        (i18n.resolvedLanguage === "bn"
                          ? p.area_name_bn
                          : p.area_name_en) || p.area_name_en,
                    )
                    .join(", ")}
                />
              </div>
            </div>

            {/* Vehicle Info */}
            <Section
              title={
                <div className="flex gap-2">
                  <p>{t("vehicleInformation")}</p>{" "}
                  <p className="capitalize">
                    [{data?.vehicle?.vehicle?.tVehicleNo}/
                    {data?.vehicle?.vehicle?.numberPlate}]
                  </p>
                  <p>
                    [{t("suspenseAmountShort")}: {data?.tripSuspensAmount}]
                  </p>
                </div>
              }
            >
              <div className="grid grid-cols-5 gap-2">
                <div className="col-span-2 grid grid-cols-2 gap-1">
                  {/*<Info*/}
                  {/*  label={t("vehicleNo")}*/}
                  {/*  value={*/}
                  {/*    <>*/}
                  {/*      {data?.vehicle?.vehicle?.tVehicleNo}/*/}
                  {/*      {data?.vehicle?.vehicle?.numberPlate}*/}
                  {/*    </>*/}
                  {/*  }*/}
                  {/*/>*/}
                  <div className="col-span-2 grid grid-cols-2 gap-2">
                    <Info
                      label={t("driver")}
                      value={data?.vehicle?.driver?.employeeName}
                    />
                    <Info
                      label={t("helper")}
                      value={data?.vehicle?.helper?.employeeName}
                    />
                  </div>
                  <div className="col-span-2">
                    {t("goods")}: <span>{data?.cargo?.goods}</span>-{" "}
                    {data?.cargo?.productIds?.map((name, index) => (
                      <span>{name}</span>
                    ))}
                    / {Number(data?.cargo?.qty)} {data?.cargo?.unit?.name}
                  </div>
                </div>
                <div className="col-span-3">
                  <div>
                    <p className="text-xs font-bold">
                      {t("outsideFuelDetails")}: [{t("total")}: ৳{" "}
                      {data?.totals?.outSidefuelAmount}]
                    </p>
                    {/* ✅ Print View (table) */}
                    <table className="hidden w-full border border-gray-400 text-xs print:table">
                      <thead>
                        <tr className="border bg-gray-100 text-left">
                          <th className="border p-1">{t("date")}</th>
                          <th className="border p-1">{t("fuel")}</th>
                          <th className="border p-1">{t("voucher")}</th>
                          <th className="border p-1">{t("qtyPrice")}</th>
                          <th className="border p-1 text-right">
                            {t("total")}
                          </th>
                        </tr>
                      </thead>
                      <tbody>
                        {data?.tripFuelDetails?.map((e) => (
                          <tr key={e.id} className="border">
                            <td className="border p-1">{e.fuel_date}</td>
                            <td className="border p-1 capitalize">
                              {e.fuel?.fuel_name}
                            </td>
                            <td className="border p-1">{e.voucher_no}</td>
                            <td className="border p-1">
                              {e.fuel_qty} × {e.unit_price}
                            </td>
                            <td className="border p-1 text-right">
                              ৳{Number(e.total_amount).toLocaleString()}
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>
              </div>
            </Section>

            {/* ── Client Bills (multi-client) ── */}
            {data?.clients?.length > 0 && (
              <Section
                title={`${t("customerBills")} [${t("total")}: ৳${data?.totals?.customerBillAmount}]`}
              >
                <div className="space-y-1">
                  <table className="mt-2 w-full border border-gray-400 text-xs">
                    <thead>
                      <tr className="border bg-gray-100">
                        <th className="border p-1 text-left">
                          {t("customer")}
                        </th>
                        <th className="border p-1 text-left">{t("type")}</th>
                        <th className="border p-1 text-left">
                          {t("billName")}
                        </th>
                        <th className="border p-1 text-left">
                          {t("voucherNo")}
                        </th>
                        <th className="border p-1 text-right">{t("total")}</th>
                      </tr>
                    </thead>

                    <tbody>
                      {data.clients.map((client, idx) => {
                        const clientTotal =
                          client.ClientBill?.reduce(
                            (sum, b) => sum + Number(b.amount || 0),
                            0,
                          ) || 0;

                        return (
                          <tr
                            key={client.customerId ?? idx}
                            className="border text-gray-700 dark:text-gray-300"
                          >
                            {/* Customer */}
                            <td className="border p-1">
                              {client.referenceName}
                            </td>

                            {/* Type */}
                            <td className="border p-1">{client.tripType}</td>

                            {/* Bill Names */}
                            <td className="border p-1">
                              {client.ClientBill?.map((b) => b.head_name).join(
                                ", ",
                              )}
                            </td>

                            {/* Voucher Numbers */}
                            <td className="border p-1">
                              {client.ClientBill?.map(
                                (b) => b.voucher_number,
                              ).join(", ")}
                            </td>

                            {/* Total */}
                            <td className="border p-1 text-right font-bold">
                              ৳{clientTotal.toLocaleString()}
                            </td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>
              </Section>
            )}

            {/* Supplier Table */}
            {data?.suppliers?.length > 0 && (
              <Section
                title={
                  <div className="flex gap-2">
                    <p>
                      {t("supplierBills")} ({data?.suppliers[0]?.tradeName})
                    </p>
                    <div className="capitalize">
                      {data.suppliers.map((s, idx) => (
                        <span key={s.id}>
                          {s.accountLedgerName?.name} [{s.voucher_number}]{" "}
                          <strong>৳{Number(s.amount).toLocaleString()}</strong>
                          {idx < data.suppliers.length - 1 && (
                            <span className="mx-1 text-gray-300">|</span>
                          )}
                        </span>
                      ))}
                      <span className="mx-1 text-gray-400">→</span>
                      <span className="font-bold">
                        ৳{supplierTotal.toLocaleString()}
                      </span>
                    </div>
                  </div>
                }
              ></Section>
            )}

            {/* Exp Table */}
            <Section title={t("expensesInformation")}>
              <table className="w-full border text-xs">
                <thead className="bg-gray-100">
                  <tr>
                    <Th>{t("date")}</Th>
                    <Th>{t("ledger")}</Th>
                    <Th>{t("employee")}</Th>
                    <Th>{t("voucher")}</Th>
                    <Th>{t("payment")}</Th>
                    <Th className="text-right">{t("amount")}</Th>
                  </tr>
                </thead>

                <tbody>
                  {data?.expenses.map((e) => (
                    <tr key={e.id} className="border-t">
                      <Td>{e.date}</Td>
                      <Td>{e.accountLedgerName?.name}</Td>
                      <Td>{e.employee?.employeeName}</Td>
                      <Td>{e.voucher_number}</Td>
                      <Td className="capitalize">{e.payment_method}</Td>
                      <Td className="text-right font-medium">
                        ৳ {Number(e.amount).toLocaleString()}
                      </Td>
                    </tr>
                  ))}

                  {/* Total Row */}
                  <tr className="border-t bg-gray-50 font-semibold">
                    <Td colSpan={4} className="text-right">
                      {t("grossTotal")}
                    </Td>
                    <Td colSpan={2} className="text-right">
                      <div className="flex justify-between gap-1">
                        <span>{t("total")}:</span>
                        <span>৳{ExpTotal}</span>
                      </div>
                      <div className="flex justify-between gap-1">
                        <span>{t("outsideFuel")}:</span>
                        <span>৳{data?.totals?.outSidefuelAmount}</span>
                      </div>

                      <div className="flex justify-between gap-1">
                        <span>{t("suspenseAmount")}:</span>
                        <span>৳{Number(data?.tripSuspensAmount)}</span>
                      </div>

                      <div className="flex justify-between gap-1 border-t border-gray-900 pt-1">
                        <span>{t("total")}:</span>
                        <span>
                          ৳{" "}
                          {ExpTotal +
                            data?.totals?.outSidefuelAmount -
                            Number(data?.tripSuspensAmount)}
                        </span>
                      </div>
                    </Td>
                  </tr>
                </tbody>
              </table>
            </Section>

            {/* Totals */}
            <div className="grid grid-cols-2 gap-4">
              <div>
                <p className="mb-2 border-b border-gray-400 pb-1">
                  {t("kmplSummary")}
                </p>
                <div className="mx-auto max-w-80 text-xs">
                  <div className="flex justify-between">
                    <span>{t("odometerStart")}:</span>
                    <span>{Number(data?.vehicle?.odometerStart)} km</span>
                  </div>
                  <div className="flex justify-between">
                    <span>{t("odometerEnd")}:</span>
                    <span>{Number(data?.vehicle?.odometerEnd)} km</span>
                  </div>
                  <div className="mt-2 flex justify-between border-t pt-2">
                    <span>{t("tripOdometer")}:</span>
                    <span>
                      {Number(data?.vehicle?.odometerEnd) -
                        Number(data?.vehicle?.odometerStart)}{" "}
                      km
                    </span>
                  </div>
                  <div className="mt-2 flex justify-between border-t pt-2">
                    <span>
                      {t("perKm")}: [{data?.totals?.outSidefuelQty} +
                      {data?.totals?.insideSidefuelQty}]
                    </span>
                    <span>
                      (
                      {data?.totals?.outSidefuelQty +
                        data?.totals?.insideSidefuelQty}{" "}
                      ÷{" "}
                      {Number(data?.vehicle?.odometerEnd) -
                        Number(data?.vehicle?.odometerStart)}
                      ) ={" "}
                      {(
                        (data?.totals?.outSidefuelQty +
                          data?.totals?.insideSidefuelQty) /
                        (Number(data?.vehicle?.odometerEnd) -
                          Number(data?.vehicle?.odometerStart))
                      ).toFixed(2)}{" "}
                      L/km
                    </span>
                  </div>
                  <div className="mt-2 flex justify-between border-t pt-2">
                    <span>
                      {t("perLiter")}: [{data?.totals?.outSidefuelQty} +
                      {data?.totals?.insideSidefuelQty}]
                    </span>
                    <span>
                      (
                      {Number(data?.vehicle?.odometerEnd) -
                        Number(data?.vehicle?.odometerStart)}
                      ÷{" "}
                      {data?.totals?.outSidefuelQty +
                        data?.totals?.insideSidefuelQty}{" "}
                      ) ={" "}
                      {(
                        (Number(data?.vehicle?.odometerEnd) -
                          Number(data?.vehicle?.odometerStart)) /
                        (data?.totals?.outSidefuelQty +
                          data?.totals?.insideSidefuelQty)
                      ).toFixed(2)}{" "}
                      km
                    </span>
                  </div>
                </div>
              </div>

              <div className="rounded border border-gray-400 p-2 text-xs">
                <div className="flex justify-between">
                  <span>{t("totalCustomerBill")}: </span>
                  <span>৳ {data?.totals?.customerBillAmount}</span>
                </div>
                <div className="flex justify-between pb-1">
                  <span>{t("totalSupplierBill")}: </span>
                  <span>৳ {data?.totals?.supplierAmount}</span>
                </div>

                <div className="flex justify-between border-t pt-1">
                  <span>{t("totalBill")}: </span>
                  <span>
                    ৳{" "}
                    {Number(data?.totals?.customerBillAmount) -
                      Number(data?.totals?.supplierAmount)}
                  </span>
                </div>

                <div className="flex justify-between pb-1">
                  <span>{t("totalExpense")}: </span>
                  <span>৳ {data?.totals?.expenseAmount}</span>
                </div>

                <div className="flex justify-between pb-1">
                  <span>
                    Out Side Fuel Exp: [{data?.totals?.outSidefuelQty}]
                  </span>
                  <span>৳ {data?.totals?.outSidefuelAmount}</span>
                </div>

                <div className="flex justify-between pb-1">
                  <span>
                    In Side Fuel Exp: [{data?.totals?.insideSidefuelQty}]
                  </span>
                  <span>৳ {data?.totals?.inSidefuelAmount}</span>
                </div>

                <div className="flex justify-between border-t pt-1">
                  <span>{t("grossTotal")}: </span>
                  <span>
                    ৳
                    {Number(data?.totals?.customerBillAmount) -
                      (Number(data?.totals?.supplierAmount) +
                        Number(data?.totals?.expenseAmount) +
                        Number(data?.totals?.outSidefuelAmount) +
                        Number(data?.totals?.inSidefuelAmount))}
                  </span>
                </div>
              </div>
            </div>

            <div>
              <PrintFooter
                className="mt-9 grid-cols-4"
                title={[
                  t("approvedBy"),
                  t("authorizedBy"),
                  t("driverSignature"),
                  t("receivedBy"),
                ]}
              />
            </div>

            {/* Footer */}
            <div className="flex justify-between border-t pt-4 text-xs text-gray-500">
              <span>
                {t("createdBy")}: {data?.crBy}
              </span>
              <span>{formatDate(data?.created_at)}</span>
            </div>
          </div>

          <p className="text-right text-xs text-gray-500">
            Powered by {poweredBy}
          </p>
        </div>
      </div>
    </>
  );
}

/* Helpers */
function Info({ label, value, className }) {
  return (
    <div>
      <p className="text-xs text-gray-800">{label}:</p>
      <p className={clsx("text-xs font-medium", className)}>{value || "-"}</p>
    </div>
  );
}

function Section({ title, children }) {
  return (
    <div className="space-y-3">
      <h3 className="border-b text-xs font-semibold uppercase">{title}</h3>
      {children}
    </div>
  );
}

function Th({ children, className = "" }) {
  return <th className={`px-2 py-0.5 text-left ${className}`}>{children}</th>;
}

function Td({ children, className = "", ...props }) {
  return (
    <td className={`px-2 py-0.5 ${className}`} {...props}>
      {children}
    </td>
  );
}

function formatDate(date) {
  if (!date) return "-";
  return new Date(date).toLocaleString();
}
