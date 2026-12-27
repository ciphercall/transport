import { useState, useEffect } from "react";
import { useParams, useNavigate, Link } from "react-router-dom";
import { toast } from "react-toastify";
import Button from "@/components/ui/Button";
import TripPointUpdate from "./Form/TripPointUpdate";

// Services
import TripPointService from "@/services/TripPointService";
import { useTranslation } from "react-i18next";

const tripPointService = new TripPointService();

export default function UpdateTripPoint() {
  const { t } = useTranslation("translation", { keyPrefix: "tripPointsPage" });
  const { id } = useParams();
  const navigate = useNavigate();

  const [tripFrom, setTripFrom] = useState({
    trip_id: "",
    area_id: "",
    point_type: "",
    loadUnloadSequence: "",
    reach_time: "",
    leave_time: "",
    note: "",
    cr_by: "",
    app_by: "",
    // status: "active",
  });
  // 🔹 Load existing area data for update
  useEffect(() => {
    (async () => {
      try {
        const res = await tripPointService.getOne(id);
        console.log(" res from API:", res);

        // this is the key fix
        const data = res.data ? res.data : res;

        console.log(" Loaded Trip Point data:", data);

        setTripFrom({
          trip_id: data.trip?.id || "",
          area_id: data.area?.id || "",
          point_type: data.point_type || "",
          loadUnloadSequence: data.loadUnloadSequence || "",
          reach_time: data.reach_time || "",
          leave_time: data.leave_time || "",
          note: data.note || "",
          //   status: data.status || "",
        });
      } catch (err) {
        console.error("❌ Error loading data:", err);
        toast.error(t("loadError"));
      }
    })();
  }, [id, t]);

  // 🔹 Handle Update Submit
  const handleUpdate = async (e) => {
    e.preventDefault();

    try {
      const payload = { ...tripFrom };
      await tripPointService.update(id, payload);
      toast.success(t("updateSuccess"));
      navigate("/trip-points");
    } catch (error) {
      console.error("Error updating:", error);
      toast.error(t("updateError"));
    }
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

      <TripPointUpdate tripFrom={tripFrom} setTripFrom={setTripFrom} />

      <div className="mt-6 flex justify-end gap-2">
        <button
          className="rounded bg-green-500 px-4 py-2 font-bold text-white hover:bg-green-700"
          onClick={handleUpdate}
        >
          {t("update")}
        </button>
      </div>
    </div>
  );
}
