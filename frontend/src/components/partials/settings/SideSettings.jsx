import React, { Fragment } from "react";
import Icon from "@/components/ui/Icon";
import { useSelector, useDispatch } from "react-redux";
import { Transition } from "@headlessui/react";
import {
  handleCustomizerDefault,
  handleCustomizerQuick,
  handleCustomizerMaintenanceSidebar,
  handleCustomizerMovementsSidebar,
  handleCustomizerRequestSidebar,
  handleCustomizerSettlementSidebar,
} from "@/store/layout";
import SimpleBar from "simplebar-react";
import clsx from "clsx";
import { useTranslation } from "react-i18next";
import {
  AdjustmentsVerticalIcon,
  WrenchScrewdriverIcon,
} from "@heroicons/react/16/solid/index.js";

const SideSettings = ({
  children,
  poweredBy,
  className,
  width,
  reloading,
  handleReload,
}) => {
  const { t } = useTranslation("translation");
  // selectors
  const selectorMap = {
  "default-setting": (state) => state.layout.customizerDefault,
  "quick-setting": (state) => state.layout.customizerQuick,
  "maintenance-sidebar": (state) => state.layout.customizerMaintenanceSidebar,
  "movements-sidebar": (state) => state.layout.customizerMovementsSidebar,
  "request-sidebar": (state) => state.layout.customizerRequestSidebar,
  "settlement-sidebar": (state) => state.layout.customizerSettlementSidebar,
};
  const isOpen = useSelector((state) => {
    return selectorMap[poweredBy]?.(state) ?? false;
  });


  // dispatch
  const dispatch = useDispatch();
  const setCustomizer = (val) => {
    if (poweredBy === "default-setting") {
      dispatch(handleCustomizerDefault(val));
    } else if (poweredBy === "quick-setting") {
      dispatch(handleCustomizerQuick(val));
    } else if (poweredBy === "maintenance-sidebar") {
      dispatch(handleCustomizerMaintenanceSidebar(val));
    } else if (poweredBy === "movements-sidebar") {
      dispatch(handleCustomizerMovementsSidebar(val));
    } else if (poweredBy === "request-sidebar") {
      dispatch(handleCustomizerRequestSidebar(val));
    } else if (poweredBy === "settlement-sidebar") {
      dispatch(handleCustomizerSettlementSidebar(val));
    }
  };

  // titles
  const titles = {
    "request-sidebar": t("sideSettings.storeRequest"),
    "settlement-sidebar": t("sideSettings.settlement"),
    "maintenance-sidebar": t("sideSettings.maintenance"),
    "quick-setting": t("sideSettings.quick"),
    "movements-sidebar": t("sideSettings.movements"),
  };

  const sidebarConfig = {
    "quick-setting": {
      icon: AdjustmentsVerticalIcon,
      color: "bg-yellow-400",
    },
    "maintenance-sidebar": {
      icon: WrenchScrewdriverIcon,
      color: "bg-pink-500",
    },
    "movements-sidebar": {
      icon: WrenchScrewdriverIcon,
      color: "bg-amber-600",
    },
    "request-sidebar": {
      icon: WrenchScrewdriverIcon,
      color: "bg-amber-600",
    },
    "settlement-sidebar": {
      icon: WrenchScrewdriverIcon,
      color: "bg-amber-600",
    },
  };
  const config = sidebarConfig[poweredBy];


  return (
    <div>
      {!isOpen && (
        <span
          className={clsx(
            "cursor-pointer items-center px-2 py-2 text-sm font-medium shadow-deep",
            className,
          )}
          onClick={() => {
            setCustomizer(true);
            handleReload();
          }}
        >
          {poweredBy === "default-setting" && (
            <span className="flex items-center justify-center rounded-full bg-slate-800 shadow-md hover:bg-slate-700">
              <Icon
                icon="clarity:settings-line"
                className="h-6 w-6 animate-spin text-lg text-slate-50"
              />
            </span>
          )}

          {config && (
            <span className="ltr:ml relative hidden md:inline-block rtl:mr-1.5">
              <span
                className={`absolute inline-flex h-full w-full animate-ping rounded-full opacity-75 ${config.color}`}
              ></span>

              <config.icon className="h-6 w-6 text-slate-50" />
            </span>
          )}
        </span>
      )}

      <div
        className={clsx(
          "setting-wrapper fixed top-0 z-[9999] h-screen border border-slate-200 bg-white pb-[100px] shadow-base2 transition-all duration-150 dark:border-slate-700 dark:bg-slate-800 dark:shadow-base3 md:pb-6 ltr:right-0 rtl:left-0",
          width,
          isOpen
            ? "visible translate-x-0 opacity-100"
            : "invisible opacity-0 ltr:translate-x-full rtl:-translate-x-full",
        )}
      >
        <SimpleBar className="h-full px-2">
          <header className="-mx-6 flex items-center justify-between border-b border-slate-100 px-6 py-[15px] dark:border-slate-700">
            {poweredBy === "default-setting" && (
              <div>
                <span className="block text-xl font-medium text-slate-900 dark:text-[#eee]">
                  {t("sideSettings.themeCustomizer")}
                </span>
                <span className="block text-sm font-light text-[#68768A] dark:text-[#eee]">
                  {t("sideSettings.customizeHint")}
                </span>
              </div>
            )}

            {titles[poweredBy] && (
              <div>
                <span className="block text-xl font-medium uppercase text-slate-900 dark:text-[#eee]">
                  {titles[poweredBy]}
                </span>
              </div>
            )}

            <div
              className="cursor-pointer text-2xl text-slate-800 dark:text-slate-200"
              onClick={() => setCustomizer(false)}
            >
              <Icon icon="heroicons-outline:x" />
            </div>
          </header>

          {children}
        </SimpleBar>
      </div>

      <Transition as={Fragment} show={isOpen}>
        <div
          className="overlay fixed inset-0 z-[999] bg-white bg-opacity-0"
          onClick={() => setCustomizer(false)}
        ></div>
      </Transition>
    </div>
  );
};

export default SideSettings;
