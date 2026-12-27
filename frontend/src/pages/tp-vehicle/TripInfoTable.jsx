import {
  TABLE,
  TBODY,
  HTR,
  THEAD,
  TH,
  TD,
  BTR,
} from "@/components/ui/newTable/TableUi";
import VehicleTripPieChart from "./VehicleTripPieChart";
import statusColors from "@/utils/statusColors";
import clsx from "clsx";
import { CheckBadgeIcon } from "@heroicons/react/24/outline";
import SimpleMenu from "../Trips/model/Menu";
import { useTranslation } from "react-i18next";

const columnKeys = [
  "chart",
  "status",
  "company_driver_helper",
  "vehicle",
  "number",
  "owner",
  "capacity",
  "fuel",
  "other",
  "total_fuel",
  "total_expense",
  "total_km",
  "notes",
  "action",
];

// Define responsive, balanced column widths
const widths = [
  "w-[6%]", // Chart
  "w-[5%]", // Status
  "w-[18%]", // Company & Driver & Helper
  "w-[12%]", // Vehicle
  "w-[12%]", // Number
  "w-[8%]", // Owner
  "w-[8%]", // Capacity
  "w-[8%]", // Fuel
  "w-[8%]", // Other
  "w-[8%]", // T-Fuel
  "w-[8%]", // T-Exp
  "w-[8%]", // T-KM
  "w-[8%]", // Notes
  "w-[5%]", // Action
];

export default function TripInfoTable({ data, handleAction, actions = [] }) {
  const { t } = useTranslation("translation", { keyPrefix: "vehicleInfoPage" });
  return (
    <div className="overflow-x-auto">
      <TABLE>
        <THEAD>
          <HTR>
            {columnKeys.map((column, i) => (
              <TH key={i} className={`${widths[i]} text-center text-sm`}>
                {t(column)}
              </TH>
            ))}
          </HTR>
        </THEAD>

        <TBODY>
          {data?.map((item) => {
            const { bg, text, ring } =
              statusColors[item.status?.toLowerCase()] || statusColors.default;

            return (
              <BTR key={item.id}>
                {/* Chart */}
                <TD className={`${widths[0]} text-center`}>
                  <VehicleTripPieChart
                    chartData={item?.vehicleTripFinancialSummary}
                    className="w-36"
                    vehicleId={item.id}
                  />
                </TD>

                {/* Status */}
                <TD className={`${widths[1]} text-center`}>
                  <span
                    className={clsx(
                      "inline-block rounded-full px-2 py-1 text-xs font-semibold capitalize",
                      bg,
                      text,
                      ring,
                    )}
                  >
                    {t(item.status, { defaultValue: item.status })}
                  </span>
                </TD>
                {/* Company */}
                <TD className={`${widths[2]} text-sm`}>
                  {/* {item.company?.nameEn || "—"} */}
                  <div>
                    {t("company")}: {item.company?.nameEn || "—"}
                  </div>
                  <div>
                    {t("driver")}: {item.driver?.employeeName || "—"}
                  </div>
                  <div>
                    {t("helper")}: {item.helper?.employeeName || "—"}
                  </div>
                </TD>

                {/* Vehicle */}
                <TD className={`${widths[3]} text-sm`}>
                  <div>
                    {t("vehicle_no")}: {item.tVehicleNo}
                  </div>
                  <div>
                    {t("rent")}: {item.rent}
                  </div>
                  <div>
                    {t("model_id")}: {item.vehicleModelId}
                  </div>
                  <div className="capitalize">
                    {t("size")}: {item.vehicleSize}
                  </div>
                  <div>
                    {t("cc")}: {item.vehicleCc}
                  </div>
                </TD>

                {/* Number */}
                <TD className={`${widths[4]} text-sm`}>
                  <div>
                    {t("plate")}: {item.numberPlate}
                  </div>
                  <div>
                    {t("reg")}: {item.regNo}
                  </div>
                  <div>
                    {t("chassis")}: {item.chassisNumber}
                  </div>
                  <div>
                    {t("engine")}: {item.engineNo}
                  </div>
                </TD>

                {/* Owner */}
                <TD className={`${widths[5]} text-center`}>
                  <div className="flex text-center capitalize">
                    {item.ownership === "owned" && (
                      <CheckBadgeIcon className="h-5 w-5 text-green-500" />
                    )}
                    <span>
                      {t(item.ownership, { defaultValue: item.ownership })}
                    </span>
                  </div>
                </TD>

                {/* Capacity */}
                <TD className={`${widths[6]} text-sm`}>
                  <div>
                    {item.capacity} {item.capacityUnit}
                  </div>
                  <div>
                    {t("type")}: {item.bodyType}
                  </div>
                </TD>

                {/* Fuel */}
                <TD className={`${widths[7]} text-sm`}>
                  <div>
                    {t("types")}: {item.fuelType?.join(", ")}
                  </div>
                  <div>
                    {t("tank")}: {item.fuelTankCapacity}
                  </div>
                  <div>
                    {t("details")}: {item.fuelTypeDetails || "N/A"}
                  </div>
                </TD>

                {/* Other */}
                <TD className={`${widths[8]} text-sm`}>
                  <div>
                    {t("odometer")}: {item.currentOdometer}
                  </div>
                  <div>
                    {t("unit")}: {item.odometerUnit}
                  </div>
                  <div>
                    {t("color")}: {item.color}
                  </div>
                </TD>

                {/* T-Fuel */}
                <TD className={`${widths[9]} text-sm`}>
                  <p className="text-wrap">{item?.totalFuel || "0"}</p>
                </TD>

                {/* T-Fuel */}
                <TD className={`${widths[9]} text-sm`}>
                  <p className="text-wrap">{item?.totalExp || "0"}</p>
                </TD>

                {/* T-Fuel */}
                <TD className={`${widths[9]} text-sm`}>
                  <p className="text-wrap">{item?.totalKm || "0"}</p>
                </TD>

                {/* Notes */}
                <TD className={`${widths[9]} text-sm`}>
                  <p className="text-wrap">{item.notes || "—"}</p>
                </TD>

                {/* Action */}
                <TD className={`${widths[10]} text-center`}>
                  <SimpleMenu
                    actions={actions}
                    handleAction={handleAction}
                    id={item}
                    // DropClassName="left-0"
                  />
                </TD>
              </BTR>
            );
          })}
        </TBODY>
      </TABLE>
    </div>
  );
}
