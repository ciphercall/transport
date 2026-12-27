import Card from "@/pages/Trips/Card";
import {
  LabelField,
  SelectField,
  InputField,
  TextareaField,
} from "@/components/ui/FromField";
import { useTranslation } from "react-i18next";

export default function TripPointForm({ tripFrom, setTripFrom, trips, areas }) {
  const { t, i18n } = useTranslation("translation", {
    keyPrefix: "tripPointsPage",
  });
  const isBangla = i18n.resolvedLanguage?.startsWith("bn");
  const localizedAreas = areas.map((area) => ({
    ...area,
    label: (isBangla && area.labelBn) || area.label,
  }));

  const handleChange = (e) => {
    const { name, value, type } = e.target;
    setTripFrom((prevData) => ({
      ...prevData,
      [name]: type === "number" ? Number(value) : value,
    }));
  };

  return (
    <Card title={t("createTripPoint")}>
      <div className="grid grid-cols-1 gap-3 md:grid-cols-2 xl:grid-cols-4">
        {/* Trip */}
        <div>
          <LabelField htmlFor="trip_id">{t("trip")}</LabelField>
          <SelectField
            id="trip_id"
            name="trip_id"
            options={trips}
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

        {/* Created By */}
        {/* <div>
          <LabelField htmlFor="cr_by">Created By (User ID)</LabelField>
          <InputField
            type="number"
            id="cr_by"
            name="cr_by"
            placeholder="Enter creator ID"
            value={tripFrom.cr_by || ""}
            onChange={handleChange}
          />
        </div> */}

        {/* Approved By */}
        {/* <div>
          <LabelField htmlFor="app_by">Approved By (User ID)</LabelField>
          <InputField
            type="number"
            id="app_by"
            name="app_by"
            placeholder="Enter approver ID"
            value={tripFrom.app_by || ""}
            onChange={handleChange}
          />
        </div> */}

        {/* Status */}
        {/* <div>
          <LabelField htmlFor="status">Status</LabelField>
          <SelectField
            id="status"
            name="status"
            options={[
              { label: "Active", value: "active" },
              { label: "Inactive", value: "inactive" },
            ]}
            value={tripFrom.status || "active"}
            onChange={handleChange}
          />
        </div> */}
      </div>
    </Card>
  );
}
