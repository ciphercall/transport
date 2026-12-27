import React from "react";
import SideSettings from "@/components/partials/settings/SideSettings.jsx";
import { cardData } from "@/components/partials/QuickSetting/data/data.js";
import clsx from "clsx";
import { Link } from "react-router-dom";
import { useTranslation } from "react-i18next";

export default function QuickSetting() {
  const [modal, setModal] = React.useState(false);
  const { t } = useTranslation("translation");
  const quickLabels = { "Trip Add": "tripAdd", Maintenance: "maintenance", "Supplier bill": "supplierBill", "Clint bill": "customerBill", Suspense: "suspense" };
  const handleClick = (name) => {
    if (name === "Payment") {
      setModal(true);
    } else if (name === "C.Order") {
      window.location.href = "/chicks-sale-create";
    }
  };

  return (
    <>
      <SideSettings
        className="fixed top-[7%] z-[888] flex translate-y-1/2 rotate-90 transform bg-cyan-600 ltr:right-0 ltr:rounded-b ltr:md:right-[-6px] rtl:left-0 rtl:rounded-t rtl:md:left-[-6px]"
        poweredBy="quick-setting"
        width="w-[300px] md:w-[400px]"
      >
        <div className="grid grid-cols-4 items-center gap-5 mt-5">
          {cardData.map((item, index) => (
            <div key={index} className="flex flex-col items-center">
              <Link to={item?.http}>
                <img
                  className={clsx(
                    "h-[70px] w-[70px] cursor-pointer rounded-lg transition duration-200 ease-in-out hover:scale-110",
                    item.color,
                  )}
                  src={item.logo}
                  alt={item.title}
                  onClick={() => handleClick(item.title)}
                />
                <p className="pt-2 text-xs font-semibold text-white">
                  {t(`sideSettings.quickItems.${quickLabels[item.title]}`, { defaultValue: item.title })}
                </p>
              </Link>
            </div>
          ))}
        </div>
      </SideSettings>

      {/*<Modal*/}
      {/*  activeModal={modal}*/}
      {/*  setActiveModal={() => setModal(false)}*/}
      {/*  onClose={() => setModal(false)}*/}
      {/*  distributionTable={true}*/}
      {/*  header={true}*/}
      {/*  labelClass="hidden"*/}
      {/*  className="rounded-xl md:max-w-5xl"*/}
      {/*>*/}
      {/*  <ReceivePaymentForm onClose={() => setModal(false)} />*/}
      {/*</Modal>*/}
    </>
  );
}
