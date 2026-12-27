import { useState, useEffect } from "react";
import { useParams, useNavigate, Link } from "react-router-dom";
import { toast } from "react-toastify";
import Button from "@/components/ui/Button";
import SettingAreaFrom from "./From/SettingAreaFrom";
import { useTranslation } from "react-i18next";

// Services
import CompanyService from "@/services/CompanyService";
import SectorService, { sectorLabel } from "@/services/SectorService";
import LocationService from "@/services/LocationService";
import SettingAreaService from "@/services/SettingAreaService";

const companyService = new CompanyService();
const sectorService = new SectorService();
const locationService = new LocationService();
const settingAreaService = new SettingAreaService();

export default function UpdateSettingArea() {
  const { t, i18n } = useTranslation("translation", {
    keyPrefix: "settingAreasPage",
  });
  const isBangla = i18n.resolvedLanguage?.startsWith("bn");
  const { id } = useParams();
  const navigate = useNavigate();
  const [submitting, setSubmitting] = useState(false);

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

  // 🔹 Load dropdown data (company, sector, division)
  useEffect(() => {
    (async () => {
      const [cData, sData, dData] = await Promise.all([
        companyService.getAll(),
        sectorService.getSectorFilterList(),
        locationService.getAllDivisions(),
      ]);
      setCompanies(
        cData.map((i) => ({
          label: (isBangla ? i.nameBn : i.nameEn) || i.nameEn,
          value: i.id,
        })),
      );
      setSectors(
        sData.map((i) => ({
          // `Name (code)` — sectorCode is read-only (HRM sync).
          label: sectorLabel(i, i.name ?? ""),
          value: i.id,
          code: i?.sectorCode ?? "",
        })),
      );
      setDivisions(dData.map((i) => ({ label: i.name, value: i.id })));
    })();
  }, [isBangla]);

  // 🔹 Load existing area data for update
  useEffect(() => {
    (async () => {
      try {
        const res = await settingAreaService.getOne(id);
        console.log(" res from API:", res);

        const data = res?.data || res;

        console.log(" Loaded Setting Area data:", data);

        setAreaFrom({
          area_name_en: data.area_name_en || "",
          area_name_bn: data.area_name_bn || "",
          type: data.type || "",
          //   status: data.status || "",
          division_id: data.division_id || data.division?.id || "",
          district_id: data.district_id || data.district?.id || "",
          thana_id: data.thana_id || data.upazila?.id || "",
          union_id: data.union_id || "",
          latitude: data.latitude || "",
          longitude: data.longitude || "",
          address: data.address || "",
          company_id: data.company_id || data.company?.id || "",
          sector_id: data.sector_id || data.sector?.id || "",
        });
      } catch (err) {
        console.error("❌ Error loading data:", err);
        toast.error(t("detailsLoadError"));
      }
    })();
  }, [id, t]);

  // 🔹 Division → Districts
  useEffect(() => {
    if (areaFrom.division_id) {
      (async () => {
        const data = await locationService.getAllDistricts(
          areaFrom.division_id,
        );
        setDistricts(data.map((i) => ({ label: i.name, value: i.id })));
      })();
    } else {
      setDistricts([]);
      setUpazilas([]);
    }
  }, [areaFrom.division_id]);

  // 🔹 District → Upazilas
  useEffect(() => {
    if (areaFrom.district_id) {
      (async () => {
        const data = await locationService.getAllUpazilas(areaFrom.district_id);
        setUpazilas(data.map((i) => ({ label: i.name, value: i.id })));
      })();
    } else {
      setUpazilas([]);
    }
  }, [areaFrom.district_id]);

  // 🔹 Handle Update Submit
  const handleUpdate = async (e) => {
    e.preventDefault();
    if (submitting) return;

    try {
      setSubmitting(true);
      const payload = { ...areaFrom };
      await settingAreaService.update(id, payload);
      toast.success(t("updateSuccess"));
      navigate("/setting-areas");
    } catch (error) {
      console.error("Error updating:", error);
      toast.error(t("updateError"));
    } finally {
      setSubmitting(false);
    }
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
        title={t("updateTripArea")}
      />

      <div className="mt-6 flex justify-end gap-2">
        <button
          className="rounded bg-green-500 px-4 py-2 font-bold text-white hover:bg-green-700"
          onClick={handleUpdate}
          disabled={submitting}
        >
          {submitting ? t("updating") : t("update")}
        </button>
      </div>
    </div>
  );
}
