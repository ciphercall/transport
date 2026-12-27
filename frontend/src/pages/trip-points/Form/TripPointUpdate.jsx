import Card from "@/pages/Trips/Card";
import { useEffect } from "react";
import {
  LabelField,
  SelectField,
  InputField,
  TextareaField,
} from "@/components/ui/FromField";
import { useGlobalData } from "@/context/GlobalDataContext.jsx";
import { useTranslation } from "react-i18next";

export default function TripPointUpdate({ tripFrom, setTripFrom }) {
  const { tripsData, areasData, fetchData } = useGlobalData();
  const { t, i18n } = useTranslation("translation", {
    keyPrefix: "tripPointsPage",
  });
  const isBangla = i18n.resolvedLanguage?.startsWith("bn");
  const localizedAreas = areasData.map((area) => ({
    ...area,
    label: (isBangla && area.labelBn) || area.label,
  }));

  useEffect(() => {
    if (tripsData.length === 0) fetchData("trips");
    if (areasData.length === 0) fetchData("areas");
  }, [areasData.length, fetchData, tripsData.length]);
  const handleChange = (e) => {
    const { name, value, type } = e.target;
    setTripFrom((prevData) => ({
      ...prevData,
      [name]: type === "number" ? Number(value) : value,
    }));
  };

  return (
    <Card title={t("updateTripPoint")}>
      <div className="grid grid-cols-1 gap-2 md:grid-cols-2 xl:grid-cols-4">
        {/* Trip */}
        <div>
          <LabelField htmlFor="trip_id">{t("trip")}</LabelField>
          <SelectField
            id="trip_id"
            name="trip_id"
            options={tripsData}
            value={tripFrom.trip_id || ""}
            onChange={handleChange}
          />
        </div>

        {/* Area */}
        <div>
          <LabelField htmlFor="area_id">{t("area")}</LabelField>
          <SelectField
            id="area_id"
            name="area_id"
            options={localizedAreas}
            value={tripFrom.area_id || ""}
            onChange={handleChange}
          />
        </div>

        {/* Point Type */}
        <div>
          <LabelField htmlFor="point_type">{t("pointType")}</LabelField>
          <SelectField
            id="point_type"
            name="point_type"
            options={[
              { label: t("loadPoint"), value: "load" },
              { label: t("unloadPoint"), value: "unload" },
            ]}
            value={tripFrom.point_type || ""}
            onChange={handleChange}
          />
        </div>

        {/* Sequence */}
        <div>
          <LabelField htmlFor="loadUnloadSequence">{t("sequence")}</LabelField>
          <InputField
            type="number"
            id="loadUnloadSequence"
            name="loadUnloadSequence"
            placeholder={t("enterSequence")}
            value={tripFrom.loadUnloadSequence || ""}
            onChange={handleChange}
          />
        </div>

        {/* Arrival Time */}
        <div>
          <LabelField htmlFor="reach_time">{t("arrivalTime")}</LabelField>
          <InputField
            type="datetime-local"
            id="reach_time"
            name="reach_time"
            value={tripFrom.reach_time || ""}
            onChange={handleChange}
          />
        </div>

        {/* Departure Time */}
        <div>
          <LabelField htmlFor="leave_time">{t("departureTime")}</LabelField>
          <InputField
            type="datetime-local"
            id="leave_time"
            name="leave_time"
            value={tripFrom.leave_time || ""}
            onChange={handleChange}
          />
        </div>

        {/* Note */}
        <div className="">
          <LabelField htmlFor="note">{t("note")}</LabelField>
          <TextareaField
            id="note"
            name="note"
            placeholder={t("enterNote")}
            value={tripFrom.note || ""}
            onChange={handleChange}
          />
        </div>
      </div>
    </Card>
  );
}
