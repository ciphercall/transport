import {
  TABLE,
  THEAD,
  HTR,
  TH,
  TBODY,
  BTR,
  TD,
} from "@/components/ui/newTable/TableUi.jsx";
import dayjs from "dayjs";
import { CheckBadgeIcon } from "@heroicons/react/24/solid";
import SupplierModal from "@/pages/Trips/model/SupplierModal.jsx";
import ClientModal from "@/pages/Trips/model/ClientModal.jsx";
import ExpenseModal from "@/pages/Trips/model/ExpenseModal.jsx";
import PrimaryModal from "@/pages/Trips/model/PrimaryModal.jsx";
import VehicleModal from "@/pages/Trips/model/VehicleModel.jsx";
import StatusColors from "@/utils/statusColors.js";
import clsx from "clsx";
import { useTranslation } from "react-i18next";

const columnsWidth = [
  "w-[23%]", // Primary info
  "w-[15%]", // Vehicle info
  "w-[15%]", // Supplier
  "w-[15%]", // Clients
  "w-[20%]", // Expense
  "w-[12%]", // Commission / Income
];

export default function TripInformationTable({
  data,
  setSelected,
  handleReload,
}) {
  const { t, i18n } = useTranslation();
  const columns = [
    t("tripInformationPage.primary_info"),
    t("tripInformationPage.vehicle_info"),
    t("tripInformationPage.supplier"),
    t("tripInformationPage.customers"),
    t("tripInformationPage.outside_expense"),
    t("tripInformationPage.commission_income"),
  ];

  return (
    <div className="overflow-x-auto rounded-lg border border-gray-200 shadow-sm dark:border-green-500">
      <TABLE className="w-[1200px] md:w-full md:table-fixed">
        <THEAD>
          <HTR>
            {columns.map((column, i) => (
              <TH key={i} className={columnsWidth[i]}>
                {column}
              </TH>
            ))}
          </HTR>
        </THEAD>
        <TBODY>
          {data?.map((item, i) => {
            const statusKey = item?.status?.toLowerCase();
            const statusStyle = StatusColors[statusKey] || StatusColors.default;

            const TC = Number(item?.totals?.customerBillAmount || 0);
            const TS = Number(item?.totals?.supplierAmount || 0);
            const TE = Number(item?.totals?.expenseAmount || 0);
            const TOSF = Number(item?.totals?.outSidefuelAmount || 0);
            const TIOF = Number(item?.totals?.inSidefuelAmount || 0);

            const expenses = item.expenses || [];
            const fuelExpenses = item.tripFuelDetails || [];
            const hasFuelExpenses = fuelExpenses.length > 0 || TOSF > 0;

            const ExpTotal = expenses.reduce(
              (sum, exp) => sum + Number(exp.amount || 0),
              0,
            );

            const FuelTotal = fuelExpenses.reduce(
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
              <BTR key={i}>
                {/* ---------------------Primary info--------------------- */}
                <TD className={`relative py-8 ${columnsWidth[0]}`}>
                  <div className="space-y-1 pt-4">
                    <p>
                      {t("tripInformationPage.created_by")}: {item?.crBy}
                    </p>
                    <p>
                      {t("tripInformationPage.approved_by")}: {item?.appBy}
                    </p>
                    <p>
                      {t("tripInformationPage.status")}:{" "}
                      <span
                        className={clsx(
                          "inline-flex items-center rounded px-2 py-1 text-sm font-medium capitalize",
                          statusStyle.bg,
                          statusStyle.text,
                          statusStyle.ring,
                        )}
                      >
                        {item?.status}
                      </span>
                    </p>
                    <p>
                      {t("tripInformationPage.code")}: {item?.tripCode}
                    </p>
                    <p className="text-wrap">
                      {t("tripInformationPage.trip_title")}: {item?.tripTitle}
                    </p>
                    <p>
                      {t("tripInformationPage.trip_type")}: {item?.tripType}
                    </p>
                    <p>
                      {t("tripInformationPage.challan_number")}: ৳{" "}
                      {item?.challanNumber}
                    </p>
                    <p>
                      {t("tripInformationPage.load_date")}:{" "}
                      {dayjs(item?.startDateTime).format("DD/MM/YYYY")}
                    </p>{" "}
                    <p className="flex flex-wrap gap-1">
                      {t("tripInformationPage.load")}:{" "}
                      {item?.loadPoints?.map((p) => (
                        <span
                          key={p.id}
                          className="mx-0.5 rounded border border-gray-200/20 bg-gray-200 px-2 py-0.5 capitalize text-gray-700 dark:bg-gray-700 dark:text-gray-200"
                        >
                          {i18n.resolvedLanguage === "bn" && p.area_name_bn ? p.area_name_bn : p.area_name_en}
                        </span>
                      ))}
                    </p>
                    <p>
                      {t("tripInformationPage.unload_date")}:{" "}
                      {dayjs(item?.unloadDateTime).format("DD/MM/YYYY")}
                    </p>
                    <p className="flex flex-wrap gap-1">
                      {t("tripInformationPage.unload")}:{" "}
                      {item?.unloadPoints?.map((p) => (
                        <span
                          key={p.id}
                          className="mx-0.5 rounded border border-gray-200/20 bg-green-200 px-2 py-0.5 capitalize text-gray-700 dark:bg-fuchsia-600/20 dark:text-gray-200"
                        >
                          {i18n.resolvedLanguage === "bn" && p.area_name_bn ? p.area_name_bn : p.area_name_en}
                        </span>
                      ))}
                    </p>
                    <p>
                      {t("tripInformationPage.note")}: {item?.note || "-"}
                    </p>
                  </div>
                  <PrimaryModal
                    setSelected={setSelected}
                    data={item}
                    handleReload={handleReload}
                    className="absolute right-2 top-2"
                  />
                </TD>

                {/*/!* ---------------------Vehicle info--------------------- *!/*/}
                <TD className={`relative space-y-1 py-8 ${columnsWidth[1]}`}>
                  <p className="flex items-center gap-2 text-wrap font-bold text-amber-500">
                    {t("tripInformationPage.vehicle_no")}:{" "}
                    {item?.vehicle?.vehicle.tVehicleNo || "-"} (
                    {item?.vehicle?.vehicle.numberPlate || "-"})
                    {item?.vehicle?.vehicleArrangement === "ownVehicle" && (
                      <CheckBadgeIcon className="h-5 w-5 text-green-500" />
                    )}
                  </p>
                  <p>
                    {t("tripInformationPage.suspense_amount")}:{" "}
                    {Number(item?.tripSuspensAmount)}
                  </p>
                  <p>
                    {" "}
                    {t("tripInformationPage.tank_capacity")}:{" "}
                    {Number(item?.vehicle.tank_capacity)}{" "}
                    <span className="font-bold text-green-500">
                      ({Number(item?.vehicle.tank_capacity)})
                    </span>
                    {"L"}
                  </p>
                  <p className="text-wrap">
                    {" "}
                    {t("tripInformationPage.driver")}:{" "}
                    {item?.vehicle?.driver.employeeName || "-"}{" "}
                  </p>
                  <p className="text-wrap">
                    {" "}
                    {t("tripInformationPage.helper")}:{" "}
                    {item?.vehicle?.helper.employeeName || "-"}{" "}
                  </p>
                  <p>
                    {" "}
                    {t("tripInformationPage.odometer_start")}:{" "}
                    {Number(item?.vehicle?.odometerStart)}km
                  </p>
                  <p>
                    {t("tripInformationPage.odometer_end")}:{" "}
                    {Number(item?.vehicle?.odometerEnd)}km
                  </p>
                  <p>
                    {t("tripInformationPage.total_kilo")}: {totalKilo}km
                  </p>
                  <p>
                    {t("tripInformationPage.total_fuel")}: {totalFuel} L
                  </p>
                  <p>
                    {t("tripInformationPage.per_liter")}: {perLiter}km
                  </p>
                  <p className="text-wrap">
                    {t("tripInformationPage.standard_kmpl")}:{" "}
                    {kmplInfo
                      .map((f) => `${f.fuel_type}- ${f.standard_kmpl}km`)
                      .join(", ")}
                  </p>

                  <VehicleModal
                    className="absolute right-2 top-2"
                    data={item}
                    handleReload={handleReload}
                  />
                </TD>

                {/*/!* ---------------------Supplier--------------------- *!/*/}
                <TD className={`relative py-6 ${columnsWidth[2]}`}>
                  <div className="space-y-1 pt-4">
                    <p className="pb-2 text-gray-700 dark:text-gray-200">
                      <span className="text-wrap font-semibold text-gray-900 dark:text-gray-200">
                        {item.suppliers[0]?.supplier?.tradeName}
                      </span>
                      <span className="ml-2 text-sm font-semibold text-gray-900 dark:text-gray-200">
                        {item.suppliers[0]?.supplier?.phone}
                      </span>{" "}
                    </p>
                    {item.suppliers.map((data, i) => (
                      <div key={i} className="">
                        <div className="flex justify-between text-sm text-gray-700 dark:text-gray-200">
                          <span>{data.accountLedgerName.name}</span>
                          <span className="font-semibold text-emerald-600">
                            ৳ {Number(data.amount).toLocaleString()}
                          </span>
                        </div>
                      </div>
                    ))}
                  </div>

                  {/* TOTAL */}
                  <div className="mt-4 flex justify-between border-t-2 border-gray-300 pt-3 text-sm">
                    <span className="font-semibold text-gray-800 dark:text-gray-100">
                      {t("tripInformationPage.total")}
                    </span>
                    <span className="font-bold text-blue-600">
                      ৳{" "}
                      {item.suppliers
                        .reduce((sum, s) => sum + Number(s.amount || 0), 0)
                        .toLocaleString()}
                    </span>
                  </div>

                  <SupplierModal
                    data={item}
                    className="absolute right-2 top-2"
                    handleReload={handleReload}
                  />
                </TD>

                {/*/!* ---------------------Customer--------------------- *!/*/}
                <TD className={`relative py-8 ${columnsWidth[3]}`}>
                  <div className="pt-4">
                    {item?.clients.map((data) => (
                      <div className="mb-4 border-b-4 border-double border-gray-300">
                        <p className="font-semibold text-gray-800 dark:text-gray-100">
                          <span className="text-wrap font-normal">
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
                        <div className="mt-1 text-gray-700 dark:text-gray-200">
                          {data?.ClientBill?.map((bill, j) => (
                            <p
                              key={j}
                              className="flex justify-between text-gray-700 dark:text-gray-200"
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
                      <span className="font-semibold text-gray-800 dark:text-gray-100">
                        {t("tripInformationPage.total")}
                      </span>
                      <span className="font-bold text-blue-600">
                        ৳{" "}
                        {item?.customer?.customerBillSummary?.totalAmount.toLocaleString()}
                      </span>
                    </div>

                    <ClientModal
                      data={item}
                      handleReload={handleReload}
                      className="absolute right-2 top-2"
                    />
                  </div>
                </TD>

                {/* --------------------- Expenses --------------------- */}
                <TD className={`relative py-4 ${columnsWidth[4]}`}>
                  <div className="space-y-1 pt-6 text-sm">
                    {expenses.length > 0 || hasFuelExpenses ? (
                      <>
                        {/* Expense list */}
                        {expenses.map((expense) => (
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

                        {hasFuelExpenses && <div className="flex justify-between pb-1 last:border-0">
                          <span className="truncate capitalize">
                            {t("tripInformationPage.outside_fuel")} (
                            {item?.totals?.outSidefuelQty})
                          </span>
                          <span className="font-medium">
                            ৳{item?.totals?.outSidefuelAmount}
                          </span>
                        </div>}

                        {/* TOTAL */}
                        <div className="mt-4 flex justify-between border-t-2 border-gray-300 pt-3 text-sm">
                          <span className="font-semibold text-gray-800 dark:text-gray-100">
                            {t("tripInformationPage.outside_expense")}
                          </span>
                          <span className="font-bold text-blue-600">
                            ৳ {(ExpTotal + FuelTotal).toLocaleString()}
                          </span>
                        </div>

                        {/*  Less tripSuspensAmount */}
                        <div className="mt-4 flex justify-between text-sm">
                          <span className="font-semibold text-gray-800 dark:text-gray-100">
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
                            {(
                              ExpTotal +
                              FuelTotal -
                              Number(item.tripSuspensAmount || 0)
                            ).toLocaleString()}
                          </span>
                        </div>
                      </>
                    ) : (
                      <span className="text-gray-400">
                        {t("tripInformationPage.no_expenses")}
                      </span>
                    )}
                  </div>

                  {/* Expense modal button */}
                  <ExpenseModal
                    data={item}
                    handleReload={handleReload}
                    className="absolute right-2 top-2"
                  />
                </TD>

                {/*/!* ---------------------Commission / Deposit--------------------- *!/*/}
                <TD className={`relative py-4 ${columnsWidth[5]}`}>
                  <div className="space-y-2 pt-4">
                    <div class="space-y-2 border-b border-gray-300/50 pb-1">
                      <p className="flex justify-between">
                        <span className="text-gray-600 dark:text-gray-200">
                          T.C
                        </span>
                        <span className="font-medium">
                          ৳{TC.toLocaleString()}
                        </span>
                      </p>

                      <p className="flex justify-between">
                        <span className="text-gray-600 dark:text-gray-200">
                          T.S
                        </span>
                        <span className="font-medium">
                          ৳{TS.toLocaleString()}
                        </span>
                      </p>
                    </div>

                    <div class="space-y-2">
                      <p className="flex justify-between">
                        <span className="text-gray-600 dark:text-gray-200">
                          {t("tripInformationPage.total")}
                        </span>
                        <span className="font-medium">
                          ৳{(TC - TS).toLocaleString()}
                        </span>
                      </p>
                      <p className="flex justify-between">
                        <span className="text-gray-600 dark:text-gray-200">
                          {t("tripInformationPage.outside_expense")}
                        </span>
                        <span className="font-medium">
                          ৳{(ExpTotal + FuelTotal).toLocaleString()}
                        </span>
                      </p>
                      <p className="flex justify-between">
                        <span className="text-gray-600 dark:text-gray-200">
                          {t("tripInformationPage.inside_expense")}[
                          {item?.totals?.insideSidefuelQty} L]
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
                      <span>৳{Number(profit).toLocaleString()}</span>
                    </p>
                  </div>
                </TD>
              </BTR>
            );
          })}
        </TBODY>
      </TABLE>
    </div>
  );
}
