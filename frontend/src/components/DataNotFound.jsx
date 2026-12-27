import { FaceFrownIcon } from "@heroicons/react/24/outline";
import { useTranslation } from "react-i18next";

export const DataNotFound = () => {
  const { t } = useTranslation();
  return (
    <div className="flex flex-col items-center justify-center py-4 md:py-10">
      <FaceFrownIcon className="mx-auto h-12 w-12 text-slate-400 md:h-16 md:w-16" />
      <p className="mt-2 text-center text-slate-500">
        {t("tripInformationPage.no_records")}
      </p>
    </div>
  );
};
