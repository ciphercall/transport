import { useEffect, useState } from "react";
import { LabelField, SelectField } from "@/components/ui/FromField.jsx";
import Error from "@/pages/Trips/from/Error.jsx";
import AddPointModal from "./AddPointModal";
import SettingAreaService from "@/services/SettingAreaService";
import { useTranslation } from "react-i18next";

const settingAreaService = new SettingAreaService();

export default function LoadUnloadPoints({
  tripFromData,
  setTripFromData,
  validation,
  disabled = false,
  model,
  addButton= true
}) {
  const { t, i18n } = useTranslation("translation", { keyPrefix: "tripBookingPage" });
  const [areas, setAreas] = useState([]);

  // ✅ Fetch areas — called on mount + after new point added
  const fetchAreas = async () => {
    try {
      const res = await settingAreaService.getAreaActiveList();
      setAreas(res || []);

      console.log("Areas", res);
    } catch (error) {
      console.error("Error fetching areas:", error);
    }
  };

  useEffect(() => {
    fetchAreas();
  }, [tripFromData.loadPointIds, tripFromData.unloadPointIds]);

  // Replace handleChangePoint in LoadUnloadPoints.jsx
  const handleChangePoint = (eOrName, maybeValue) => {
    let name, value;

    if (eOrName?.target) {
      ({ name, value } = eOrName.target);
    } else if (eOrName?.name) {
      name = eOrName.name;
      value = eOrName.value;
    } else if (typeof eOrName === "string") {
      name = eOrName;
      value = maybeValue;
    } else return;

    if (name === "loadPointIds" || name === "unloadPointIds") {
      if (!Array.isArray(value)) {
        value = value === null || value === undefined ? [] : [value];
      }

      // ✅ Resolve names from areas using selected IDs
      const nameKey =
        name === "loadPointIds" ? "loadPointName" : "unloadPointName";

      const selectedNames = areas
        .filter((area) => value.includes(area.id))
        .map((area) => area.area_name_en);

      setTripFromData((prev) => ({
        ...prev,
        [name]: value,
        [nameKey]: selectedNames, // ✅ save names too
      }));
      return;
    }

    setTripFromData((prev) => ({ ...prev, [name]: value }));
  };

  const handlePointAdded = (fieldName, newPoint) => {
    fetchAreas();
    const nameKey =
      fieldName === "loadPointIds" ? "loadPointName" : "unloadPointName";

    setTripFromData((prev) => ({
      ...prev,
      [fieldName]: [...(prev[fieldName] || []), newPoint.value],
      [nameKey]: [...(prev[nameKey] || []), newPoint.label], // ✅ save name too
    }));
  };

  // ✅ Filter out opposite selected points
  const loadPointOptions = areas
    ?.filter((area) => !tripFromData.unloadPointIds?.includes(area.id))
    .map((area) => ({
      value: area.id,
      label: i18n.resolvedLanguage === "bn" && area.area_name_bn
        ? area.area_name_bn
        : area.area_name_en,
    }));

  const unloadPointOptions = areas
    ?.filter((area) => !tripFromData.loadPointIds?.includes(area.id))
    .map((area) => ({
      value: area.id,
      label: i18n.resolvedLanguage === "bn" && area.area_name_bn
        ? area.area_name_bn
        : area.area_name_en,
    }));

  return (
    <>
      {/* Load Point */}
      <div>
        <LabelField htmlFor="loadPointIds">{t("loadPoint")}</LabelField>
        <div className="flex items-center justify-between gap-2">
          <SelectField
            name="loadPointIds"
            className="w-full"
            options={loadPointOptions}
            placeholder={t("selectLoadPoint")}
            value={tripFromData.loadPointIds || []}
            onChange={(payload) => {
              if (!model && disabled) return; // ✅ model bypasses disabled
              if (payload?.target) handleChangePoint(payload);
              else if (payload?.name) handleChangePoint(payload);
              else handleChangePoint("loadPointIds", payload);
            }}
            isMultiple={true}
            disabled={!model && disabled}
          />
          {addButton && (
          <AddPointModal
            type="load"
            onPointAdded={(newPoint) =>
              handlePointAdded("loadPointIds", newPoint)
            }
          />
          )}
        </div>
        {validation?.load_point && <Error error={validation.load_point} />}
      </div>

      {/* Unload Point */}
      <div>
        <LabelField htmlFor="unloadPointIds">{t("unloadPoint")}</LabelField>
        <div className="flex items-center justify-between gap-2">
          <SelectField
            name="unloadPointIds"
            className="w-full"
            options={unloadPointOptions}
            placeholder={t("selectUnloadPoint")}
            value={tripFromData.unloadPointIds || []}
            onChange={(payload) => {
              if (!model && disabled) return; // ✅ model bypasses disabled
              if (payload?.target) handleChangePoint(payload);
              else if (payload?.name) handleChangePoint(payload);
              else handleChangePoint("unloadPointIds", payload);
            }}
            isMultiple={true}
            disabled={!model && disabled}
          />
          {addButton && (
          <AddPointModal
            type="unload"
            onPointAdded={(newPoint) =>
              handlePointAdded("unloadPointIds", newPoint)
            }
          />)}

        </div>
        {validation?.unload_point && <Error error={validation.unload_point} />}
      </div>
    </>
  );
}
