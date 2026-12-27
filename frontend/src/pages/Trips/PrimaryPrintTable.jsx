import dayjs from "dayjs";
import { CheckBadgeIcon } from "@heroicons/react/24/solid";
import clsx from "clsx";
import HeaderCom from "@/components/printing/HeaderCom.jsx";
import { formatDate } from "@/utils/date.js";
import { useTranslation } from "react-i18next";

export default function PrimaryPrintTable({ data, searchFormData }) {
  const { t } = useTranslation();
  const columns = [
    t("tripInformationPage.primary_info"), t("tripInformationPage.vehicle_info"),
    t("tripInformationPage.supplier"), t("tripInformationPage.customers"),
    t("tripInformationPage.outside_expense"), t("tripInformationPage.commission_income"),
  ];
  const grandTotals = data?.reduce(
    (acc, item) => {
      const TC = Number(item?.totals?.customerBillAmount || 0);
      const TS = Number(item?.totals?.supplierAmount || 0);
      const TE = Number(item?.totals?.expenseAmount || 0);
      const TOSF = Number(item?.totals?.outSidefuelAmount || 0);
      const TIOF = Number(item?.totals?.inSidefuelAmount || 0);

      acc.TC += TC;
      acc.TS += TS;
      acc.TE += TE;
      acc.TOSF += TOSF;
      acc.TIOF += TIOF;

      return acc;
    },
    { TC: 0, TS: 0, TE: 0, TOSF: 0, TIOF: 0 },
  );

  const grandProfit = grandTotals.TC - grandTotals.TS - grandTotals.TE - grandTotals.TOSF - grandTotals.TIOF;

  return (
    <div className="overflow-x-auto rounded-lg shadow-sm">
      <div className="hidden bg-white print:block">
        <HeaderCom />
      </div>
      <div className="flex flex-wrap gap-2 bg-white p-2 print:p-0">
        <p className="text-sm font-semibold text-gray-600">
          {searchFormData?.tripName && (
            <span>{t("tripInformationPage.trip_title")}: {searchFormData.tripName},</span>
          )}
        </p>
        <p className="text-sm font-semibold text-gray-600">
          {searchFormData?.status && (
            <span>{t("tripInformationPage.status")}: {searchFormData.status}, </span>
          )}
        </p>
        <p className="text-sm font-semibold text-gray-600">
          {searchFormData?.vehicleName && (
            <span>{t("tripInformationPage.vehicle")}: {searchFormData.vehicleName},</span>
          )}
        </p>
        <p className="text-sm font-semibold text-gray-600">
          {searchFormData?.customerName && (
            <span>{t("tripInformationPage.customer")}: {searchFormData.customerName},</span>
          )}
        </p>
        <p className="text-sm font-semibold text-gray-600">
          {searchFormData?.supplierName && (
            <span>{t("tripInformationPage.supplier")}: {searchFormData.supplierName},</span>
          )}
        </p>
        <p className="text-sm font-semibold text-gray-600">
          {searchFormData?.driverName && (
            <span>{t("tripInformationPage.driver")}: {searchFormData.driverName},</span>
          )}
        </p>
        <p className="text-sm font-semibold text-gray-600">
          {searchFormData?.startDate && (
            <span>{t("tripInformationPage.start_date")}: {formatDate(searchFormData.startDate)},</span>
          )}
        </p>
        <p className="text-sm font-semibold text-gray-600">
          {searchFormData?.endDate && (
            <span>{t("tripInformationPage.end_date")}: {formatDate(searchFormData.endDate)},</span>
          )}
        </p>
      </div>
      <table className="min-w-full divide-y divide-gray-300 border border-gray-300">
        <thead className="bg-gray-100">
          <tr>
            {columns.map((column, i) => (
              <th
                key={i}
                className="border border-gray-300 px-2 py-1 text-left text-sm uppercase font-semibold tracking-wider text-gray-950"
              >
                {column}
              </th>
            ))}
          </tr>
        </thead>

        <tbody className="bg-white">
          {data?.map((item, i) => {
            const TC = Number(item?.totals?.customerBillAmount || 0);
            const TS = Number(item?.totals?.supplierAmount || 0);
            const TE = Number(item?.totals?.expenseAmount || 0);
            const TOSF = Number(item?.totals?.outSidefuelAmount || 0);
            const TIOF = Number(item?.totals?.inSidefuelAmount || 0);

            const ExpTotal = item.expenses.reduce(
              (sum, exp) => sum + Number(exp.amount || 0),
              0,
            );

            const FuelTotal = item?.tripFuelDetails.reduce(
              (sum, exp) => sum + Number(exp.total_amount || 0),
              0,
            );

            const totalKilo =
              (item?.vehicle?.odometerEnd || 0) -
              (item?.vehicle?.odometerStart || 0);

            const totalFuel =
              (item?.totals?.insideSidefuelQty || 0) +
              (item?.totals?.outSidefuelQty || 0);

            const perLiter =
              totalFuel > 0 ? (totalKilo / totalFuel).toFixed(2) : 0;

            const profit = TC - TS - (TE + TOSF + TIOF);

            const kmplInfo =
              item?.vehicle?.kmplInfo?.flatMap((k) => k?.fuelInfo || []) || [];

            return (
              <tr key={i}>
                {/* Primary Info */}
                <td className="border border-gray-300 px-2 py-2 text-sm text-gray-800">
                  <div>
                    <p>{t("tripInformationPage.id")}: {item?.id}</p>
                    <p>{t("tripInformationPage.status")}: {item?.status}</p>
                    <p>{t("tripInformationPage.code")}: {item?.tripCode}</p>
                    <p className="text-wrap">{t("tripInformationPage.trip_title")}: {item?.tripTitle}</p>
                    <p>{t("tripInformationPage.trip_type")}: {item?.tripType}</p>
                    <p>{t("tripInformationPage.challan_number")}: {item?.challanNumber}</p>
                    <p>
                      {t("tripInformationPage.load")}: {dayjs(item?.startDateTime).format("DD/MM/YYYY")}
                    </p>
                    <p>
                      {t("tripInformationPage.unload")}: {dayjs(item?.unloadDateTime).format("DD/MM/YYYY")}
                    </p>
                    <p>
                      {t("tripInformationPage.note")}: {item?.note || "-"}
                    </p>
                  </div>
                </td>

                {/* Vehicle Info */}
                <td className="border border-gray-300 px-2 py-2 text-sm text-gray-800">
                  <p className="flex items-center gap-2 text-wrap font-bold text-amber-500">
                    {t("tripInformationPage.vehicle_no")}: {item?.vehicle?.vehicle.tVehicleNo || "-"} (
                    {item?.vehicle?.vehicle.numberPlate || "-"})
                    {item?.vehicle?.vehicleArrangement === "ownVehicle" && (
                      <CheckBadgeIcon className="h-5 w-5 text-green-500" />
                    )}
                  </p>
                  <p>{t("tripInformationPage.suspense_amount")}: {Number(item?.tripSuspensAmount)}</p>
                  <p>
                    {" "}
                    {t("tripInformationPage.tank_capacity")}: {Number(item?.vehicle.tank_capacity)}{" "}
                    <span className="font-bold text-green-500">
                      ({Number(item?.vehicle.tank_capacity)})
                    </span>{" "}
                  </p>
                  <p className="text-wrap">
                    {" "}
                    {t("tripInformationPage.driver")}: {item?.vehicle?.driver.employeeName || "-"}{" "}
                  </p>
                  <p className="text-wrap">
                    {" "}
                    {t("tripInformationPage.helper")}: {item?.vehicle?.helper.employeeName || "-"}{" "}
                  </p>
                  <p>
                    {" "}
                    {t("tripInformationPage.odometer_start")}: {Number(item?.vehicle?.odometerStart)}
                    {"km"}
                  </p>
                  <p>{t("tripInformationPage.odometer_end")}: {Number(item?.vehicle?.odometerEnd)}km</p>
                  <p>
                    {" "}
                    {t("tripInformationPage.total_kilo")}:{" "}
                    {item?.vehicle?.odometerEnd - item?.vehicle?.odometerStart}
                    {"km"}
                  </p>
                  <p>
                    {" "}
                    {t("tripInformationPage.total_fuel")}:{" "}
                    {item?.totals?.insideSidefuelQty +
                      item?.totals?.outSidefuelQty}
                    L
                  </p>

                  <p>
                    {t("tripInformationPage.per_liter")}: {perLiter}km
                  </p>
                  <p className="text-wrap">{t("tripInformationPage.standard_kmpl")}: {
                    kmplInfo
                      .map((f) => `${f.fuel_type}- ${f.standard_kmpl}km`)
                      .join(", ")
                  }</p>
                </td>

                {/* Supplier */}
                <td className="border border-gray-300 p-2 text-sm text-gray-800">
                  <div className="space-y-1">
                    <p className="pb-2 text-gray-700">
                      <span className="text-wrap font-semibold text-gray-900">
                        {item.suppliers[0]?.supplier?.tradeName}
                      </span>
                      <span className="ml-2 text-sm font-semibold text-gray-900">
                        {item.suppliers[0]?.supplier?.phone}
                      </span>{" "}
                    </p>
                    {item.suppliers.map((data, i) => (
                      <div key={i} className="">
                        <div className="flex justify-between text-sm text-gray-700">
                          <span>{data.accountLedgerName.name}</span>
                          <span className="font-semibold text-gray-800">
                            ৳ {Number(data.amount).toLocaleString()}
                          </span>
                        </div>
                      </div>
                    ))}
                  </div>

                  {/* TOTAL */}
                  <div className="mt-4 flex justify-between border-t-2 border-gray-300 pt-3 text-sm">
                    <span className="font-semibold text-gray-800">{t("tripInformationPage.total")}</span>
                    <span className="font-bold text-gray-800">
                      ৳{" "}
                      {item.suppliers
                        .reduce((sum, s) => sum + Number(s.amount || 0), 0)
                        .toLocaleString()}
                    </span>
                  </div>
                </td>

                {/* Customers */}
                <td className="border border-gray-300 p-2 text-sm text-gray-800">
                  {item?.clients.map((data) => (
                    <div className="mb-4 border-b-4 border-double border-gray-300">
                      <p className="font-bold text-gray-800">
                        <span className="text-wrap">
                          {data?.referenceName}-
                        </span>
                        <span className="font-normal">
                          {data?.referencePhone}
                        </span>
                        <span className="font-normal capitalize">
                          {" "}
                          ({data?.tripType})
                        </span>
                      </p>
                      <div className="mt-1 text-gray-700">
                        {data?.ClientBill?.map((bill, j) => (
                          <p
                            key={j}
                            className="flex justify-between text-gray-700"
                          >
                            <span>{bill.head_name}</span>
                            <span>{bill.amount.toLocaleString()}</span>
                          </p>
                        ))}
                      </div>
                    </div>
                  ))}

                  {/* TOTAL */}
                  <div className="flex justify-between border-gray-300 text-sm">
                    <span className="font-semibold text-gray-800">{t("tripInformationPage.total")}</span>
                    <span className="font-bold text-gray-800">
                      ৳ {item?.customer?.customerBillSummary?.totalAmount}
                    </span>
                  </div>
                </td>

                {/* Expenses */}
                <td className="border border-gray-300 p-2 text-sm text-gray-800">
                  <div className="space-y-1 text-sm">
                    {item.expenses && item.expenses.length > 0 ? (
                      <>
                        {/* Expense list */}
                        {item.expenses.map((expense) => (
                          <div
                            key={expense.id}
                            className="flex justify-between pb-1 last:border-0"
                          >
                            <span className="truncate text-wrap">
                              {expense.accountLedgerName?.name}
                            </span>
                            <span className="font-medium">
                              ৳{expense.amount}
                            </span>
                          </div>
                        ))}

                        <div className="flex justify-between pb-1 last:border-0">
                          <span className="truncate capitalize">
                            {t("tripInformationPage.outside_fuel")} ({item?.totals?.outSidefuelQty})
                          </span>
                          <span className="font-medium">
                            ৳{item?.totals?.outSidefuelAmount}
                          </span>
                        </div>

                        {/* TOTAL */}
                        <div className="mt-4 flex justify-between border-t-2 border-gray-300 pt-3 text-sm">
                          <span className="font-semibold text-gray-800">
                            {t("tripInformationPage.outside_expense")}
                          </span>
                          <span className="font-bold text-blue-600">
                            ৳ {ExpTotal + FuelTotal}
                          </span>
                        </div>

                        {/*  Less tripSuspensAmount */}
                        <div className="mt-4 flex justify-between text-sm">
                          <span className="font-semibold text-gray-800">
                            {t("tripInformationPage.suspense_amount")}
                          </span>
                          <span className="font-bold text-blue-600">
                            ৳{Number(item.tripSuspensAmount)}
                          </span>
                        </div>

                        {/* Grand TOTAL */}
                        <div className="mt-4 flex justify-between border-t-2 border-gray-300 pt-3 text-sm">
                          <span
                            className={clsx(
                              "font-bold",
                              ExpTotal + FuelTotal >
                                Number(item.tripSuspensAmount || 0)
                                ? "text-red-600"
                                : "text-blue-600",
                            )}
                          >
                            {t("tripInformationPage.grand_total")}
                          </span>

                          <span
                            className={clsx(
                              "font-bold",
                              ExpTotal + FuelTotal >
                                Number(item.tripSuspensAmount || 0)
                                ? "text-red-600"
                                : "text-blue-600",
                            )}
                          >
                            ৳{" "}
                            {ExpTotal +
                              FuelTotal -
                              Number(item.tripSuspensAmount || 0)}
                          </span>
                        </div>
                      </>
                    ) : (
                      <span className="text-gray-400">{t("tripInformationPage.no_expenses")}</span>
                    )}
                  </div>
                </td>

                {/* Commission / Deposit */}
                <td className="border border-gray-300 p-2 text-sm text-gray-800">
                  <div className="space-y-2">
                    <div className="space-y-2 border-b border-gray-300/50 pb-1">
                      <p className="flex justify-between">
                        <span className="text-gray-600">{t("tripInformationPage.total_customer_short")}</span>
                        <span className="font-medium">
                          ৳{TC.toLocaleString()}
                        </span>
                      </p>

                      <p className="flex justify-between">
                        <span className="text-gray-600">{t("tripInformationPage.total_supplier_short")}</span>
                        <span className="font-medium">
                          ৳{TS.toLocaleString()}
                        </span>
                      </p>
                    </div>

                    <div className="space-y-2">
                      <p className="flex justify-between">
                        <span className="text-gray-600">{t("tripInformationPage.total")}</span>
                        <span className="font-medium">
                          ৳{(TC - TS).toLocaleString()}
                        </span>
                      </p>
                      <p className="flex justify-between">
                        <span className="text-gray-600">{t("tripInformationPage.outside_expense")}</span>
                        <span className="font-medium">
                          ৳{(ExpTotal + FuelTotal).toLocaleString()}
                        </span>
                      </p>
                      <p className="flex justify-between">
                        <span className="text-gray-600">
                          {t("tripInformationPage.inside_expense")} [{item?.totals?.insideSidefuelQty} L]
                        </span>
                        <span className="font-medium">
                          ৳{TIOF.toLocaleString()}
                        </span>
                      </p>
                    </div>

                    <hr className="border border-gray-300 dark:border-gray-500" />

                    <p
                      className={clsx(
                        "flex justify-between font-semibold",
                        profit >= 0
                          ? "text-green-600 dark:text-green-400"
                          : "text-red-600 dark:text-red-400",
                      )}
                    >
                      <span>{t("tripInformationPage.profit")}</span>
                      <span>৳{profit.toLocaleString()}</span>
                    </p>
                  </div>
                </td>
              </tr>
            );
          })}
        </tbody>
      </table>

      <div className="mt-6 overflow-x-auto rounded-lg border border-gray-300 bg-gray-50">
        <table className="min-w-full">
          <tbody>
            <tr className="bg-gray-100">
              <td
                colSpan={5}
                className="border border-gray-300 px-4 py-3 text-right font-semibold text-gray-700"
              >
                {t("tripInformationPage.grand_total")}
              </td>

              <td className="border border-gray-300 px-4 py-3">
                <div className="space-y-2 rounded-md bg-white p-3 text-sm shadow-sm">
                  <p className="flex justify-between">
                    <span className="text-gray-800">{t("tripInformationPage.total_customer_amount")}</span>
                    <span className="font-medium text-gray-900">
                      ৳ {grandTotals.TC.toLocaleString()}
                    </span>
                  </p>

                  <p className="flex justify-between">
                    <span className="text-gray-800">{t("tripInformationPage.total_supplier_amount")}</span>
                    <span className="font-medium text-gray-900">
                      ৳ {grandTotals.TS.toLocaleString()}
                    </span>
                  </p>

                  <p className="flex justify-between">
                    <span className="text-gray-800">{t("tripInformationPage.total_expense_amount")}</span>
                    <span className="font-medium text-gray-900">
                      ৳ {grandTotals.TE.toLocaleString()}
                    </span>
                  </p>

                  <p className="flex justify-between">
                    <span className="text-gray-800">{t("tripInformationPage.outside_fuel_amount")}</span>
                    <span className="font-medium text-gray-900">
                      ৳ {grandTotals.TOSF.toLocaleString()}
                    </span>
                  </p>

                  <p className="flex justify-between">
                    <span className="text-gray-800">{t("tripInformationPage.inside_fuel_amount")}</span>
                    <span className="font-medium text-gray-900">
                      ৳ {grandTotals.TIOF.toLocaleString()}
                    </span>
                  </p>

                  <hr className="border-dashed border-gray-300" />

                  <p
                    className={clsx(
                      "flex justify-between font-semibold",
                      grandProfit >= 0 ? "text-green-600" : "text-red-600",
                    )}
                  >
                    <span>{t("tripInformationPage.total_profit")}</span>
                    <span>৳ {Number(grandProfit).toLocaleString()}</span>
                  </p>
                </div>
              </td>
            </tr>
          </tbody>
        </table>
      </div>
    </div>
  );
}
