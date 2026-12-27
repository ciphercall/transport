import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import KmplForm from "./from/KmplFrom";
import AddProduct from "./AddProduct";
import VehicleDetails from "@/pages/maintenance/VehicleDetails.jsx";
import TVehicleKmplService from "@/services/TVehicleKmplService.js";
import { toast } from "react-toastify";
import { fuelTypes } from "@/data/selectDemoData.js";
import BackButton from "@/components/ui/BackButton.jsx";
import { useTranslation } from "react-i18next";

const tVehicleKmplService = new TVehicleKmplService();

export default function CreateKmpl({ KmplData, type }) {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const [typeSelect, setTypeSelect] = useState([]);

  const [formData, setFormData] = useState({
    company_id: "",
    vehicle_id: "",
    employee_id: "",
    record_date: new Date().toISOString().slice(0, 10),
    remarks: "",
    product_type: [],
    details: [],
  });

  // ------------------------------
  // 🟢 Auto-fill update mode
  // ------------------------------
  useEffect(() => {
    if (type !== "update" || !KmplData) return;

    const selectedFuelTypes =
      KmplData.details
        ?.map((d) =>
          fuelTypes.find(
            (f) => f.value.toLowerCase() === d.fuel_type.toLowerCase(),
          ),
        )
        .filter(Boolean) || [];

    setTypeSelect(selectedFuelTypes);

    setFormData({
      company_id: KmplData.company?.id || "",
      vehicle_id: KmplData.vehicle?.id || "",
      employee_id: KmplData.employee?.employeeId || "",
      record_date: KmplData.record_date?.slice(0, 10) || "",
      remarks: KmplData.remarks || "",
      product_type: selectedFuelTypes.map((f) => f.value),
      details:
        KmplData.details?.map((d) => ({
          id: d.id,
          fuel_type: d.fuel_type,
          standard_kmpl: d.standard_kmpl,
          is_active: d.is_active,
        })) || [],
    });
  }, [KmplData, type]);

  console.log("kmpl data", KmplData);

  // ------------------------------
  // Generate/update details based on selected fuel types
  useEffect(() => {
    if (!typeSelect.length) return;

    setFormData((prev) => {
      const newDetails = typeSelect.map((fuel, index) => {
        const oldRow = prev.details.find(
          (item) => item.fuel_type === fuel.value,
        );
        return {
          id: oldRow?.id || Date.now() + index,
          fuel_type: fuel.value,
          standard_kmpl: oldRow?.standard_kmpl || "",
          is_active: oldRow?.is_active ?? true,
        };
      });
      return { ...prev, details: newDetails };
    });
  }, [typeSelect]);

  const removeProduct = (rowId) => {
    setFormData((prev) => ({
      ...prev,
      details: prev.details.filter((item) => item.id !== rowId),
    }));
  };

  const updateQuantity = (rowId, { field, value }) => {
    setFormData((prev) => ({
      ...prev,
      details: prev.details.map((item) =>
        item.id === rowId ? { ...item, [field]: value } : item,
      ),
    }));
  };

  const handleSubmit = async () => {
    const payload = {
      company_id: formData.company_id,
      vehicle_id: formData.vehicle_id,
      employee_id: formData.employee_id,
      record_date: formData.record_date,
      remarks: formData.remarks,
      details: formData.details.map((item) => ({
        fuel_type: item.fuel_type,
        standard_kmpl: item.standard_kmpl,
        is_active: item.is_active,
      })),
    };

    try {
      if (type === "update") {
        await tVehicleKmplService.update(KmplData.id, payload);
        toast.success(t("kmplPage.updatedSuccessfully"));
      } else {
        await tVehicleKmplService.create(payload);
        toast.success(t("kmplPage.createdSuccessfully"));
      }

      navigate("/kmpl-info");
    } catch (error) {
      console.error(error);
      toast.error(t("kmplPage.submissionFailed"));
    }
  };

  const handleReset = () => {
    setFormData({
      company_id: "",
      vehicle_id: "",
      employee_id: "",
      record_date: "",
      remarks: "",
      product_type: [],
      details: [],
    });
    setTypeSelect([]);
  };

  return (
    <div>
      <div className="flex justify-between pb-4">
        <p className="text-2xl font-semibold">
          {t(type === "update" ? "kmplPage.updateKmpl" : "kmplPage.createKmpl")}
        </p>
        <BackButton link="/kmpl-info" />
      </div>

      <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
        <div className="col-span-2 space-y-4">
          <KmplForm
            formData={formData}
            setFormData={setFormData}
            typeSelect={typeSelect}
            setTypeSelect={setTypeSelect}
          />
          <div className="block md:hidden">
            <VehicleDetails />
          </div>
          <AddProduct
            details={formData.details}
            removeProduct={removeProduct}
            updateQuantity={updateQuantity}
            typeSelect={typeSelect}
            handleSubmmit={handleSubmit}
            handleReset={handleReset}
            type={type}
          />
        </div>
        <div className="hidden md:col-span-1 md:block">
          <VehicleDetails />
        </div>
      </div>
    </div>
  );
}
