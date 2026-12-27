import { useEffect, useState } from "react";
import { motion } from "framer-motion";
import { CloudArrowUpIcon } from "@heroicons/react/24/solid";
import TVDocService from "@/services/TVDocService";
import { toast } from "react-toastify";
import {
  DatePickerField,
  InputField,
  LabelField,
  SelectField,
  TextareaField,
} from "@/components/ui/FromField.jsx";
import { paperType } from "@/data/selectDemoData.js";
import TpVehiclesService from "@/services/TpVehiclesService";
import { useTranslation } from "react-i18next";

const tvDocService = new TVDocService();

export default function DocumentForm({
  setShow,
  data,
  poweredBy,
  handleReload,
}) {
  const { t } = useTranslation("translation", {
    keyPrefix: "vehicleDocumentsPage",
  });
  const [errors, setErrors] = useState({});
  const [formData, setFormData] = useState({
    // vehicleNo: data?.vehicleNo || "",
    id: "",
    vehicleId: "",
    type: "",
    docNo: "",
    issueDate: "",
    expiryDate: "",
    reminderDaysBefore: "",
    reference: "",
    notes: "",
    file: null,
  });

  // 🔹 Duplicate check
  const [existingDocs, setExistingDocs] = useState([]);
  useEffect(() => {
    tvDocService.getAll().then((res) => setExistingDocs(res?.data || []));
  }, []);

  const checkDuplicate = (updated) => {
    const { vehicleId, type, expiryDate } = updated;
    if (!vehicleId || !type || !expiryDate) return false;

    const isDuplicate = existingDocs.some(
      (d) =>
        d.vehicleId == vehicleId &&
        d.type === type &&
        d.expiryDate === expiryDate,
    );

    if (isDuplicate) {
      setErrors((prev) => ({
        ...prev,
        expiryDate: t("duplicate_error"),
      }));
      return true;
    }

    setErrors((prev) => ({ ...prev, expiryDate: "" }));
    return false;
  };

  const [tVehicles, setTVehicles] = useState([]);
  const tpVehiclesService = new TpVehiclesService();

  // 🔹 Load vehicle data
  useEffect(() => {
    tpVehiclesService.getAll().then((res) => {
      setTVehicles(
        (res?.data || []).map((v) => ({
          label: v.tVehicleNo,
          value: v.id,
        })),
      );
    });
  }, []);

  // ✅ Prefill form if editing
  useEffect(() => {
    if (poweredBy === "edit" && data) {
      setFormData({
        // vehicleNo: data.vehicleNo || "",
        id: data?.id || "",
        vehicleId: data.vehicleId || "",
        type: data.type || "",
        docNo: data.docNo || "",
        issueDate: data.issueDate || "",
        expiryDate: data.expiryDate || "",
        reminderDaysBefore: data.reminderDaysBefore || "",
        reference: data.reference || "",
        notes: data.notes || "",
        file: null, // handled separately if file preview needed
      });
    }
  }, [poweredBy, data]);

  // ✅ Handle input change
  const handleChange = (e) => {
    const { name, value } = e.target;
    const updated = { ...formData, [name]: value };
    setFormData(updated);
    setErrors((prev) => ({ ...prev, [name]: "" }));

    // 🔸 Check only when relevant fields change
    if (["vehicleId", "type"].includes(name)) {
      if (checkDuplicate(updated)) {
        setFormData((prev) => ({ ...prev, expiryDate: "" }));
      }
    }
  };

  // ✅ Handle date fields
  const handleDateChange = (name, value) => {
    const updated = { ...formData, [name]: value };
    setFormData(updated);
    setErrors((prev) => ({ ...prev, [name]: "" }));

    //
    if (name === "expiryDate") {
      if (checkDuplicate(updated)) {
        setFormData((prev) => ({ ...prev, expiryDate: "" }));
      }
    }
  };

  // ✅ Handle single file upload
  const handleFileChange = (e) => {
    const file = e.target.files[0];
    if (!file) return;

    if (file.size > 5 * 1024 * 1024) {
      toast.error(t("file_too_large"));
      return;
    }

    setFormData({ ...formData, file: file });
    e.target.value = ""; // allow same file selection again
  };

  // ✅ Handle file delete
  const handleFileDelete = () => {
    setFormData({ ...formData, file: null });
  };

  // ✅ Validation
  const validate = () => {
    const newErrors = {};
    if (!formData.type) newErrors.type = t("select_type_error");
    if (!formData.docNo) newErrors.docNo = t("document_no_error");
    if (!formData.issueDate) newErrors.issueDate = t("issue_date_error");
    if (!formData.expiryDate) newErrors.expiryDate = t("expiry_date_error");
    if (!formData.reminderDaysBefore)
      newErrors.reminderDaysBefore = t("reminder_error");
    if (!formData.reference) newErrors.reference = t("reference_error");
    if (poweredBy !== "edit" && !formData.file)
      newErrors.file = t("file_error");

    setErrors(newErrors);
    if (Object.keys(newErrors).length > 0) {
      toast.error(t("required_fields"));
      return false;
    }
    return true;
  };

  // ✅ Handle submit (create or update)
  const handleSubmit = async () => {
    if (!validate()) return;

    try {
      const payload = new FormData();

      Object.entries(formData).forEach(([key, value]) => {
        if (value !== null && key !== "file") {
          payload.append(key, value);
        }
      });

      // Append file
      if (formData.file) {
        payload.append("file", formData.file);
      }

      if (poweredBy === "edit" && data?.id) {
        await tvDocService.update(data.id, payload);
        handleReload();
        toast.success(t("document_updated"));
      } else {
        await tvDocService.create(payload);
        handleReload();
        toast.success(t("document_added"));
      }

      setShow(false);
    } catch (err) {
      console.error(err);
      toast.error(t("save_failed"));
    }
  };

  return (
    <div>
      {/* Input Fields */}
      <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
        {/* <div>
          <LabelField>{t("vehicle_no")}</LabelField>
          <InputField
            type="text"
            name="vehicleNo"
            placeholder="Enter Vehicle No..."
            value={formData.vehicleNo || ""}
            onChange={handleChange}
            disabled
            className={errors.vehicleNo ? "border-red-500" : ""}
          />
          {errors.vehicleNo && (
            <p className="text-xs text-red-500">{errors.vehicleNo}</p>
          )}
        </div> */}
        <div>
          <LabelField>Vehicle No</LabelField>
          <SelectField
            id="vehicleId"
            name="vehicleId"
            options={tVehicles}
            value={formData.vehicleId || ""}
            onChange={handleChange}
            className={errors.vehicleId ? "border-red-500" : ""}
          />
          {errors.vehicleId && (
            <p className="text-xs text-red-500">{errors.vehicleId}</p>
          )}
        </div>

        <div>
          <LabelField>{t("paper_type")}</LabelField>
          <SelectField
            name="type"
            options={paperType.map((option) => ({
              ...option,
              label: t(option.value, { defaultValue: option.label }),
            }))}
            value={formData.type || ""}
            onChange={handleChange}
            className={errors.type ? "border-red-500" : ""}
          />
          {errors.type && <p className="text-xs text-red-500">{errors.type}</p>}
        </div>

        <div>
          <LabelField>{t("document_no")}</LabelField>
          <InputField
            type="text"
            name="docNo"
            placeholder={t("enter_document_no")}
            value={formData.docNo || ""}
            onChange={handleChange}
            className={errors.docNo ? "border-red-500" : ""}
          />
          {errors.docNo && (
            <p className="text-xs text-red-500">{errors.docNo}</p>
          )}
        </div>

        <div>
          <LabelField>{t("issue_date")}</LabelField>
          <DatePickerField
            name="issueDate"
            value={formData.issueDate || ""}
            onChange={(date) => handleDateChange("issueDate", date)}
          />
          {errors.issueDate && (
            <p className="text-xs text-red-500">{errors.issueDate}</p>
          )}
        </div>

        <div>
          <LabelField>{t("expiry_date")}</LabelField>
          <DatePickerField
            name="expiryDate"
            value={formData.expiryDate || ""}
            onChange={(date) => handleDateChange("expiryDate", date)}
          />
          {errors.expiryDate && (
            <p className="text-xs text-red-500">{errors.expiryDate}</p>
          )}
        </div>

        <div>
          <LabelField>{t("reminder_days")}</LabelField>
          <InputField
            type="number"
            name="reminderDaysBefore"
            placeholder={t("enter_days")}
            value={formData.reminderDaysBefore || ""}
            onChange={handleChange}
            className={errors.reminderDaysBefore ? "border-red-500" : ""}
          />
          {errors.reminderDaysBefore && (
            <p className="text-xs text-red-500">{errors.reminderDaysBefore}</p>
          )}
        </div>

        <div>
          <LabelField>{t("reference")}</LabelField>
          <InputField
            type="text"
            name="reference"
            placeholder={t("enter_reference")}
            value={formData.reference || ""}
            onChange={handleChange}
            className={errors.reference ? "border-red-500" : ""}
          />
          {errors.reference && (
            <p className="text-xs text-red-500">{errors.reference}</p>
          )}
        </div>

        <div>
          <LabelField>{t("notes")}</LabelField>
          <TextareaField
            name="notes"
            placeholder={t("enter_notes")}
            value={formData.notes || ""}
            onChange={handleChange}
          />
        </div>
      </div>

      {/* File Upload */}
      <div className="mt-6">
        <LabelField>{t("upload_document")}</LabelField>

        <motion.div
          whileHover={{ scale: 1.02 }}
          whileTap={{ scale: 0.98 }}
          className="relative flex w-full cursor-pointer flex-col items-center justify-center rounded-lg border-2 border-dashed border-gray-300 p-6 text-center transition-all hover:border-blue-500 hover:bg-blue-50 dark:border-gray-600 dark:hover:bg-gray-800"
        >
          <motion.div
            animate={{ y: [0, -6, 0] }}
            transition={{ repeat: Infinity, duration: 1.5, ease: "easeInOut" }}
          >
            <CloudArrowUpIcon className="mb-2 h-10 w-10 text-blue-600 dark:text-blue-400" />
          </motion.div>
          <p className="text-sm text-gray-600 dark:text-gray-300">
            {t("upload_hint")}
          </p>

          <input
            type="file"
            name="file"
            accept=".jpg,.jpeg,.png,.pdf,.doc,.docx"
            onChange={handleFileChange}
            className="absolute inset-0 cursor-pointer opacity-0"
          />
        </motion.div>

        {/* Show selected or existing file */}
        {(formData.file || (poweredBy === "edit" && data?.filePath)) && (
          <div className="mt-3 flex items-center justify-between rounded bg-gray-100 p-2 dark:bg-gray-800">
            <span className="truncate">
              {formData.file
                ? formData.file.name
                : data.filePath?.split("/").pop()}
            </span>
            <button
              type="button"
              onClick={handleFileDelete}
              className="text-xs font-semibold text-red-500 hover:text-red-700"
            >
              {t("delete")}
            </button>
          </div>
        )}

        {errors.file && (
          <p className="mt-1 text-xs text-red-500">{errors.file}</p>
        )}
      </div>

      {/* Buttons */}
      <div className="mt-8 flex justify-end gap-4">
        <button
          onClick={() => setShow(false)}
          className="rounded bg-red-600 px-4 py-2 text-white hover:bg-red-700"
        >
          {t("cancel")}
        </button>

        <button
          onClick={handleSubmit}
          className="rounded bg-green-600 px-4 py-2 text-white hover:bg-green-700"
        >
          {poweredBy === "edit" ? t("update") : t("submit")}
        </button>
      </div>
    </div>
  );
}
