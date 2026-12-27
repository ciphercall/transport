import { useState, useEffect } from "react";
import TripPointForm from "./Form/TripPointForm";
import { Link, useNavigate } from "react-router-dom";
import { toast } from "react-toastify";
import Button from "@/components/ui/Button";
import TripServices from "@/services/TripServices";
import SettingAreaService from "@/services/SettingAreaService";

//Service
import TripPointService from "@/services/TripPointService";
import { useTranslation } from "react-i18next";

export default function CreateTripPoint() {
  const { t } = useTranslation("translation", { keyPrefix: "tripPointsPage" });
  const navigate = useNavigate();
  const [tripFrom, setTripFrom] = useState({
    trip_id: "",
    area_id: "",
    point_type: "",
    loadUnloadSequence: "",
    reach_time: "",
    leave_time: "",
    note: "",
    // cr_by: "",
    // app_by: "",
    // status: "active",
  });

  const [trips, setTrips] = useState([]);
  const [areas, setAreas] = useState([]);

  const tripService = new TripServices();
  const settingAreaService = new SettingAreaService();

  // 🔹 Load trip, area data on mount
  useEffect(() => {
    (async () => {
      const [tData, arData] = await Promise.all([
        tripService.getAll2(),
        settingAreaService.getAll(),
      ]);

      setTrips(
        (tData?.data || []).map((i) => ({
          label: i.tripTitle,
          value: i.id,
        })),
      );

      const areaList = Array.isArray(arData)
        ? arData
        : arData?.mergedData || arData?.data || [];
      setAreas(
        areaList.map((item) => ({
          label: item.area_name_en,
          labelBn: item.area_name_bn,
          value: item.id,
        })),
      );
      //   setAreas(
      //     arData.map((item) => ({ label: item.area_name_en, value: item.id })),
      //   );
    })();
  }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();

    const payload = {
      trip_id: tripFrom.trip_id,
      area_id: tripFrom.area_id,
      point_type: tripFrom.point_type,
      loadUnloadSequence: tripFrom.loadUnloadSequence,
      reach_time: tripFrom.reach_time,
      leave_time: tripFrom.leave_time,
      note: tripFrom.note,
      cr_by: tripFrom.cr_by,
      app_by: tripFrom.app_by,
      // status: tripFrom.status,
    };

    console.log("Payload:", payload);

    try {
      const TripPointServices = new TripPointService();
      await TripPointServices.create(payload);
      toast.success(t("createSuccess"));
      navigate("/trip-points");
    } catch (error) {
      console.error("Error submitting form:", error);
      toast.error(t("createError"));
      return;
    }
  };

  const handleReset = () => {
    setTripFrom({
      trip_id: "", // 🔗 related trip
      area_id: "", // 🔗 related area
      point_type: "", // 🚚 load or unload
      loadUnloadSequence: "", // 🔢 sequence of stop
      reach_time: "", // ⏱ arrival time
      leave_time: "", // ⏱ departure time
      note: "",
      //   cr_by: "",
      //   app_by: "",
      //status: "active",
    });
  };

  return (
    <div>
      <div className="my-2 flex justify-end gap-4">
        <Link to="/trip-points">
          <Button
            icon="heroicons:arrow-left"
            title={t("back")}
            aria-label={t("back")}
            className="btn-sm bg-primary-500"
          />
        </Link>
      </div>
      <TripPointForm
        tripFrom={tripFrom}
        setTripFrom={setTripFrom}
        trips={trips}
        areas={areas}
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
