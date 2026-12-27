import { useState, useEffect } from "react";
import { toast } from "react-toastify";
import CreateFrom from "@/pages/tMaintenanceRequest/from/CreateFrom.jsx";
import TVMaintenanceRequestService from "@/services/TVMaintenanceRequestService.js";

export default function Create({ setShow, handleReload, poweredBy, data }) {
  const [formData, setFormData] = useState({
    vehicle_id: 20,
    request_date: new Date().toISOString().split("T")[0], // today date
    issue_type: "",
    priority: "",
    estimated_cost: "",
    approval_note: "",
    description: "",
    requested_parts: [{ part: "", qty: 1 }],
  });

  console.log("data", data);

  // Pre-fill form if editing
  useEffect(() => {
    if (poweredBy === "edit" && data) {
      setFormData({
        vehicle_id: data.vehicle?.id || "",
        driver_id: data.employee?.id || "",
        workshop_id: data.workshop?.id || "",
        request_date: data.request_date || "",
        issue_type: data.issue_type || "",
        priority: data.priority || "",
        estimated_cost: data.estimated_cost || "",
        approval_note: data.approval_note || "",
        description: data.description || "",
        requested_parts: data.requested_parts
          ? Array.isArray(data.requested_parts)
            ? data.requested_parts
            : [{ part: data.requested_parts, qty: 1 }]
          : [{ part: "", qty: 1 }],
      });
    }
  }, [poweredBy, data]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    const payload = { ...formData };
    console.log("Payload:", payload);

    try {
      const svc = new TVMaintenanceRequestService();
      if (poweredBy === "edit" && data?.id) {
        const res = await svc.update(data.id, payload);
        console.log("res", res);
        handleReload();
        toast.success("Form updated successfully!");
      } else {
        await svc.create(payload);
        handleReload();
        toast.success("Form submitted successfully!");
      }
      setShow(false);
    } catch (error) {
      console.error("Error submitting form:", error);
      toast.error("Error submitting form. Please try again.");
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
      description: "",
      requested_parts: [{ part: "", qty: 1 }],
    });
  };

  return (
    <div>
      <CreateFrom fromData={formData} setFromData={setFormData} />

      <div className="mt-6 flex justify-end gap-2">
        {poweredBy !== "edit" && (
          <button
            type="button"
            className="rounded bg-red-500 px-4 py-2 font-bold text-white"
            onClick={handleReset}
          >
            Reset
          </button>
        )}

        <button
          type="button"
          className="rounded bg-green-500 px-4 py-2 font-bold text-white hover:bg-green-700"
          onClick={handleSubmit}
        >
          {poweredBy === "edit" ? "Update" : "Submit"}
        </button>
      </div>
    </div>
  );
}
