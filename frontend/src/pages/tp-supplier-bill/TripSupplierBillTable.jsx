import {
  TABLE,
  TBODY,
  HTR,
  THEAD,
  TH,
  TD,
  BTR,
} from "@/components/ui/newTable/TableUi";
import clsx from "clsx";
import SimpleMenu from "../Trips/model/Menu";
import { CheckIcon, EllipsisVerticalIcon } from "@heroicons/react/16/solid";
import { useState } from "react";
import StatusUpdateFrom from "@/components/common/StatusUpdateFrom.jsx";
import { toast } from "react-toastify";
import permissions from "@/constant/permissions.js";
import Renderer from "@/components/ui/authorization/Renderer.jsx";
import statusColors from "@/utils/statusColors.js";
import { CheckBadgeIcon } from "@heroicons/react/24/solid";
import { formatDate } from "@/utils/date.js";
import { useTranslation } from "react-i18next";

// Columns — "Trip" column removed (trip is now the group header)
// Column widths — index 0 = action, then match dataColumns order
const widths = [
  "w-[5%]", // Action (menu / check)
  "w-[8%]", // Status
  "w-[5%]", // ID
  "w-[18%]", // Customer
  "w-[11%]", // Head
  "w-[9%]", // Date
  "w-[10%]", // Voucher No
  "w-[9%]", // Amount
  "w-[12%]", // Note
  "w-[13%]", // Auth
];

const tripGroupColors = [
  "bg-green-100 dark:bg-green-900/50",
  "bg-yellow-100 dark:bg-yellow-900/30",
  "bg-blue-100 dark:bg-blue-900/30",
  "bg-purple-200 dark:bg-purple-800/30",
  "bg-pink-100 dark:bg-pink-500/30",
  "bg-emerald-200 dark:bg-emerald-900/30",
];

export default function TripSupplierBillTable({
  data,
  handleAction,
  actions = [],
  tripSupplierBillService,
  statusOptions,
  handleReload,
  print,
}) {
  const { t } = useTranslation();
  const dataColumns = [
    t("tripSupplierBills.status"),
    t("tripSupplierBills.customer"),
    t("tripSupplierBills.head"),
    t("tripSupplierBills.date"),
    t("tripSupplierBills.voucher_no"),
    t("tripSupplierBills.amount"),
    t("tripSupplierBills.note"),
    t("tripSupplierBills.authorization"),
  ];
  const [permission, setPermission] = useState("");
  const [openModel, setOpenModel] = useState(false);
  const [selectedItems, setSelectedItems] = useState([]);
  const canMultiAction = Boolean(permissions?.tripCustomerBill?.multi);

  // ── Group data by trip id ──────────────────────────────────────────────────
  const groupedData = (data ?? []).reduce((acc, item) => {
    const tripId = item.trip?.id ?? "no-trip";
    if (!acc[tripId]) {
      acc[tripId] = { trip: item.trip, items: [] };
    }
    acc[tripId].items.push(item);
    return acc;
  }, {});

  // ── Multi-select helpers ───────────────────────────────────────────────────
  const handleOpenModel = () => {
    if (selectedItems.length > 0) {
      setOpenModel(true);
      setPermission("multi");
    } else {
      toast.error(t("tripSupplierBills.select_one"));
    }
  };

  const handleCloseModel = () => {
    setOpenModel(false);
    setPermission("");
  };

  const toggleRowSelect = (item) => {
    const itemToSelect = { id: item.id, status: item.status || "default" };
    setSelectedItems((prev) => {
      const exists = prev.find((i) => i.id === item.id);
      return exists
        ? prev.filter((i) => i.id !== item.id)
        : [...prev, itemToSelect];
    });
  };

  const isSelected = (id) => selectedItems.some((i) => i.id === id);

  // ── Total amount ───────────────────────────────────────────────────────────
  const totalAmount = (data ?? []).reduce(
    (sum, item) => sum + (parseFloat(item.amount) || 0),
    0,
  );

  console.log("data", data);

  return (
    <div className="overflow-x-auto rounded-md border border-slate-300 dark:border-slate-700">
      <TABLE>
        {/* ── Header ── */}
        <THEAD>
          <HTR>
            {/* Multi-action trigger */}
            <TH className={`${widths[0]} text-center text-sm`}>
              <Renderer
                permissions={
                  permissions.tripCustomerBill?.multi
                    ? [permissions.tripCustomerBill.multi]
                    : []
                }
              >
                <EllipsisVerticalIcon
                  onClick={handleOpenModel}
                  className="mx-auto h-6 w-6 cursor-pointer text-amber-500"
                />
              </Renderer>
            </TH>

            {dataColumns.map((column, i) => (
              <TH key={i} className={`${widths[i + 1]} text-center text-sm`}>
                {column}
              </TH>
            ))}
          </HTR>
        </THEAD>

        {/* ── Body ── */}
        <TBODY>
          {Object.keys(groupedData).length > 0 ? (
            Object.values(groupedData)
              .reverse()
              .map(({ trip, items }, index) => {
                const groupColor =
                  tripGroupColors[index % tripGroupColors.length];

                // ✅ Calculate total for this trip
                const tripTotal = items.reduce(
                  (sum, item) => sum + (parseFloat(item.amount) || 0),
                  0,
                );

                return (
                  <>
                    {/* ── Trip group header ── */}
                    <tr
                      key={`trip-group-${trip?.id}`}
                      className={clsx(
                        "border-t-2 border-slate-300 dark:border-slate-600",
                        groupColor,
                      )}
                    >
                      <td
                        colSpan={dataColumns.length + 1}
                        className="px-3 py-2 text-lg"
                      >
                        <div className="flex flex-wrap items-center gap-2">
                          {/* Trip title */}
                          <span className="font-semibold text-slate-700 dark:text-slate-200">
                            {t("tripSupplierBills.trip")}: [{trip?.trip_code}] —{" "}
                            {trip?.tripTitle || "—"}
                          </span>

                          {/* Vehicle badge */}
                          {trip?.vehicleNo && (
                            <span className="rounded bg-blue-50 px-2 py-0.5 text-sm font-medium text-blue-700 dark:bg-blue-900/30 dark:text-blue-300">
                              {trip.vehicleNo}{" "}
                              {trip?.vehicleArrangement === "ownVehicle" && (
                                <CheckBadgeIcon className="inline-block h-4 w-4 text-green-500" />
                              )}
                            </span>
                          )}

                          {/* Number plate badge */}
                          {trip?.numberPlate && (
                            <span className="rounded bg-slate-200 px-2 py-0.5 text-sm font-medium text-slate-600 dark:bg-slate-700 dark:text-slate-300">
                              {trip.numberPlate}
                            </span>
                          )}

                          {/* Driver */}
                          {trip?.driver && (
                            <>
                              <span className="rounded bg-emerald-50 px-2 py-0.5 text-sm font-medium capitalize text-emerald-700 dark:bg-emerald-900/30 dark:text-emerald-300">
                                {t("tripSupplierBills.driver_short")}:{" "}
                                {trip.driver?.employeeName} /{" "}
                                {t("tripSupplierBills.helper_short")}:{" "}
                                {trip.helper?.employeeName}
                              </span>
                            </>
                          )}

                          {/* Row count */}
                          <span className="ml-auto text-slate-400 dark:text-slate-500">
                            {items.length}{" "}
                            {t(
                              items.length === 1
                                ? "tripSupplierBills.bill"
                                : "tripSupplierBills.bills",
                            )}
                          </span>

                          {/* ✅ Total Trip Bill */}
                          <span className="rounded bg-white/70 px-3 py-1 text-sm font-semibold text-slate-700 shadow-sm dark:bg-slate-900/40 dark:text-slate-200">
                            {t("tripSupplierBills.total")}:{" "}
                            {tripTotal.toLocaleString("en-US", {
                              style: "currency",
                              currency: "BDT",
                              minimumFractionDigits: 2,
                            })}
                          </span>
                        </div>
                      </td>
                    </tr>

                    {/* ── Bill rows for this trip ── */}
                    {items.map((item) => {
                      const { bg, text, ring } =
                        statusColors[item.status?.toLowerCase()] ||
                        statusColors.default;

                      return (
                        <BTR
                          key={item.id}
                          onClick={() => toggleRowSelect(item)}
                          className={clsx(
                            "cursor-pointer transition",
                            isSelected(item.id)
                              ? "bg-green-50 dark:bg-amber-500/20"
                              : groupColor,
                          )}
                        >
                          {/* ── Action cell ── */}
                          <TD className={clsx(widths[0], "text-center")}>
                            <div className="flex items-center justify-center">
                              {!isSelected(item.id) ? (
                                <div onClick={(e) => e.stopPropagation()}>
                                  <SimpleMenu
                                    actions={actions}
                                    handleAction={handleAction}
                                    id={item}
                                    DropClassName="left-0"
                                  />
                                </div>
                              ) : (
                                <div
                                  onClick={(e) => {
                                    e.stopPropagation();
                                    toggleRowSelect(item);
                                  }}
                                >
                                  <CheckIcon className="h-5 w-5 text-green-600" />
                                </div>
                              )}
                            </div>
                          </TD>

                          {/* ── Status ── */}
                          <TD className={`${widths[1]} text-center`}>
                            <span
                              className={clsx(
                                "inline-block rounded-full px-2 py-1 text-xs font-semibold capitalize",
                                bg,
                                text,
                                ring,
                              )}
                            >
                              {t(
                                `tripSupplierBills.${item.status?.toLowerCase()}`,
                                { defaultValue: item.status },
                              )}
                            </span>
                          </TD>

                          {/* ── Customer ── */}
                          <TD className={`${widths[3]} text-sm`}>
                            <div className="font-semibold text-slate-800 dark:text-slate-100">
                              {item.supplier?.tradeName} ({item.supplier?.phone}
                              )
                            </div>
                            <div className="text-xs text-slate-500">
                              {item.supplier?.dealerCode || "—"}
                            </div>
                          </TD>

                          {/* ── Head ── */}
                          <TD className={`${widths[4]} text-center text-sm`}>
                            {item.accountLedgerName?.name || "—"}
                          </TD>

                          {/* ── Date ── */}
                          <TD className={`${widths[5]} text-center text-sm`}>
                            {formatDate(item.date) || "—"}
                          </TD>

                          {/* ── Voucher No ── */}
                          <TD className={`${widths[6]} text-center text-sm`}>
                            {item.voucher_number || "—"}
                          </TD>

                          {/* ── Amount ── */}
                          <TD
                            className={`${widths[7]} text-right text-sm font-semibold`}
                          >
                            {parseFloat(item.amount)?.toLocaleString("en-US", {
                              minimumFractionDigits: 2,
                              maximumFractionDigits: 2,
                            }) || "0.00"}
                          </TD>

                          {/*── Note ── */}
                          {/*<TD className={`${widths[8]} text-sm`}>*/}
                          {/*  <p className="max-h-20 ">{item.note || "—"}</p>*/}
                          {/*</TD>*/}

                          <TD className={`${widths[8]} text-sm`}>
                            <p className="max-h-20 overflow-y-auto whitespace-pre-wrap break-words pr-1 scrollbar-thin">
                              {item.note || "—"}
                            </p>
                          </TD>

                          {/* ── Auth ── */}
                          <TD className={`${widths[9]} text-sm`}>
                            <div>{item.cr_by || "—"}</div>
                            <div className="text-xs text-slate-500">
                              {item.app_by || "—"}
                            </div>
                          </TD>
                        </BTR>
                      );
                    })}
                  </>
                );
              })
          ) : (
            <BTR>
              <TD
                colSpan={dataColumns.length + 1}
                className="py-6 text-center text-slate-400"
              >
                {t("tripSupplierBills.no_records")}
              </TD>
            </BTR>
          )}
        </TBODY>

        {/* ── Footer total ── */}
        <tfoot>
          <tr className="bg-gray-100 font-semibold dark:bg-gray-800">
            <td
              colSpan={dataColumns.length - 2}
              className="px-4 py-2 text-right text-sm"
            >
              {t("tripSupplierBills.total")}
            </td>
            <td className="px-4 py-2 text-right text-sm">
              {totalAmount.toLocaleString("en-US", {
                style: "currency",
                currency: "BDT",
                minimumFractionDigits: 2,
              })}
            </td>
            <td colSpan={2} />
          </tr>
        </tfoot>
      </TABLE>

      {/* ── Multi status update modal ── */}
      <StatusUpdateFrom
        openModel={openModel}
        handleCloseModel={handleCloseModel}
        permission={permission}
        setPermission={setPermission}
        service={tripSupplierBillService}
        statusOptions={statusOptions}
        handleReload={handleReload}
        multiSelect={selectedItems}
        setMultiSelect={setSelectedItems}
      />
    </div>
  );
}
