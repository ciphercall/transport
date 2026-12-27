import { useState, useEffect } from "react";
import { toast } from "react-toastify";
import CreateFrom from "@/pages/tMaintenanceIssueTypes/from/CreateFrom.jsx";
import IssueTypeService from "@/services/IssueTypeService.js";
import { useTranslation } from "react-i18next";

export default function Create({ handleReload, poweredBy, data, setShow }) {
  const { t } = useTranslation();

  const [formData, setFormData] = useState({
    name: "",
    company_id: "",
    category: "",
    // severity_default: "",
    // sort_order: "",
    description: "",
  });

  // Pre-fill form if editing
  useEffect(() => {
    if (poweredBy === "edit" && data) {
      setFormData({
        name: data?.name,
        company_id: data?.company?.id,
        category: data?.category?.toLowerCase(),
        // severity_default: "",
        // sort_order: "",
        description: data?.description,
      });
    }
  }, [poweredBy, data]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    const payload = { ...formData };
    console.log("Payload:", payload);

    try {
      const svc = new IssueTypeService();
      if (poweredBy === "edit" && data?.id) {
        const res = await svc.update(data.id, payload);
        console.log("res", res);
        handleReload();
        toast.success(t("issueTypePage.updated_successfully"));
      } else {
        await svc.create(payload);
        handleReload();
        toast.success(t("issueTypePage.submitted_successfully"));
      }
      setShow(false);
    } catch (error) {
      console.error("Error submitting form:", error);
      toast.error(t("issueTypePage.submit_failed"));
    }
  };

  const handleReset = () => {
    setFormData({
      name: "",
      company_id: "",
      category: "",
      // severity_default: "",
      // sort_order: "",
      description: "",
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
            {t("issueTypePage.reset")}
          </button>
        )}

        <button
          type="button"
          className="rounded bg-green-500 px-4 py-2 font-bold text-white hover:bg-green-700"
          onClick={handleSubmit}
        >
          {t(poweredBy === "edit" ? "issueTypePage.update" : "issueTypePage.submit")}
        </button>
      </div>
    </div>
  );
}
