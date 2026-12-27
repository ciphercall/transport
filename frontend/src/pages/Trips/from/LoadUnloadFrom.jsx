import { useEffect, useState } from "react";
import { InputField, LabelField, SelectField } from "@/components/ui/FromField";
import LocationService from "@/services/LocationService";
import { useTranslation } from "react-i18next";

const locationService = new LocationService();

export default function LoadUnloadFrom({ pointName, pointHandleChange }) {
  const { t } = useTranslation("translation", { keyPrefix: "tripBookingPage" });
  const [divisions, setDivisions] = useState([]);
  const [districts, setDistricts] = useState([]);
  const [upazilas, setUpazilas] = useState([]);

  useEffect(() => {
    const fetchData = async () => {
      try {
        // Always get all divisions first
        const divisionData = await locationService.getAllDivisions();
        setDivisions(
          divisionData.map((item) => ({
            label: item.name,
            value: item.id,
          })),
        );

        // If division selected → get districts
        if (pointName.divisionId) {
          const districtData = await locationService.getAllDistricts(
            pointName.divisionId,
          );
          setDistricts(
            districtData.map((item) => ({
              label: item.name,
              value: item.id,
            })),
          );
        } else {
          setDistricts([]);
          setUpazilas([]);
          return;
        }

        // If district selected → get upazilas
        if (pointName.districtId) {
          const upazilaData = await locationService.getAllUpazilas(
            pointName.districtId,
          );
          setUpazilas(
            upazilaData.map((item) => ({
              label: item.name,
              value: item.id,
            })),
          );
        } else {
          setUpazilas([]);
        }
      } catch (err) {
        console.error("Error fetching location data:", err);
      }
    };

    fetchData();
  }, [pointName.divisionId, pointName.districtId]); // ✅ runs when division or district changes

  return (
    <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
      {/* Name English */}
      <div>
        <LabelField htmlFor="tradeNameEnglish">{t("nameEnglish")}</LabelField>
        <InputField
          type="text"
          placeholder={t("enterEnglishName")}
          name="tradeNameEnglish"
          value={pointName.tradeNameEnglish || ""}
          onChange={pointHandleChange}
        />
      </div>

      {/* Name Bangla */}
      <div>
        <LabelField htmlFor="tradeNameBangla">{t("nameBangla")}</LabelField>
        <InputField
          type="text"
          placeholder={t("enterBanglaName")}
          name="tradeNameBangla"
          value={pointName.tradeNameBangla || ""}
          onChange={pointHandleChange}
        />
      </div>

      {/* Division */}
      <div>
        <LabelField htmlFor="divisionId">{t("division")}</LabelField>
        <SelectField
          placeholder={t("selectDivision")}
          name="divisionId"
          options={divisions}
          value={pointName.divisionId || ""}
          onChange={pointHandleChange}
        />
      </div>

      {/* District */}
      <div>
        <LabelField htmlFor="districtId">{t("district")}</LabelField>
        <SelectField
          placeholder={t("selectDistrict")}
          name="districtId"
          options={districts}
          value={pointName.districtId || ""}
          onChange={pointHandleChange}
          disabled={!pointName.divisionId}
        />
      </div>

      {/* Upazila */}
      <div>
        <LabelField htmlFor="upazilaId">{t("upazilaThana")}</LabelField>
        <SelectField
          placeholder={t("selectUpazila")}
          name="upazilaId"
          options={upazilas}
          value={pointName.upazilaId || ""}
          onChange={pointHandleChange}
          disabled={!pointName.districtId}
        />
      </div>

      {/* Address */}
      <div className="md:col-span-2">
        <LabelField htmlFor="shippingAddress">{t("shippingAddress")}</LabelField>
        <InputField
          type="text"
          placeholder={t("enterShippingAddress")}
          name="shippingAddress"
          value={pointName.shippingAddress || ""}
          onChange={pointHandleChange}
        />
      </div>
    </div>
  );
}
