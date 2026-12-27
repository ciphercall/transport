import React, { useState, useEffect } from "react";
import { toast } from "react-toastify";
import CreateFrom from "@/pages/tMaintenanceRequest/from/CreateFrom.jsx";
import TVMaintenanceRequestService from "@/services/TVMaintenanceRequestService.js";
import clsx from "clsx";
import BackButton from "@/components/ui/BackButton.jsx";
import ViewLast from "@/pages/tMaintenanceRequest/ViewLast.jsx";
import { useNavigate, useParams } from "react-router-dom";
// Redux
import { handleSidebarCollapsed } from "@/store/layout";
import { useDispatch } from "react-redux";
import { useTranslation } from "react-i18next";

export default function Create() {
  const { t } = useTranslation();
  const { id } = useParams();
  const navigate = useNavigate();

  //sidebar collapsed
  const dispatch = useDispatch();

  const [formData, setFormData] = useState({
    vehicle_id: "",
    request_date: new Date().toISOString().split("T")[0], // today date
    issue_type: "",
    priority: "",
    estimated_cost: "",
    approval_note: "",
    maintenanceOdometer: "0",
    description: "",
    requested_parts: [{ name: "", partId: "", qty: 1, price: "" }],
  });
  const [loading, setLoading] = useState(false);
  const [lastData, setLastData] = useState({});

  useEffect(() => {
    if (id) {
      const fetchData = async () => {
        try {
          const svc = new TVMaintenanceRequestService();
          const res = await svc.getOne(id);
          console.log("Fetched data for edit:", res);
          setFormData({
            vehicle_id: res.vehicle?.id || "",
            driver_id: res.employee?.employeeId || "",
            workshop_id: res.workshop?.id || "",
            request_date: res.request_date || "",
            issue_type: res.issue_type || "",
            priority: res.priority || "",
            estimated_cost: res.estimated_cost || "",
            approval_note: res.approval_note || "",
            maintenanceOdometer: res.maintenanceOdometer || "0",
            description: res.description || "",
            requested_parts: res.requested_parts?.length
              ? res.requested_parts.map((p) => ({
                  partId:
                    Number(p.partId) ||
                    Number(p.part_id) ||
                    Number(p.productId) ||
                    "",
                  name: p.name || p.partName || p.productName || "",
                  qty: p.qty || p.quantity || 1,
                  price: p.price || p.unit_price || "", // ← add this
                }))
              : [{ name: "", partId: "", qty: 1, price: "" }],
          });
        } catch (error) {
          console.error("Error fetching data for edit:", error);
          toast.error(t("maintenanceRequest.fetch_edit_failed"));
        }
      };

      fetchData();
    }
  }, [id, t]);

  // auto set estimated cost
  useEffect(() => {
    const parts = formData.requested_parts || [];

    const total = parts.reduce((sum, part) => {
      const price = parseFloat(part.price) || 0;
      const qty = parseFloat(part.qty) || 0;
      return sum + price * qty;
    }, 0);

    if (total > 0) {
      setFormData((prev) => ({
        ...prev,
        estimated_cost: total.toFixed(2),
      }));
    }
  }, [formData.requested_parts]);

  // Last data show select the vehicle
  useEffect(() => {
    if (!formData.vehicle_id) return;

    const fetchLastData = async () => {
      try {
        const svc = new TVMaintenanceRequestService();
        const res = await svc.getVehicleLastTwoMaintenanceData(
          formData.vehicle_id,
          formData.request_date,
        );

        console.log("Last 2 maintenance:", res);

        // 👉 if you want to store it
        setLastData(res);
      } catch (error) {
        console.error("Error setting last data:", error);
      }
    };

    fetchLastData();
  }, [formData.vehicle_id]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    const payload = { ...formData };
    console.log("Payload:", payload);

    try {
      setLoading(true);
      const svc = new TVMaintenanceRequestService();
      if (id) {
        const res = await svc.update(id, payload);
        console.log("res", res);
        navigate("/request-info");
        toast.success(t("maintenanceRequest.updated_successfully"));
      } else {
        await svc.create(payload);
        navigate("/request-info");
        toast.success(t("maintenanceRequest.submitted_successfully"));
      }
    } catch (error) {
      console.error("Error submitting form:", error);
      toast.error(t("maintenanceRequest.submit_failed"));
    } finally {
      setLoading(false);
    }
  };

  const handleReset = () => {
    setFormData({
      vehicle_id: "",
      driver_id: "",
      workshop_id: "",
      request_date: "",
      issue_type: "",
      priority: "",
      estimated_cost: "",
      approval_note: "",
      maintenanceOdometer: "0",
      description: "",
      requested_parts: [{ name: "", partId: "", qty: 1, price: "" }],
    });
  };

  // ---------------------------
  // sidebar collapsed
  // ---------------------------
  useEffect(() => {
    dispatch(handleSidebarCollapsed(true));
    return () => {
      dispatch(handleSidebarCollapsed(false));
    };
  }, []);

  return (
    <div>
      <div className="flex justify-end pb-4">
        <BackButton link={"/request-info"} />
      </div>
      <div className="grid-cols-2 gap-4 space-y-4 md:grid md:space-y-0">
        <div className="col-span-1">
          <CreateFrom
            id={id}
            fromData={formData}
            setFromData={setFormData}
            lastData={lastData}
          />

          <div className="mt-6 flex justify-end gap-2">
            <button
              type="button"
              className="rounded bg-red-500 px-4 py-2 font-bold text-white"
              onClick={handleReset}
            >
              {t("maintenanceRequest.reset")}
            </button>

            <button
              type="button"
              disabled={loading}
              onClick={handleSubmit}
              className={clsx(
                "flex items-center justify-center gap-2 rounded px-4 py-2 font-bold text-white",
                loading
                  ? "cursor-not-allowed bg-green-400"
                  : "bg-green-500 hover:bg-green-700",
              )}
            >
              {loading && (
                <span className="h-4 w-4 animate-spin rounded-full border-2 border-white border-t-transparent"></span>
              )}

              {id
                ? loading
                  ? t("maintenanceRequest.updating")
                  : t("maintenanceRequest.update")
                : loading
                  ? t("maintenanceRequest.submitting")
                  : t("maintenanceRequest.submit")}
            </button>
          </div>
        </div>
        <div className="col-span-1">
          <ViewLast data={lastData.data} />
        </div>
      </div>
    </div>
  );
}
