import { useTranslation } from "react-i18next";
import React from "react";
import { Link } from "react-router-dom";
import useWidth from "@/hooks/useWidth";

import MobileLogo from "@/assets/images/logo/MfondLoaderLOgo.png";
const Logo = () => {
  const { t } = useTranslation();
  const { width, breakpoints } = useWidth();

  return (
    <div>
      <Link to="/dashboard">
        {width >= breakpoints.xl ? (
          <div className="flex items-center gap-2.5">
            <img src={MobileLogo} alt={t("mainHeader.Transport")} className="h-9 w-9 object-contain" />
            <span className="bg-gradient-to-r from-emerald-600 from-0% via-emerald-500 via-[48%] to-red-600 to-[58%] bg-clip-text text-[26px] font-extrabold italic tracking-[-0.04em] text-transparent dark:from-emerald-300 dark:via-emerald-400 dark:to-red-400">{t("mainHeader.Transport")}</span>
          </div>
        ) : (
          <div className="logo-icon">
            <img src={MobileLogo} alt={t("mainHeader.Transport")} />
          </div>
        )}
      </Link>
    </div>
  );
};

export default Logo;
