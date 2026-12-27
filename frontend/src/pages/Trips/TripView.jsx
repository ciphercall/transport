import ViewPrint from "@/pages/Trips/ViewPrint.jsx";
import TripServices from "@/services/TripServices.js";
import { useParams } from "react-router-dom";
import React, { useEffect, useState } from "react";
import BackButton from "@/components/ui/BackButton.jsx";
import { formatDateTime } from "@/utils/date.js";
import { useTranslation } from "react-i18next";

export default function TripView() {
  const [data, setData] = useState(null);
  const { id } = useParams();
  const { t, i18n } = useTranslation("translation", { keyPrefix: "tripViewPage" });

  console.log(data);

  const fetchData = async () => {
    try {
      const tripServices = new TripServices();
      const tripResponse = await tripServices.getOne(id);
      setData(tripResponse);
    } catch (error) {
      console.error("Error fetching trip:", error);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  if (!data) {
    return (
      <div className="flex items-center justify-center py-20 text-gray-500">
        {t("loading")}
      </div>
    );
  }

  const ExpTotal = data?.expenses?.reduce(
    (sum, item) => sum + Number(item.amount || 0),
    0,
  );

  const FuelTotalExp = data?.fuels?.reduce(
    (sum, item) => sum + Number(item.total_cost || 0),
    0,
  );

  const FuelTotal = data?.fuels?.reduce(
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
      <div className="flex justify-end pb-4">
        <BackButton link="/trip-information" />
      </div>

      <div className="space-y-6 rounded-lg border border-green-700 bg-emerald-600/10 p-6 shadow">
        {/* Title */}
        <div className="flex items-center justify-between rounded-md bg-green-900/20 py-2">
          <div></div>
          <h2 className="text-center text-2xl font-bold">
            {t("tripDetails")} ({data?.tripCode})
          </h2>
          <ViewPrint data={data} />
        </div>

        <div className="space-y-6 rounded bg-green-900/10 p-6 text-sm text-gray-800 dark:bg-green-900/20">
          {/* Basic Info */}
          <div className="grid grid-cols-2 gap-4 rounded-md bg-emerald-500/20 p-4 md:grid-cols-5">
            <Info label={t("challanNo")} value={data?.challanNumber} />
            <Info label={t("tripTitle")} value={data?.tripTitle} />
            <Info label={t("tripCode")} value={data?.tripCode} />
            <Info label={t("orderNo")} value={data?.orderNo} />
            <Info label={t("gatePassNo")} value={data?.gatePassNo} />
            <Info label={t("tripType")} value={data?.tripType} />
            <Info label={t("status")} value={t(`statuses.${data?.status}`, { defaultValue: data?.status })} />
            <Info label={t("note")} value={data?.note} />
          </div>

          {/* Date Info */}
          <div className="grid grid-cols-2 gap-4 rounded-md bg-emerald-500/20 p-4 md:grid-cols-5">
            <Info
              label={t("startDateTime")}
              value={formatDateTime(data?.startDateTime)}
            />
            <Info
              label={t("unloadDateTime")}
              value={formatDateTime(data?.unloadDateTime)}
            />
            <Info
              label={t("loadPoint")}
              value={data?.loadPoints?.map((p) => (i18n.resolvedLanguage === "bn" ? p.area_name_bn : p.area_name_en) || p.area_name_en).join(", ")}
            />
            <Info
              label={t("unloadPoint")}
              value={data?.unloadPoints?.map((p) => (i18n.resolvedLanguage === "bn" ? p.area_name_bn : p.area_name_en) || p.area_name_en).join(", ")}
            />
          </div>

          {/* Vehicle Info */}
          <div className="rounded-md bg-emerald-500/20 p-4">
            <Section title={t("vehicleInformation")}>
              <div className="grid grid-cols-2 gap-4 md:grid-cols-5">
                <Info
                  label={t("vehicleNo")}
                  value={data?.vehicle?.vehicle?.tVehicleNo}
                />
                <Info label={t("tripSuspense")} value={data?.tripSuspensAmount} />
                <Info
                  label={t("numberPlate")}
                  value={data?.vehicle?.vehicle?.numberPlate}
                />
                <Info
                  label={t("driver")}
                  value={data?.vehicle?.driver?.employeeName}
                />
                <Info
                  label={t("odometerStart")}
                  value={data?.vehicle?.odometerStart}
                />
              </div>
            </Section>
          </div>

          <div className="rounded-md bg-emerald-500/20 p-4">
            \{/* Cargo Info */}
            <Section title={t("cargoInformation")}>
              <div className="grid grid-cols-2 gap-4 md:grid-cols-3">
                <Info label={t("goods")} value={data?.cargo?.goods} />
                <Info
                  label={t("quantity")}
                  value={`${data?.cargo?.qty} ${data?.cargo?.unit?.name}`}
                />
              </div>
            </Section>
          </div>

          {/* ── Client Bills (multi-client) ── */}
          {data?.clients?.length > 0 && (
            <Section title={t("clientBills")}>
              <div className="space-y-4">
                {data.clients.map((client, idx) => {
                  const clientTotal = client.ClientBill?.reduce(
                    (sum, b) => sum + Number(b.amount || 0),
                    0,
                  );

                  return (
                    <div
                      key={client.customerId ?? idx}
                      className="overflow-hidden rounded-md border border-gray-300 dark:border-gray-600"
                    >
                      {/* Client Header */}
                      <div className="flex flex-wrap items-center justify-between gap-2 bg-green-600/20 px-3 py-2 dark:bg-green-700/50">
                        <div className="flex items-center gap-2 text-sm font-semibold text-gray-800 dark:text-white">
                          <span className="flex h-5 w-5 items-center justify-center rounded-full bg-green-600 text-[10px] text-white">
                            {idx + 1}
                          </span>
                          <span>{client.referenceName}</span>
                          <span className="text-sm font-normal text-gray-500 dark:text-gray-200">
                            {client.referencePhone}
                          </span>
                        </div>
                        <div className="flex items-center gap-1 text-sm text-gray-600 dark:text-gray-100">
                          <span className="rounded bg-blue-100 px-1.5 py-0.5 text-blue-700 dark:bg-blue-900/40 dark:text-blue-300">
                            {client.loadPointName?.join(", ")}
                          </span>
                          <span>→</span>
                          <span className="rounded bg-orange-100 px-1.5 py-0.5 text-orange-700 dark:bg-orange-900/40 dark:text-orange-300">
                            {client.unloadPointName?.join(", ")}
                          </span>
                          <span className="ml-2 capitalize text-gray-800 dark:text-gray-100">
                            [{client.tripType}]
                          </span>
                        </div>
                      </div>

                      {/* Bills Table */}
                      {client.ClientBill?.length > 0 ? (
                        <div className="overflow-x-auto">
                          <table className="w-full min-w-[500px] text-sm">
                            <thead className="bg-gray-100 text-gray-800 dark:bg-gray-700 dark:text-gray-100">
                              <tr>
                                <Th>#</Th>
                                <Th>{t("ledger")}</Th>
                                <Th>{t("date")}</Th>
                                <Th>{t("voucher")}</Th>
                                <Th>{t("status")}</Th>
                                <Th className="text-right">{t("amount")}</Th>
                              </tr>
                            </thead>
                            <tbody>
                              {client.ClientBill.map((bill, bIdx) => (
                                <tr
                                  key={bill.id ?? bIdx}
                                  className="border-t border-gray-200 dark:border-gray-700"
                                >
                                  <Td>{bIdx + 1}</Td>
                                  <Td>{bill.head_name}</Td>
                                  <Td>{bill.date}</Td>
                                  <Td>{bill.voucher_number}</Td>
                                  <Td>
                                    <StatusBadge status={bill.status} />
                                  </Td>
                                  <Td className="text-right font-medium">
                                    ৳ {Number(bill.amount).toLocaleString()}
                                  </Td>
                                </tr>
                              ))}
                            </tbody>
                            <tfoot>
                              <tr className="border-t-2 border-gray-300 bg-gray-50 dark:border-gray-500 dark:bg-gray-800">
                                <td
                                  colSpan={5}
                                  className="px-2 py-1.5 text-right text-sm font-semibold text-gray-700 dark:text-gray-200"
                                >
                                  {t("clientTotal")}:
                                </td>
                                <td className="px-2 py-1.5 text-right text-sm font-bold text-green-700 dark:text-green-300">
                                  ৳ {clientTotal.toLocaleString()}
                                </td>
                              </tr>
                            </tfoot>
                          </table>
                        </div>
                      ) : (
                        <p className="px-3 py-2 text-sm text-gray-400">
                          {t("noBills")}
                        </p>
                      )}
                    </div>
                  );
                })}
              </div>
            </Section>
          )}

          {/* ── Supplier Table ── */}
          {data?.suppliers?.length > 0 && (
            <Section
              title={`${t("supplierInfo")} (${data?.suppliers[0]?.supplier?.tradeName}, ${data?.suppliers[0]?.supplier?.phone})`}
            >
              <div className="overflow-x-auto">
                <table className="w-full min-w-[400px] border text-sm">
                  <thead className="bg-green-500/40">
                    <tr>
                      <Th>{t("ledger")}</Th>
                      <Th>{t("date")}</Th>
                      <Th>{t("voucher")}</Th>
                      <Th className="text-right">{t("amount")}</Th>
                    </tr>
                  </thead>
                  <tbody>
                    {data.suppliers.map((s) => (
                      <tr key={s.id} className="border-t">
                        <Td>{s.accountLedgerName?.name}</Td>
                        <Td>{s.date}</Td>
                        <Td>{s.voucher_number}</Td>
                        <Td className="text-right font-medium">{s.amount}</Td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </Section>
          )}

          {/* ── Expenses + Fuel Table ── */}
          <Section title={t("expensesInformation")}>
            <div className="overflow-x-auto">
              <table className="w-full min-w-[600px] border text-sm">
                <thead className="bg-gray-100 text-gray-800 dark:bg-gray-700 dark:text-gray-200">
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
                  {data?.expenses?.map((e) => (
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
                </tbody>

                <tfoot>
                  <tr className="border-t bg-gray-500/15 font-bold">
                    <Td colSpan={3} className="pr-2">
                      {t("total")}:
                    </Td>
                    <Td></Td>
                    <Td></Td>
                    <Td className="text-right font-medium">৳{ExpTotal}</Td>
                  </tr>
                </tfoot>
              </table>
            </div>
          </Section>

          {/* ── Expenses + Fuel Table ── */}
          <Section title={t("outsideFuelInformation")}>
            <div className="overflow-x-auto">
              <table className="w-full min-w-[600px] border text-sm">
                <thead className="bg-gray-100 text-gray-800 dark:bg-gray-700 dark:text-gray-100">
                  <tr>
                    <Th>{t("date")}</Th>
                    <Th>{t("vehicle")}</Th>
                    <Th>{t("fuel")}</Th>
                    <Th>{t("qty")}</Th>
                    <Th>{t("unitPrice")}</Th>
                    <Th>{t("voucher")}</Th>
                    <Th className="text-right">{t("totalAmount")}</Th>
                  </tr>
                </thead>
                <tbody>
                  {data?.tripFuelDetails?.map((e) => (
                    <tr key={e.id} className="border-t">
                      <Td>{e.fuel_date}</Td>
                      <Td className="capitalize">{e.vehicle.tVehicleNo}</Td>
                      <Td>{e.fuel?.fuel_name}</Td>
                      <Td>{e.fuel_qty}</Td>
                      <Td>{e.unit_price}</Td>
                      <Td>{e.voucher_no}</Td>
                      <Td className="text-right capitalize">
                        {e.total_amount}
                      </Td>
                    </tr>
                  ))}
                </tbody>
                <tfoot>
                  <tr className="border-t bg-gray-500/15 font-bold">
                    <Td colSpan={3} className="pr-2">
                      {t("total")}:
                    </Td>

                    <Td>{totalFuelQty}</Td>

                    <Td></Td>

                    <Td></Td>

                    <Td className="text-right">৳ {totalAmount}</Td>
                  </tr>
                </tfoot>
              </table>
            </div>
          </Section>

          {/* ── Financial Summary ── */}
          <Section title={t("financialSummary")}>
            <div className="grid grid-cols-1 gap-4 text-gray-800 dark:text-gray-100 md:grid-cols-2">
              {/* Fuel Summary */}
              <div>
                <p className="mb-2 border-b border-gray-400 pb-1">
                  {t("fuelSummary")}
                </p>
                <div className="mx-auto max-w-80 text-sm">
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
                    <span>{t("perKm")}:</span>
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
                      L
                    </span>
                  </div>
                  <div className="flex justify-between">
                    <p>
                      KMPL[
                      {data?.vehicle?.kmplInfo?.[0]?.fuelInfo?.[0]
                        ?.standard_kmpl ?? 0}
                      km ]
                    </p>
                    <p>
                      ({" "}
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
                    </p>
                  </div>
                </div>
              </div>

              {/* Financial Totals */}
              <div className="rounded border border-gray-400 p-2 text-sm">
                <div className="flex justify-between">
                  <span>{t("totalCustomerBill")}:</span>
                  <span>৳ {data?.totals?.customerBillAmount}</span>
                </div>
                <div className="flex justify-between pb-1">
                  <span>{t("totalSupplierBill")}:</span>
                  <span>৳ {data?.totals?.supplierAmount}</span>
                </div>
                <div className="flex justify-between border-t pt-1">
                  <span>{t("totalBill")}:</span>
                  <span>
                    ৳{" "}
                    {Number(data?.totals?.customerBillAmount) -
                      Number(data?.totals?.supplierAmount)}
                  </span>
                </div>
                <div className="flex justify-between pb-1">
                  <span>{t("totalExpense")}:</span>
                  <span>৳ {data?.totals?.expenseAmount}</span>
                </div>
                <div className="flex justify-between pb-1">
                  <span>{t("outsideFuelExpense")}:</span>
                  <span>৳ {data?.totals?.outSidefuelAmount}</span>
                </div>
                <div className="flex justify-between pb-1">
                  <span>{t("insideFuelExpense")}:</span>
                  <span>৳ {data?.totals?.inSidefuelAmount}</span>
                </div>
                <div className="flex justify-between border-t pt-1 font-semibold">
                  <span>{t("grossTotal")}:</span>
                  <span>
                    ৳{" "}
                    {Number(data?.totals?.customerBillAmount) -
                      (Number(data?.totals?.supplierAmount) +
                        Number(data?.totals?.expenseAmount) +
                        Number(data?.totals?.outSidefuelAmount) +
                        Number(data?.totals?.inSidefuelAmount))}
                  </span>
                </div>
              </div>
            </div>
          </Section>

          {/* Footer */}
          <div className="flex justify-between border-t pt-4 text-sm text-gray-500">
            <span>{t("createdBy")}: {data?.crBy}</span>
            <span>{formatDate(data?.created_at)}</span>
          </div>
        </div>

        <ViewPrint data={data} />
      </div>
    </>
  );
}

/* ── Helper Components ── */

function Info({ label, value }) {
  return (
    <div>
      <p className="text-sm text-gray-600 dark:text-gray-200 md:text-base">
        {label}
      </p>
      <p className="text-sm text-gray-900 dark:text-white md:font-medium">
        {value || "-"}
      </p>
    </div>
  );
}

function Section({ title, children }) {
  return (
    <div className="space-y-3">
      <h3 className="border-b border-gray-500 pb-1 text-sm font-semibold uppercase">
        {title}
      </h3>
      <div className="w-full overflow-x-auto">{children}</div>
    </div>
  );
}

function Th({ children, className = "" }) {
  return <th className={`px-2 py-1.5 text-left ${className}`}>{children}</th>;
}

function Td({ children, className = "", ...props }) {
  return (
    <td
      {...props}
      className={`px-2 py-1.5 text-gray-900 dark:text-white ${className}`.trim()}
    >
      {children}
    </td>
  );
}

function StatusBadge({ status }) {
  const styles = {
    approved:
      "bg-green-100 text-green-700 dark:bg-green-900/50 dark:text-green-300",
    rejected: "bg-red-100 text-red-700 dark:bg-red-900/50 dark:text-red-300",
    pending:
      "bg-yellow-100 text-yellow-700 dark:bg-yellow-900/50 dark:text-yellow-300",
  };

  return (
    <span
      className={`inline-block rounded-full px-2 py-0.5 text-[10px] font-medium capitalize ${
        styles[status] ?? styles.pending
      }`}
    >
      {status ?? "pending"}
    </span>
  );
}

function formatDate(date) {
  if (!date) return "-";
  return new Date(date).toLocaleString();
}
