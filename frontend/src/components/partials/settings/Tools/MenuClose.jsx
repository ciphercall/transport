import React from "react";
import Switch from "@/components/ui/Switch";
import useSidebar from "@/hooks/useSidebar";
import { useTranslation } from "react-i18next";

const MenuClose = () => {
  const [collapsed, setMenuCollapsed] = useSidebar();
  const { t } = useTranslation("translation");
  return (
    <div className=" flex justify-between">
      <div className="text-slate-600 text-base dark:text-slate-300 font-normal">
        {t("sideSettings.menuCollapsed")}
      </div>
      <Switch
        value={collapsed}
        onChange={() => setMenuCollapsed(!collapsed)}
        id="semi_nav_tools2"
      />
    </div>
  );
};

export default MenuClose;
