import { useTranslation } from "react-i18next";
import companyLogo from "@/assets/images/logo/peoples agro.png";

export default function HeaderCom({ showLogo = true }) {
  const { t } = useTranslation();

  return (
    <div className={`relative mb-3 w-full border-b border-slate-400 pb-3 text-slate-900 ${showLogo ? "min-h-[88px] px-24" : ""}`}>
      {showLogo && (
        <img
          src={companyLogo}
          alt="Company logo"
          className="absolute left-0 top-0 h-20 w-20 object-contain"
          style={{ filter: "grayscale(1)" }}
        />
      )}
      <p className="text-center text-2xl font-bold uppercase tracking-wide text-slate-900">
        {t("companyHeader.company_name")}
      </p>

      <p className="mt-2 text-center text-xs">
        <span className="font-semibold">{t("companyHeader.office")}:</span>{" "}
        {t("companyHeader.office_address")}{" "}
        <span className="font-semibold">{t("companyHeader.phone")}:</span>{" "}
        {t("companyHeader.office_phone")}
      </p>

      <p className="mt-1 text-center text-sm">
        <span className="font-semibold">{t("companyHeader.feed_mill")}:</span>{" "}
        {t("companyHeader.feed_mill_address")}{" "}
        <span className="font-semibold">{t("companyHeader.mobile")}:</span>{" "}
        {t("companyHeader.feed_mill_mobile")}
      </p>
    </div>
  );
}
