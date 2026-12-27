import React from "react";
import Radio from "@/components/ui/Radio";
import useNavbarType from "@/hooks/useNavbarType";
import { useTranslation } from "react-i18next";

const NavType = () => {
  const [navbarType, setNavbarType] = useNavbarType();
  const { t } = useTranslation("translation");
  const handleChange = (e) => {
    setNavbarType(e.target.value);
  };
  const navTypes = [
    {
      label: t("sideSettings.sticky"),
      value: "sticky",
    },
    {
      label: t("sideSettings.static"),
      value: "static",
    },
    {
      label: t("sideSettings.floating"),
      value: "floating",
    },
    {
      label: t("sideSettings.hidden"),
      value: "hidden",
    },
  ];

  return (
    <div>
      <h4 className="text-slate-600 text-base dark:text-slate-300 mb-2 font-normal">
        {t("sideSettings.navbarType")}
      </h4>
      <div className="grid md:grid-cols-4 grid-cols-1 gap-3">
        {navTypes?.map((item, index) => (
          <Radio
            key={index}
            label={item.label}
            name="navbarType"
            value={item.value}
            checked={navbarType === item.value}
            onChange={handleChange}
            className="h-4 w-4"
          />
        ))}
      </div>
    </div>
  );
};

export default NavType;
