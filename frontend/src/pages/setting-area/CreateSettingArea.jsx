import { useState, useEffect } from "react";
import SettingAreaFrom from "./From/SettingAreaFrom";
import { Link, useNavigate } from "react-router-dom";
import { toast } from "react-toastify";
import Button from "@/components/ui/Button";

//Service
import CompanyService from "@/services/CompanyService";
import SectorService, { sectorLabel } from "@/services/SectorService";
import LocationService from "@/services/LocationService";
import SettingAreaService from "@/services/SettingAreaService";
import { useTranslation } from "react-i18next";

const companyService = new CompanyService();
const sectorService = new SectorService();
const locationService = new LocationService();

export default function CreateSettingArea() {
  const { t, i18n } = useTranslation("translation", {
    keyPrefix: "settingAreasPage",
  });
  const isBangla = i18n.resolvedLanguage?.startsWith("bn");
  const navigate = useNavigate();
  const [areaFrom, setAreaFrom] = useState({
    area_name_en: "",
    area_name_bn: "",
    type: "",
    // status: "",
    division_id: "",
    district_id: "",
    thana_id: "",
    union_id: "",
    latitude: "",
    longitude: "",
    address: "",
    company_id: "",
    sector_id: "",
  });

  const [companies, setCompanies] = useState([]);
  const [sectors, setSectors] = useState([]);
  const [divisions, setDivisions] = useState([]);
  const [districts, setDistricts] = useState([]);
  const [upazilas, setUpazilas] = useState([]);

  // 🔹 Load company, sector, and division data on mount
  useEffect(() => {
    (async () => {
      const [cData, sData, dData] = await Promise.all([
        companyService.getAll(),
        sectorService.getSectorFilterList(),
        locationService.getAllDivisions(),
      ]);
      setCompanies(
        cData.map((item) => ({
          label: (isBangla ? item.nameBn : item.nameEn) || item.nameEn,
          value: item.id,
        })),
      );
      setSectors(
        sData.map((item) => ({
          // `Name (code)` — sectorCode is read-only (HRM sync).
          label: sectorLabel(item, item.name ?? ""),
          value: item.id,
          code: item?.sectorCode ?? "",
        })),
      );
      setDivisions(dData.map((item) => ({ label: item.name, value: item.id })));
    })();
  }, [isBangla]);

  // 🔹 Division -> District
  useEffect(() => {
    if (areaFrom.division_id) {
      (async () => {
        const data = await locationService.getAllDistricts(
          areaFrom.division_id,
        );
        setDistricts(
          data.map((item) => ({ label: item.name, value: item.id })),
        );
      })();
    } else {
      setDistricts([]);
      setUpazilas([]);
    }
  }, [areaFrom.division_id]);

  // 🔹 District -> Upazila
  useEffect(() => {
    if (areaFrom.district_id) {
      (async () => {
        const data = await locationService.getAllUpazilas(areaFrom.district_id);
        setUpazilas(data.map((item) => ({ label: item.name, value: item.id })));
      })();
    } else {
      setUpazilas([]);
    }
  }, [areaFrom.district_id]);

  const handleSubmit = async (e) => {
    e.preventDefault();

    const payload = {
      area_name_en: areaFrom.area_name_en,
      area_name_bn: areaFrom.area_name_bn,
      type: areaFrom.type,
      // status: areaFrom.status,
      division_id: areaFrom.division_id,
      district_id: areaFrom.district_id,
      thana_id: areaFrom.thana_id,
      union_id: areaFrom.union_id,
      latitude: areaFrom.latitude,
      longitude: areaFrom.longitude,
      address: areaFrom.address,
      company_id: areaFrom.company_id,
      sector_id: areaFrom.sector_id,
    };

    console.log("Payload:", payload);

    try {
      const settingAreaServices = new SettingAreaService();
      await settingAreaServices.create(payload);
      toast.success(t("createSuccess"));
      navigate("/setting-areas");
    } catch (error) {
      console.error("Error submitting form:", error);
      toast.error(t("createError"));
      return;
    }
  };

  const handleReset = () => {
    setAreaFrom({
      area_name_en: "",
      area_name_bn: "",
      type: "",
      // status: "",
      division_id: "",
      district_id: "",
      thana_id: "",
      union_id: "",
      latitude: "",
      longitude: "",
      address: "",
      company_id: "",
      sector_id: "",
    });
  };

  return (
    <div>
      <div className="my-2 flex justify-end gap-4">
        <Link to="/setting-areas">
          <Button
            icon="heroicons:arrow-left"
            title={t("back")}
            aria-label={t("back")}
            className="btn-sm bg-primary-500"
          />
        </Link>
      </div>
      <SettingAreaFrom
        companies={companies}
        sectors={sectors}
        divisions={divisions}
        districts={districts}
        upazilas={upazilas}
        areaFrom={areaFrom}
        setAreaFrom={setAreaFrom}
      />

      <div className="mt-6 flex justify-end gap-2">
        <button
          type="reset"
          className="rounded bg-red-500 px-4 py-2 font-bold text-white"
          onClick={handleReset}
        >
          {t("reset")}
        </button>

        <button
          className="rounded bg-green-500 px-4 py-2 font-bold text-white hover:bg-green-700"
          onClick={handleSubmit}
        >
          {t("submit")}
        </button>
      </div>
    </div>
  );
}
