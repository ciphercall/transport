import { useTranslation } from "react-i18next";
import React from "react";
import Icon from "@/components/ui/Icon";
import SwitchDark from "./Tools/SwitchDark";
import HorizentalMenu from "./Tools/HorizentalMenu";
import useWidth from "@/hooks/useWidth";
import useSidebar from "@/hooks/useSidebar";
import useNavbarType from "@/hooks/useNavbarType";
import useMenulayout from "@/hooks/useMenulayout";
import useSkin from "@/hooks/useSkin";
import Logo from "./Tools/Logo";
import SearchModal from "./Tools/SearchModal";
import Profile from "./Tools/Profile";
import Notification from "./Tools/Notification";
import Message from "./Tools/Message";
import Language from "./Tools/Language";
import useRtl from "@/hooks/useRtl";
import useMobileMenu from "@/hooks/useMobileMenu";
import MonoChrome from "./Tools/MonoChrome";
import HeaderCart from "./Tools/cart";
import LiveDateTime from "@/components/others/LiveDateTime.jsx";

const Header = ({ className = "custom-class" }) => {
  const { t } = useTranslation();
  const [collapsed, setMenuCollapsed] = useSidebar();
  const { width, breakpoints } = useWidth();
  const [navbarType] = useNavbarType();
  const navbarTypeClass = () => {
    switch (navbarType) {
      case "floating":
        return "floating  has-sticky-header";
      case "sticky":
        return "sticky top-0 z-[999]";
      case "static":
        return "static";
      case "hidden":
        return "hidden";
      default:
        return "sticky top-0";
    }
  };
  const [menuType] = useMenulayout();
  const [skin] = useSkin();
  const [isRtl] = useRtl();

  const [mobileMenu, setMobileMenu] = useMobileMenu();

  const handleOpenMobileMenu = () => {
    setMobileMenu(!mobileMenu);
  };

  const borderSwicthClass = () => {
    if (skin === "bordered" && navbarType !== "floating") {
      return "border-b border-slate-200 dark:border-slate-700";
    } else if (skin === "bordered" && navbarType === "floating") {
      return "border border-slate-200 dark:border-slate-700";
    } else {
      return "dark:border-b dark:border-slate-700 dark:border-opacity-60";
    }
  };
  return (
    <header className={className + " " + navbarTypeClass()}>
      <div
        className={` app-header md:px-6 px-[15px] border-b border-emerald-100/80 bg-[linear-gradient(105deg,#ffffff_0%,#f7fbf5_42%,#e5f3e5_100%)] shadow-[0_6px_24px_-16px_rgba(6,95,70,0.55)] dark:border-emerald-800/60 dark:bg-[linear-gradient(105deg,#043d31_0%,#06533f_48%,#073d34_100%)] dark:shadow-[0_8px_28px_-16px_rgba(0,0,0,0.75)]
        ${borderSwicthClass()}
             ${
               menuType === "vertical"
                 ? "h-[59px] py-0 lg:h-[73px]"
                 : menuType === "horizontal" && width >= breakpoints.xl
                   ? "py-4"
                   : "py-3 md:py-4"
             }
        `}
      >
        <div className={`flex h-full ${menuType === "horizontal" && width >= breakpoints.xl ? "flex-col" : "items-center justify-between"}`}>
          {/* For Vertical  */}

          {menuType === "vertical" && (
            <div className={`flex items-center md:space-x-4 space-x-2 rtl:space-x-reverse ${width < breakpoints.xl ? "min-w-0 flex-1" : "shrink-0"}`}>
              {collapsed && width >= breakpoints.xl && (
                <button
                  type="button"
                  className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full border border-emerald-200 bg-emerald-50 text-xl text-emerald-700 shadow-sm transition hover:border-emerald-300 hover:bg-emerald-100 focus:outline-none focus-visible:ring-2 focus-visible:ring-emerald-500 focus-visible:ring-offset-2 dark:border-emerald-300/70 dark:bg-emerald-300 dark:text-emerald-950 dark:hover:bg-emerald-200 dark:focus-visible:ring-emerald-300 dark:focus-visible:ring-offset-emerald-950"
                  onClick={() => setMenuCollapsed(!collapsed)}
                  aria-label={t("mainHeader.Expand sidebar")}
                  title={t("mainHeader.Expand sidebar")}
                >
                  {isRtl ? (
                    <Icon icon="akar-icons:arrow-left" />
                  ) : (
                    <Icon icon="akar-icons:arrow-right" />
                  )}
                </button>
              )}
              {width < breakpoints.xl && <Logo />}
              {/* open mobile menu handlaer*/}
              {width < breakpoints.xl && width >= breakpoints.md && (
                <div
                  className="cursor-pointer text-slate-900 dark:text-white text-2xl"
                  onClick={handleOpenMobileMenu}
                >
                  <Icon icon="heroicons-outline:menu-alt-3" />
                </div>
              )}
              {width < breakpoints.xl && (
                <div className="min-w-0 flex-1 px-2">
                  <SearchModal expanded compactExpanded />
                </div>
              )}
            </div>
          )}
          {menuType === "vertical" && width >= breakpoints.xl && (
            <div className="flex min-w-0 flex-1 justify-center px-3">
              <div className="w-[500px] min-w-[400px]">
                <SearchModal expanded compactExpanded />
              </div>
            </div>
          )}
          {/* For Horizontal  */}
          {menuType === "horizontal" && (
            <div className={`flex items-center space-x-4 rtl:space-x-reverse ${width >= breakpoints.xl ? "w-full min-w-0" : "w-full justify-between"}`}>
              <div className="flex items-center space-x-4 rtl:space-x-reverse">
                <Logo />
              {/* open mobile menu handlaer*/}
              {width < breakpoints.xl && (
                <div
                  className="cursor-pointer text-slate-900 dark:text-white text-2xl"
                  onClick={handleOpenMobileMenu}
                >
                  <Icon icon="heroicons-outline:menu-alt-3" />
                </div>
              )}
              </div>
              {width >= breakpoints.xl && (
                <>
                  <div className="min-w-0 flex-1">
                    <HorizentalMenu />
                  </div>
                  <div className="mx-auto w-[500px] min-w-[500px] shrink-0 px-3">
                    <SearchModal expanded />
                  </div>
                  <div className="nav-tools flex shrink-0 items-center space-x-3 border-l border-slate-200 pl-4 rtl:space-x-reverse rtl:border-l-0 rtl:border-r rtl:pl-0 rtl:pr-4 dark:border-slate-700">
                    <LiveDateTime />
                    <Language />
                    <SwitchDark />
                    <Profile />
                  </div>
                </>
              )}
            </div>
          )}
          {/*  Horizontal  Main Menu */}
          {/* Nav Tools  */}
          <div className={menuType === "horizontal" && width >= breakpoints.xl ? "hidden" : "nav-tools flex items-center lg:space-x-6 space-x-3 rtl:space-x-reverse"}>
            {width >= breakpoints.lg && <LiveDateTime />}
            <Language />
            <SwitchDark />
            {/*<MonoChrome />*/}
            {/*<HeaderCart />*/}
            {width >= breakpoints.md && <Message />}
            {width >= breakpoints.md && <Notification />}
            {width >= breakpoints.md && <Profile />}
            {width < breakpoints.md && (
              <div
                className="cursor-pointer text-slate-900 dark:text-white text-2xl"
                onClick={handleOpenMobileMenu}
              >
                <Icon icon="heroicons-outline:menu-alt-3" />
              </div>
            )}
          </div>
        </div>
      </div>
    </header>
  );
};

export default Header;
