import { useEffect, useState } from "react";
import {
  LabelField,
  SelectField,
  TextareaField,
  DatePickerField,
  InputField,
} from "@/components/ui/FromField.jsx";

import Card from "@/pages/Trips/Card.jsx";
import { useGlobalData } from "@/context/GlobalDataContext";
import TripService from "@/services/TripServices.js";
import { useTranslation } from "react-i18next";

import TransportService from "@/services/TransportService";
import ProductService from "@/services/ProductService.js";

const tripService = new TripService();
const productService = new ProductService();

export default function FuelFrom({
  formData,
  setFormData,
  lastOdometer,
  setLastOdometer,
  type,
}) {
  const { t } = useTranslation();
  const { employeesData, vehiclesData, transportSector, fetchData } =
    useGlobalData();

  const [tripOptions, setTripOptions] = useState([]);
  const [trip, setTrip] = useState([]); // selectable (draft/inTransit) trips
  const [allVehicleTrips, setAllVehicleTrips] = useState([]); // full date-sorted history for this vehicle
  const [fuelError, setFuelError] = useState(null);

  //
  // Fetch SCM stock dynamically for the currently selected station.
  useEffect(() => {
    let cancelled = false;
    const stationId = String(formData.station_id || "");
    if (!stationId) return;

    const station = transportSector.find(
      (item) => String(item.value) === stationId,
    );
    if (!station?.label) return;

    // Station options render `Name (code)`; the SCM endpoint expects the plain
    // sector name, so strip the read-only code suffix before calling it.
    const stationLabel = String(station.label);
    const stationCode = station.code ?? "";
    const stationName =
      stationCode !== "" && stationLabel.endsWith(`(${stationCode})`)
        ? stationLabel.slice(0, -String(`(${stationCode})`).length).trim()
        : stationLabel;

    const fetchSectorStock = async () => {
      // Set request state before loading; do not reuse another station's stock.
      setFormData((prev) =>
        String(prev.station_id) !== stationId ? prev : {
          ...prev,
          scm_stock_station_id: stationId,
          scm_stock_status: "loading",
          scm_available_qty: null,
          scm_product_id: "",
        },
      );

      try {
        const response = await TransportService.getSectorStock(stationName);
        if (cancelled) return;
        if (!response?.success || !response?.data) {
          throw new Error("Invalid SCM stock response");
        }

        const stockData = response.data;
        const localProducts = await productService.getApprovedFuelProducts(
          formData.station_id,
        );
        if (cancelled) return;

        const normalizeName = (name) =>
          String(name || "")
            .trim()
            .toLowerCase()
            .replace(/\bfuel\b/g, "")
            .replace(/[^a-z0-9]/g, "");

        const scmName = normalizeName(stockData?.product?.productName);
        const matchedProduct = scmName && Array.isArray(localProducts)
          ? localProducts.find((product) => {
              const localName = normalizeName(product?.productName);
              return Boolean(localName) && (
                localName === scmName ||
                localName.includes(scmName) ||
                scmName.includes(localName)
              );
            })
          : null;

        setFormData((prev) => {
          if (String(prev.station_id) !== stationId) return prev;
          return {
            ...prev,
            scm_stock_station_id: stationId,
            scm_stock_status: "success",
            is_scm_station: true,
            scm_product_id: matchedProduct?.id || "",
            scm_available_qty: matchedProduct
              ? (stockData.availableQty ?? null)
              : null,
            // Do not erase saved fuel on update, or a manually chosen fuel.
            fuel_name: prev.fuel_name || (type === "update" ? "" : (matchedProduct?.id || "")),
            quantity: prev.quantity,
          };
        });
      } catch (error) {
        if (cancelled) return;
        console.error("Sector stock load error:", error);
        setFormData((prev) => {
          if (String(prev.station_id) !== stationId) return prev;
          return {
            ...prev,
            scm_stock_station_id: stationId,
            scm_stock_status: "error",
            is_scm_station: true,
            scm_product_id: "",
            scm_available_qty: null,
          };
        });
      }
    };

    fetchSectorStock();
    return () => { cancelled = true; };
  }, [formData.station_id, transportSector, type]);

  useEffect(() => {
    if (vehiclesData.length === 0) fetchData("vehicles");
    if (employeesData.length === 0) fetchData("employees");
    if (transportSector.length === 0) fetchData("transport-sector");
  }, []);

  const handleChange = (e) => {
    const { name, value } = e.target;
    
    if (name === "station_id") {
      setFormData((prev) => ({
        ...prev,
        station_id: value,
        fuel_name: "",
        quantity: "",
        unit_price: "",
        total_cost: "",
        scm_available_qty: null,
        scm_product_id: "",
        scm_stock_station_id: "",
        scm_stock_status: "loading",
        is_scm_station: false,
      }));
      return;
    }

    if (name === "vehicle_id") {
      const selectedVehicle = vehiclesData.find(
        (v) => v.value === Number(value),
      );

      setFormData((prev) => ({
        ...prev,
        vehicle_id: value,
        trip_id: "", // reset trip when vehicle changes
        tank_capacity: selectedVehicle?.capacity || "",
      }));

      return;
    }

    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  // Fetch + build the vehicle's full trip history, sorted strictly by date
  // (startDateTime). tripCode is a display label only — never used for
  // ordering or comparison anywhere in this component.
  useEffect(() => {
    const fetchTrips = async () => {
      const validIssueTypes = ["trip_return_full", "mid_trip_company_issue"];

      if (
        !formData.vehicle_id ||
        !validIssueTypes.includes(formData.issue_type)
      ) {
        setTrip([]);
        setTripOptions([]);
        setAllVehicleTrips([]);
        setLastOdometer({ start: "", end: "" });
        setFuelError(null);
        return;
      }

      try {
        const trips = await tripService.getRawTrips();

        const vehicleTrips = trips.filter(
          ({ vehicle }) => vehicle?.id === formData.vehicle_id,
        );

        // Oldest first. Invalid/missing dates sort to the end instead of
        // corrupting the whole sort with NaN.
        const toTime = (t) => {
          const time = new Date(t.startDateTime).getTime();
          return Number.isNaN(time) ? Infinity : time;
        };
        vehicleTrips.sort((a, b) => toTime(a) - toTime(b));

        setAllVehicleTrips(vehicleTrips);

        // Only draft / inTransit trips are actually selectable.
        const activeTrips = vehicleTrips.filter(({ status }) =>
          ["draft", "inTransit"].includes(status),
        );

        setTrip(activeTrips);

        // Position numbers count only among selectable trips, in date order
        // (e.g. 912(1) → 914(2) → 913(3) — delivered trips excluded).
        // A trip can be draft/inTransit but already have odometerEnd filled
        // in (already returned) — those must show but not be selectable.
        setTripOptions(
          activeTrips.map((tripItem, i) => {
            const alreadyReturned = Boolean(Number(tripItem.odometerEnd));

            return {
              value: tripItem.id,
              label: `${i + 1}. ${tripItem.tripCode} - ${tripItem.tripTitle}${
                alreadyReturned
                  ? ` (${t("fuelIssuePage.return_completed")})`
                  : ""
              }`,
              disabled: alreadyReturned,
              // If SelectField supports per-option style, this flags it red.
              style: alreadyReturned ? { color: "#dc2626" } : undefined,
            };
          }),
        );
      } catch (error) {
        console.error(error);
      }
    };

    fetchTrips();
  }, [formData.vehicle_id, formData.issue_type]);

  // Odometer hint + validation for the SELECTED trip.
  useEffect(() => {
    if (!formData.trip_id || trip.length === 0) {
      setFuelError(null);
      setLastOdometer({ start: "", end: "" });
      return;
    }

    const selectedTripId = Number(formData.trip_id);
    const activeIndex = trip.findIndex((t) => t.id === selectedTripId);

    if (activeIndex === -1) {
      setFuelError(null);
      setLastOdometer({ start: "", end: "" });
      return;
    }

    // Guard: this trip already has an end odometer reading, meaning it's
    // already been returned even though its status is still draft/inTransit.
    // It should already be disabled in the dropdown — this is the fallback
    // in case a stale/invalid trip_id slips through.
    if (Number(trip[activeIndex].odometerEnd)) {
      setFuelError(
        t("fuelIssuePage.trip_already_returned", {
          code: trip[activeIndex].tripCode,
        }),
      );
      setLastOdometer({ start: "", end: "" });
      return;
    }

    // Previous active trips must be completed
    for (let i = 0; i < activeIndex; i++) {
      if (!Number(trip[i].odometerEnd)) {
        setFuelError(
          t("fuelIssuePage.update_previous_odometer", {
            position: i + 1,
            code: trip[i].tripCode,
          }),
        );
        setLastOdometer({ start: "", end: "" });
        return;
      }
    }

    if (activeIndex === 0) {
      // First trip in the list: look back at the vehicle's overall trip history
      const lastOdometerTrip = allVehicleTrips
        .filter((t) => t.odometerEnd) // only completed trips
        .sort((a, b) => {
          const dateDiff =
            new Date(b.startDateTime).getTime() -
            new Date(a.startDateTime).getTime();
          if (dateDiff !== 0) return dateDiff;
          return b.id - a.id; // tie breaker
        })[0];

      setLastOdometer({
        start: lastOdometerTrip?.startOdometer || "",
        end: lastOdometerTrip?.odometerEnd || "",
      });
    } else {
      // Not the first trip: hint from the immediately preceding trip in this session
      const prevTrip = trip[activeIndex - 1];
      setLastOdometer({
        start: prevTrip?.startOdometer || "",
        end: prevTrip?.odometerEnd || "",
      });
    }

    setFuelError(null);
  }, [formData.trip_id, trip, allVehicleTrips]);

  // Auto-fill driver from the selected trip.
  useEffect(() => {
    if (trip.length === 0) return;

    const driverId = trip.find((t) => t.id === Number(formData.trip_id))?.driver
      ?.employeeId;

    setFormData((prev) => ({ ...prev, driver_id: driverId }));
  }, [trip, formData.trip_id]);

  return (
    <Card
      className="shadow-lg shadow-gray-400"
      title={t("fuelIssuePage.form_title")}
    >
      {fuelError && (
        <div className="animated-border mb-4">
          <div className="content">
            <div className="flex h-9 w-9 flex-shrink-0 animate-pulse items-center justify-center rounded-full bg-red-100 text-lg">
              ⚠️
            </div>
            <div>
              <p className="text-sm font-semibold text-red-900">
                {t("fuelIssuePage.choose_correct_trip")}
              </p>
              <p className="mt-1 text-sm text-red-700">{fuelError}</p>
            </div>
          </div>
        </div>
      )}

      <div className="mt-4 grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
        <div>
          <LabelField htmlFor="issue_type">
            {t("fuelIssuePage.issue_type")}
          </LabelField>
          <SelectField
            name="issue_type"
            options={[
              {
                value: "trip_return_full",
                label: t("fuelIssuePage.trip_return_full"),
              },
              { value: "regular", label: t("fuelIssuePage.regular") },
              { value: "emergency", label: t("fuelIssuePage.emergency") },
              {
                value: "dispatch_full",
                label: t("fuelIssuePage.dispatch_full"),
              },
              {
                value: "mid_trip_company_issue",
                label: t("fuelIssuePage.mid_trip_company_issue"),
              },
              {
                value: "general_issue",
                label: t("fuelIssuePage.general_issue"),
              },
              { value: "maintenance", label: t("fuelIssuePage.maintenance") },
            ]}
            value={formData.issue_type}
            onChange={handleChange}
            placeholder={t("fuelIssuePage.select_type")}
          />
        </div>

        <div>
          <LabelField htmlFor="vehicle_id">
            {t("fuelIssuePage.vehicle")}
          </LabelField>
          <SelectField
            name="vehicle_id"
            options={vehiclesData}
            value={formData.vehicle_id}
            onChange={handleChange}
            placeholder={t("fuelIssuePage.select_vehicle")}
          />
        </div>

        {((formData.vehicle_id && formData.issue_type === "trip_return_full") ||
          (formData.vehicle_id &&
            formData.issue_type === "mid_trip_company_issue")) && (
          <div>
            <LabelField htmlFor="trip_id">{t("fuelIssuePage.trip")}</LabelField>
            <SelectField
              name="trip_id"
              options={tripOptions}
              value={formData.trip_id}
              onChange={handleChange}
              placeholder={t("fuelIssuePage.select_trip")}
            />
          </div>
        )}

        <div>
          <LabelField htmlFor="driver_id">
            {t("fuelIssuePage.driver")}
          </LabelField>
          <SelectField
            name="driver_id"
            options={employeesData}
            value={formData.driver_id}
            onChange={handleChange}
            placeholder={t("fuelIssuePage.select_driver")}
          />
        </div>

        <div>
          <LabelField htmlFor="station_id">
            {t("fuelIssuePage.station")}
          </LabelField>
          <SelectField
            name="station_id"
            options={transportSector}
            value={formData.station_id}
            onChange={handleChange}
            placeholder={t("fuelIssuePage.select_station")}
          />
        </div>

        <div>
          <LabelField htmlFor="issue_date">
            {t("fuelIssuePage.issue_date")}
          </LabelField>
          <DatePickerField
            name="issue_date"
            value={formData.issue_date}
            onChange={(date) =>
              handleChange({ target: { name: "issue_date", value: date } })
            }
          />
        </div>

        <div>
          <LabelField htmlFor="odometer">
            {t("fuelIssuePage.odometer")}{" "}
            {lastOdometer?.end !== "" &&
              lastOdometer?.end != null &&
              Number(lastOdometer?.end) > 0 && (
                <span className="inline-flex items-center gap-1 text-xs font-normal text-amber-500">
                  [{Number(lastOdometer?.end)}]
                </span>
              )}
          </LabelField>
          <InputField
            type="number"
            name="odometer"
            value={formData.odometer}
            onChange={handleChange}
            placeholder={t("fuelIssuePage.enter_odometer")}
          />
        </div>

        <div className="lg:col-span-3">
          <LabelField htmlFor="remarks">
            {t("fuelIssuePage.remarks")}
          </LabelField>
          <TextareaField
            name="remarks"
            value={formData.remarks}
            onChange={handleChange}
            placeholder={t("fuelIssuePage.enter_remarks")}
          />
        </div>
      </div>
    </Card>
  );
}
