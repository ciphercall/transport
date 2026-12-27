import React from "react";
import Switch from "@/components/ui/Switch";
import useMenuHidden from "@/hooks/useMenuHidden";
import { useTranslation } from "react-i18next";

const MenuHidden = () => {
  const [menuHidden, setMenuHidden] = useMenuHidden();
  const { t } = useTranslation("translation");
  return (
    <div className=" flex justify-between">
      <div className="text-slate-600 text-base dark:text-slate-300 font-normal">
        {t("sideSettings.menuHidden")}
      </div>
      <Switch
        value={menuHidden}
        onChange={() => setMenuHidden(!menuHidden)}
        id="semi_nav_tools3"
      />
    </div>
  );
};

export default MenuHidden;
