import { formatDate } from "@/utils/date.js";
import { useTranslation } from "react-i18next";
import { sectorLabel } from "@/services/SectorService.js";

export const View = ({ data }) => {
  const { t } = useTranslation();
  const safe = (value) => (value !== null && value !== undefined ? value : "");

  return (
    <>
      <div className="block space-y-4 p-4 print:hidden">
        <div className="grid grid-cols-2 gap-4">
          <div className="rounded-lg p-4 shadow">
            <h5 className="mb-2 font-bold">{t("fuelIssuePage.fuel_information")}</h5>
            <p>
              {/* <b>{t("fuelIssuePage.fuel_name")}:</b> {safe(data.fuel?.fuel_name)} */}
              <b>{t("fuelIssuePage.fuel_name")}:</b> {safe(data.product?.productName)}
            </p>
            <p>
              <b>{t("fuelIssuePage.issue_voucher")}:</b> {safe(data.issue_voucher)}
            </p>
            <p>
              <b>{t("fuelIssuePage.issue_date")}:</b> {formatDate(data.issue_date) || "-"}
            </p>
            <p>
              <b>{t("fuelIssuePage.issue_type")}:</b> {safe(data.issue_type)}
            </p>
            <p>
              <b>{t("fuelIssuePage.remarks")}:</b> {safe(data.remarks)}
            </p>
          </div>

          <div className="rounded-lg p-4 shadow">
            <h5 className="mb-2 font-bold">{t("fuelIssuePage.cost_details")}</h5>
            <p>
              <b>{t("fuelIssuePage.quantity")}:</b> {safe(data.quantity)}
            </p>
            <p>
              <b>{t("fuelIssuePage.unit_price")}:</b> {safe(data.unit_price)}
            </p>
            <p>
              <b>{t("fuelIssuePage.total_cost")}:</b> {safe(data.total_cost)}
            </p>
            <p>
              <b>{t("fuelIssuePage.odometer")}:</b> {safe(data.odometer)}
            </p>
          </div>
        </div>

        <div className="rounded-lg p-4 shadow">
          <h5 className="mb-2 font-bold">{t("fuelIssuePage.related_information")}</h5>
          <p>
            <b>{t("fuelIssuePage.trip")}: </b>[{safe(data?.trip?.trip_code)}]{" "}
            {safe(data.trip?.tripTitle)}
          </p>
          <p>
            <b>{t("fuelIssuePage.company")}:</b> {safe(data.company?.nameEn)}
          </p>
          <p>
            {/* `Name (code)` — sectorCode is read-only (HRM sync). */}
            <b>{t("fuelIssuePage.sector")}:</b> {sectorLabel(data.sector, "-")}
          </p>
          <p>
            <b>{t("fuelIssuePage.vehicle")}:</b> {safe(data.vehicle?.tVehicleNo)}
          </p>
          <p>
            <b>{t("fuelIssuePage.employee")}:</b> {safe(data.employee?.employeeName)}
          </p>
          <p>
            <b>{t("fuelIssuePage.ledger")}:</b> {safe(data.ledgerName?.name)}
          </p>
        </div>
      </div>
    </>
  );
};

export const Printing = ({ data }) => {
  const { t } = useTranslation();
  const safe = (value) => (value !== null && value !== undefined ? value : "");
  return (
    <>
      <h2 className="mb-3 text-center text-xl font-bold">{t("fuelIssuePage.fuel_information")}</h2>

      <table className="mb-4">
        <tbody>
          <tr>
            {/* <th>{t("fuelIssuePage.fuel_name")}</th> <td>{safe(data.fuel?.fuel_name)}</td> */}
            <th>{t("fuelIssuePage.fuel_name")}</th> <td>{safe(data.product?.productName)}</td>
          </tr>
          <tr>
            <th>{t("fuelIssuePage.issue_voucher")}</th> <td>{safe(data.issue_voucher)}</td>
          </tr>
          <tr>
            <th>{t("fuelIssuePage.issue_date")}</th> <td>{formatDate(data.issue_date) || "-"}</td>
          </tr>
          <tr>
            <th>{t("fuelIssuePage.issue_type")}</th> <td>{safe(data.issue_type)}</td>
          </tr>
          <tr>
            <th>{t("fuelIssuePage.remarks")}</th> <td>{safe(data.remarks)}</td>
          </tr>
        </tbody>
      </table>

      <p className="font-bold">{t("fuelIssuePage.cost_details")}</p>
      <table className="mb-4">
        <thead>
          <tr>
            <th>{t("fuelIssuePage.quantity")}</th>
            <th>{t("fuelIssuePage.unit_price")}</th>
            <th>{t("fuelIssuePage.total_cost")}</th>
            <th>{t("fuelIssuePage.odometer")}</th>
          </tr>
        </thead>
        <tbody>
          <tr>
            <td>{safe(data.quantity)}</td>
            <td>{safe(data.unit_price)}</td>
            <td>{safe(data.total_cost)}</td>
            <td>{safe(data.odometer)}</td>
          </tr>
        </tbody>
      </table>

      <p className="font-bold">{t("fuelIssuePage.related_information")}</p>
      <table className="mb-4">
        <tbody>
          <tr>
            <th>{t("fuelIssuePage.trip")}</th>
            <td>
              [{safe(data.trip?.trip_code)}]{safe(data.trip?.tripTitle)}
            </td>
          </tr>{" "}
          <tr>
            <th>{t("fuelIssuePage.company")}</th>
            <td>{safe(data.company?.nameEn)}</td>
          </tr>
          <tr>
            <th>{t("fuelIssuePage.sector")}</th>
            {/* `Name (code)` — sectorCode is read-only (HRM sync). */}
            <td>{sectorLabel(data.sector, "-")}</td>
          </tr>
          <tr>
            <th>{t("fuelIssuePage.vehicle")}</th>
            <td>{safe(data.vehicle?.tVehicleNo)}</td>
          </tr>
          <tr>
            <th>{t("fuelIssuePage.employee")}</th>
            <td>{safe(data.employee?.employeeName)}</td>
          </tr>
          <tr>
            <th>{t("fuelIssuePage.ledger")}</th>
            <td>{safe(data.ledgerName?.name)}</td>
          </tr>
        </tbody>
      </table>
    </>
  );
};
