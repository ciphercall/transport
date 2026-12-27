import { LabelField, SelectField } from "@/components/ui/FromField";
import Modal from "@/components/ui/Modal";
import TripPointService from "@/services/TripPointService";
import { useEffect, useState } from "react";
import { toast } from "react-toastify";

const tripPointService = new TripPointService();

const statusOptions = [
  { label: "Active", value: "active" },
  // { label: "Maintenance", value: "maintenance" },
  { label: "Inactive", value: "inactive" },
  // { label: "Retired", value: "retired" },
];

export default function UpdateStatusFrom({ selected, setSelected, tpData }) {
  const [formData, setFormData] = useState({ status: "" });
  const [selectedArea, setSelectedArea] = useState(null);

  // 🟢 Auto-set selected area and status when modal opens
  useEffect(() => {
    if (selected?.id && Array.isArray(tpData)) {
      const area = tpData.find((item) => item.id === selected.id);
      if (area) {
        setSelectedArea(area);
        setFormData({ status: area.status });
      }
    }
  }, [selected, tpData]);

  // 🟢 Submit handler
  const handleSubmit = async () => {
    if (!selectedArea) {
      toast.error("No tp selected");
      return;
    }

    try {
      const payload = {
        id: selectedArea.id,
        status: formData.status,
      };

      console.log("Update payload:", payload);

      // Call your API function
      const res = await tripPointService.updateStatus(
        payload.id,
        payload.status,
      );

      if (res?.success) {
        toast.success("Status updated successfully!");
      } else {
        toast.info(res?.message || "Status updated.");
      }

      // Close modal
      setSelected(null);
    } catch (error) {
      console.error("Update failed:", error);
      toast.error("Failed to update status!");
    }
  };

  if (!selectedArea) return null;

  return (
    <Modal
      activeModal={selected?.value === "status"}
      onClose={() => setSelected(null)}
      title="Update Trip Point Status"
      centered
      className="max-w-2xl rounded-xl"
      onSubmit={handleSubmit}
      labelClass="hidden"
    >
      {/* 🟢 Status update select */}
      <LabelField htmlFor="status">Status</LabelField>
      <SelectField
        name="status"
        id="status"
        value={formData.status}
        options={statusOptions}
        onChange={(e) =>
          setFormData({
            ...formData,
            status: e.target.value,
          })
        }
      />

      <div className="mt-6 flex justify-end gap-2">
        <button
          type="button"
          onClick={() => setSelected(null)}
          className="rounded-md bg-red-500 px-4 py-2 text-white hover:bg-red-600"
        >
          Cancel
        </button>
        <button
          type="button"
          onClick={handleSubmit}
          className="rounded-md bg-green-500 px-4 py-2 text-white hover:bg-green-600"
        >
          Update
        </button>
      </div>
    </Modal>
  );
}
