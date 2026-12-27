import { useState, useEffect } from "react";
import { toast } from "react-toastify";
import CreateFrom from "@/pages/tWorkshop/from/CreateFrom.jsx";
import TWorkshopService from "@/services/TWorkshopService.js";
import { useTranslation } from "react-i18next";

export default function Create({ setShow, handleReload, poweredBy, data }) {
  const { t } = useTranslation();
  const [formData, setFormData] = useState({
    workshop_name: "",
    workshop_type: "",
    company_id: "",
    sector_id: "",
    partner_id: "",
    address: "",
    division_name: "",
    district_name: "",
    thana_name: "",
    latitude: "",
    longitude: "",
    contact_person: "",
    contact_phone: "",
    contact_email: "",
  });

  console.log("formData", formData);

  console.log("data", data);

  // Pre-fill form if editing
  useEffect(() => {
    if (poweredBy === "edit" && data) {
      setFormData({
        workshop_name: data.workshop_name || "",
        workshop_type: data.workshop_type || "",
        company_id: data?.company?.id || "",
        sector_id: data?.sector?.id || "",
        partner_id: data?.partner?.id || "",
        address: data?.address || "",
        division_name: data?.division_name || "",
        district_name: data?.district_name || "",
        thana_name: data?.thana_name || "",
        latitude: data?.latitude || "",
        longitude: data?.longitude || "",
        contact_person: data?.contact_person || "",
        contact_phone: data?.contact_phone || "",
        contact_email: data?.contact_email || "",
        note: data?.note || "",
      });
    }
  }, [poweredBy, data]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    const payload = { ...formData };
    console.log("Payload:", payload);

    try {
      const svc = new TWorkshopService();
      if (poweredBy === "edit" && data?.id) {
        const res = await svc.update(data.id, payload);
        console.log("res", res);
        handleReload();
        toast.success(t("workshopPage.updated_successfully"));
      } else {
        await svc.create(payload);
        handleReload();
        toast.success(t("workshopPage.submitted_successfully"));
      }
      setShow(false);
    } catch (error) {
      console.error("Error submitting form:", error);
      toast.error(t("workshopPage.submit_failed"));
    }
  };

  const handleReset = () => {
    setFormData({
      workshop_name: "",
      workshop_type: "",
      company_id: "",
      sector_id: "",
      partner_id: "",
      address: "",
      division_name: "",
      district_name: "",
      thana_name: "",
      latitude: "",
      longitude: "",
      contact_person: "",
      contact_phone: "",
      contact_email: "",
    });
  };

  return (
    <div>
      <CreateFrom fromData={formData} setFromData={setFormData} />

      <div className="mt-6 flex justify-end gap-2">
        <button
          type="button"
          className="rounded bg-green-500 px-4 py-2 font-bold text-white hover:bg-green-700"
          onClick={handleSubmit}
        >
          {t(poweredBy === "edit" ? "workshopPage.update" : "workshopPage.submit")}
        </button>
        {poweredBy !== "edit" && (
          <button
            type="button"
            className="rounded bg-red-500 px-4 py-2 font-bold text-white"
            onClick={handleReset}
          >
            {t("workshopPage.reset")}
          </button>
        )}
      </div>
    </div>
  );
}
