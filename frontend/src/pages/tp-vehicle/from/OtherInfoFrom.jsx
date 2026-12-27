import { useState } from "react";
import { motion } from "framer-motion";
import {
  CloudArrowUpIcon,
  PlusIcon,
  TrashIcon,
} from "@heroicons/react/24/solid";
import { toast } from "react-toastify";
import Card from "@/pages/Trips/Card.jsx";
import {
  DatePickerField,
  InputField,
  LabelField,
  SelectField,
  TextareaField,
} from "@/components/ui/FromField.jsx";
import { paperType } from "@/data/selectDemoData.js";
import { useTranslation } from "react-i18next";

export default function OtherInfoForm({
  formData,
  setFormData,
  onAdd,
  onDelete,
  showDelete,
  index,
  showAdd,
}) {
  const { t } = useTranslation("translation", {
    keyPrefix: "vehicleCreatePage",
  });
  const [errors, setErrors] = useState({});

  // ✅ Handle input change
  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData({ ...formData, [name]: value });
    setErrors((prev) => ({ ...prev, [name]: "" }));
  };

  // ✅ Handle single file upload
  const handleFileChange = (e) => {
    const file = e.target.files[0];
    if (!file) return;

    if (file.size > 5 * 1024 * 1024) {
      toast.error(t("file_too_large"));
      return;
    }

    setFormData({ ...formData, filePath: file });
    e.target.value = ""; // allow same file selection again
  };

  // ✅ Handle file delete
  const handleFileDelete = () => {
    setFormData({ ...formData, filePath: null });
  };

  // ✅ Validation
  const validate = () => {
    const newErrors = {};
    if (!formData.type) newErrors.type = t("select_type_error");
    if (!formData.docNo) newErrors.docNo = t("doc_number_error");
    if (!formData.issueDate) newErrors.issueDate = t("issue_date_error");
    if (!formData.expiryDate) newErrors.expiryDate = t("expiry_date_error");
    if (!formData.reminderDaysBefore)
      newErrors.reminderDaysBefore = t("reminder_error");
    if (!formData.reference) newErrors.reference = t("reference_error");
    if (!formData.filePath) newErrors.filePath = t("file_error");

    setErrors(newErrors);
    if (Object.keys(newErrors).length > 0) {
      toast.error(t("required_fields"));
      return false;
    }
    return true;
  };

  const handleAddClick = () => {
    if (validate()) onAdd();
  };

  return (
    <Card className="relative mt-10 shadow-lg" title={t("document", { index })}>
      {/* Buttons */}
      <div className="absolute right-4 top-4 flex gap-2">
        {showAdd && (
          <motion.button
            whileHover={{ scale: 1.1 }}
            whileTap={{ scale: 0.9 }}
            onClick={handleAddClick}
            className="rounded bg-green-500 p-1 text-white hover:bg-green-600"
            title={t("add_form")}
          >
            <PlusIcon className="h-6 w-6" />
          </motion.button>
        )}

        {showDelete && (
          <motion.button
            whileHover={{ scale: 1.1 }}
            whileTap={{ scale: 0.9 }}
            onClick={onDelete}
            className="rounded bg-red-500 p-1 text-white hover:bg-red-600"
            title={t("delete_form")}
          >
            <TrashIcon className="h-6 w-6" />
          </motion.button>
        )}
      </div>

      {/* Input Fields */}
      <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
        <div>
          <LabelField>{t("paper_type")}</LabelField>
          <SelectField
            name="type"
            options={paperType}
            value={formData.type || ""}
            onChange={handleChange}
            className={errors.type ? "border-red-500" : ""}
          />
          {errors.type && <p className="text-xs text-red-500">{errors.type}</p>}
        </div>

        <div>
          <LabelField>{t("doc_number")}</LabelField>
          <InputField
            type="text"
            name="docNo"
            placeholder={t("doc_number_placeholder")}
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
            onChange={(date) =>
              handleChange({ target: { name: "issueDate", value: date } })
            }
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
            onChange={(date) =>
              handleChange({ target: { name: "expiryDate", value: date } })
            }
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
            placeholder={t("days_placeholder")}
            value={formData.reminderDaysBefore || ""}
            onChange={handleChange}
          />
          {errors.reminderDaysBefore && (
            <p className="text-xs text-rose-500">{errors.reminderDaysBefore}</p>
          )}
        </div>

        <div>
          <LabelField>{t("reference")}</LabelField>
          <InputField
            type="text"
            name="reference"
            placeholder={t("reference_placeholder")}
            value={formData.reference || ""}
            onChange={handleChange}
          />
          {errors.reference && (
            <p className="text-xs text-red-500">{errors.reference}</p>
          )}
        </div>

        <div>
          <LabelField>{t("notes")}</LabelField>
          <TextareaField
            name="notes"
            placeholder={t("notes_placeholder")}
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
            name="filePath"
            accept=".jpg,.jpeg,.png,.pdf,.doc,.docx"
            onChange={handleFileChange}
            className="absolute inset-0 cursor-pointer opacity-0"
          />
        </motion.div>

        {/* Show selected file */}
        {/*{formData.filePath && (*/}
        {/*  <div className="mt-3 flex items-center justify-between rounded bg-gray-100 p-2 dark:bg-gray-800">*/}
        {/*    <span className="truncate">{formData.filePath.name}</span>*/}
        {/*    <button*/}
        {/*      type="button"*/}
        {/*      onClick={handleFileDelete}*/}
        {/*      className="text-xs font-semibold text-red-500 hover:text-red-700"*/}
        {/*    >*/}
        {/*      Delete*/}
        {/*    </button>*/}
        {/*  </div>*/}
        {/*)}*/}

        {formData.filePath && (
          <div className="mt-3 flex items-center justify-between rounded bg-gray-100 p-2 dark:bg-gray-800">
            <span className="truncate">
              {typeof formData.filePath === "string"
                ? formData.filePath.split("/").pop()
                : formData.filePath.name}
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

        {errors.filePath && (
          <p className="mt-1 text-xs text-red-500">{errors.filePath}</p>
        )}
      </div>
    </Card>
  );
}
