import { formatDate } from "@/utils/date.js";
import { useTranslation } from "react-i18next";

export const IssueTypeView = ({ data }) => {
  const { t } = useTranslation();
  const {
    code,
    name,
    company,
    category,
    severity_default,
    is_active,
    sort_order,
    description,
    created_at,
    updated_at,
  } = data || {};

  return (
    <div className="p-6 text-sm">
      <div className="mb-6 grid grid-cols-2 gap-4">
        <p>
          <strong>{t("issueTypePage.code")}:</strong> {code || "-"}
        </p>
        <p>
          <strong>{t("issueTypePage.name")}:</strong> {name || "-"}
        </p>
        <p>
          <strong>{t("issueTypePage.company")}:</strong> {company?.nameEn || "-"}
        </p>
        <p>
          <strong>{t("issueTypePage.category")}:</strong> {t("issueTypePage." + category, { defaultValue: category || "-" })}
        </p>
        <p>
          <strong>{t("issueTypePage.severity")}:</strong> {severity_default ?? "-"}
        </p>
        <p>
          <strong>{t("issueTypePage.status")}:</strong>{" "}
          <span
            className={`rounded px-2 py-1 text-xs ${
              is_active
                ? "bg-green-100 text-green-700"
                : "bg-red-100 text-red-600"
            }`}
          >
            {t(is_active ? "issueTypePage.active" : "issueTypePage.inactive")}
          </span>
        </p>
        <p>
          <strong>{t("issueTypePage.sort_order")}:</strong> {sort_order ?? "-"}
        </p>
        <p>
          <strong>{t("issueTypePage.created_at")}:</strong> {formatDate(created_at) || "-"}
        </p>
      </div>

      <div>
        <p className="mb-2 font-semibold">{t("issueTypePage.description")}</p>
        <div className="border-black min-h-[60px] border p-3">
          {description || "-"}
        </div>
      </div>
    </div>
  );
};

export const IssueTypePrint = ({ data }) => {
  const { t } = useTranslation();
  const {
    code,
    name,
    company,
    category,
    severity_default,
    is_active,
    sort_order,
    description,
  } = data || {};

  return (
    <div className="p-6 text-sm">
      <h2 className="mb-6 text-center text-lg font-bold">{t("issueTypePage.issue_type_details")}</h2>

      <div className="mb-6 grid grid-cols-2 gap-4">
        <p>
          <strong>{t("issueTypePage.code")}:</strong> {code || "-"}
        </p>
        <p>
          <strong>{t("issueTypePage.name")}:</strong> {name || "-"}
        </p>
        <p>
          <strong>{t("issueTypePage.company")}:</strong> {company?.nameEn || "-"}
        </p>
        <p>
          <strong>{t("issueTypePage.category")}:</strong> {t("issueTypePage." + category, { defaultValue: category || "-" })}
        </p>
        <p>
          <strong>{t("issueTypePage.severity")}:</strong> {severity_default ?? "-"}
        </p>
        <p>
          <strong>{t("issueTypePage.status")}:</strong> {t(is_active ? "issueTypePage.active" : "issueTypePage.inactive")}
        </p>
        <p>
          <strong>{t("issueTypePage.sort_order")}:</strong> {sort_order ?? "-"}
        </p>
      </div>

      <div className="mb-10">
        <p className="mb-1 font-semibold">{t("issueTypePage.description")}</p>
        <div className="border-black min-h-[60px] border p-3">
          {description || "-"}
        </div>
      </div>

      {/* Signature */}
      <div className="mt-12 flex justify-between text-xs">
        <div>
          <p>________________________</p>
          <p>{t("issueTypePage.authorized_signature")}</p>
        </div>
        <div>
          <p>________________________</p>
          <p>{t("issueTypePage.date")}</p>
        </div>
      </div>
    </div>
  );
};
