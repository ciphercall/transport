import AddNewClintForm from "@/pages/Trips/from/AddNewClintFrom.jsx";
import AddNewSupplierForm from "@/pages/Trips/from/AddNewSupplierFrom.jsx";
import { useState } from "react";
import DealerService from "@/services/DealerService.js";
import { toast } from "react-toastify";
import { useTranslation } from "react-i18next";

export default function AddSupplierAndCustomer({
  onClose,
  onAdd,
  poweredBy: initialPoweredBy,
}) {
  const { t } = useTranslation("translation", { keyPrefix: "tripBookingPage" });
  const [poweredBy, setPoweredBy] = useState(initialPoweredBy || "supplier");

  const [formData, setFormData] = useState({
    name_bangla: "",
    name_english: "",
    phone: "",
    partnerGroup: "",
    shippingAddress: "",
    contactPerson: "",
  });

  console.log("formData", formData);

  const handleSubmit = async () => {
    // Validation
    if (!formData.name_english.trim()) return;

    const payload = {
      tradeName: formData.name_english,
      tradeNameBn: formData.name_bangla,
      phone: formData.phone,
      shippingAddress: formData.shippingAddress,
      dealerGroup: formData.partnerGroup,
      contactPerson: formData.contactPerson,
    };

    onAdd(payload.name_english);

    console.log("payload", payload);

    try {
      const dealerService = new DealerService();
      const res = await dealerService.create(payload);
      console.log(res);
      toast.success(t("partnerAddedSuccess"));
    } catch (error) {
      console.error("Error submitting form:", error);
      toast.error(t("partnerAddError"));
      return;
    }

    // Reset form
    setFormData({
      name_bangla: "",
      name_english: "",
      phone: "",
      partnerGroup: "",
      shippingAddress: "",
    });
    onClose();
  };

  return (
    <div className="space-y-4">
      {/* Conditional Form Rendering */}
      {poweredBy === "supplier" ? (
        <AddNewSupplierForm
          poweredBy={poweredBy}
          newSupplier={formData}
          setNewSupplier={setFormData}
        />
      ) : (
        <AddNewClintForm
          poweredBy={poweredBy}
          newClint={formData}
          setNewClint={setFormData}
        />
      )}

      {/* Submit Button */}
      <button
        onClick={handleSubmit}
        className="float-end mt-3 rounded bg-green-600 px-3 py-1 text-white hover:bg-green-700"
      >
        {t("add")}
      </button>
    </div>
  );
}
