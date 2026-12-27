import { useTranslation } from "react-i18next";
import React, { useRef, useEffect, useState } from "react";
import { useSelector } from "react-redux";
import Navmenu from "./Navmenu";
import { menuItems } from "@/constant/data";
import SimpleBar from "simplebar-react";
import useSemiDark from "@/hooks/useSemiDark";
import useSkin from "@/hooks/useSkin";
import useDarkMode from "@/hooks/useDarkMode";
import { Link } from "react-router-dom";
import useMobileMenu from "@/hooks/useMobileMenu";
import Icon from "@/components/ui/Icon";
import MobileLogo from "@/assets/images/logo/MfondLoaderLOgo.png";
import MobileLogoWhite from "@/assets/images/logo/MfondLoaderLOgo.png";
import UserAvatar from "@/assets/images/users/default-male-avatar.png";
import svgRabitImage from "@/assets/images/svg/rabit.svg";
import { clearCache } from "@/helpers/cacheHelpers";
import useCacheClear from "@/hooks/useCacheClear";

// 1) Import your logout hook here:
import useLogout from "@/hooks/useLogout";

const MobileMenu = ({ className = "custom-class" }) => {
  const { clearing } = useCacheClear();
  const { t } = useTranslation();
  const scrollableNodeRef = useRef();
  const [scroll, setScroll] = useState(false);

  useEffect(() => {
    const scrollableNode = scrollableNodeRef.current;
    if (!scrollableNode) return;

    const handleScroll = () => {
      setScroll(scrollableNode.scrollTop > 0);
    };

    scrollableNode.addEventListener("scroll", handleScroll);
    return () => scrollableNode.removeEventListener("scroll", handleScroll);
  }, []);

  const [isSemiDark] = useSemiDark();
  const [skin] = useSkin();
  const [isDark] = useDarkMode();
  const [mobileMenu, setMobileMenu] = useMobileMenu();
  const { user } = useSelector((state) => state.auth);

  // 2) Use the custom logout hook
  const logout = useLogout();
  const handleClearCache = async () => {
    await clearCache(t);
  };

  return (
    <div
      className={`${className} fixed top-0 h-full w-[248px] max-w-[85vw] border-r border-emerald-100/80 bg-[radial-gradient(circle_at_95%_10%,rgba(220,38,38,0.10)_0%,transparent_30%),radial-gradient(circle_at_10%_0%,#ffffff_0%,transparent_32%),linear-gradient(155deg,#f1f8ee_0%,#e2f0df_52%,#d1e6d3_100%)] shadow-[12px_0_40px_-20px_rgba(6,95,70,0.7)] transition-all duration-300 dark:border-emerald-800/60 dark:bg-[radial-gradient(circle_at_92%_12%,rgba(239,68,68,0.38)_0%,rgba(185,28,28,0.20)_22%,transparent_46%),radial-gradient(circle_at_10%_0%,#08745a_0%,transparent_34%),linear-gradient(155deg,#07533f_0%,#064536_55%,#032f28_100%)]`}
    >
      <div className="logo-segment z-[9] flex h-[59px] items-center justify-between border-b border-emerald-100/70 bg-white/45 px-4 backdrop-blur-sm dark:border-emerald-800/50 dark:bg-emerald-950/10 lg:h-[73px]">
        <Link to="/dashboard">
          <div className="flex items-center space-x-4">
            <div className="logo-icon">
              {!isDark && !isSemiDark ? (
                <img src={MobileLogo} alt="" />
              ) : (
                <img src={MobileLogoWhite} alt="" />
              )}
            </div>
            <div>
              <h1 className="text-xl font-semibold text-slate-900 dark:text-slate-100">
                {t("mainHeader.PPHL Sales")}
              </h1>
            </div>
          </div>
        </Link>
        <button
          type="button"
          aria-label={t("mainHeader.Close sidebar")}
          onClick={() => setMobileMenu(!mobileMenu)}
          className="cursor-pointer text-2xl text-slate-900 dark:text-white"
        >
          <Icon icon="heroicons:x-mark" />
        </button>
      </div>

      <div
        className={`nav-shadow pointer-events-none absolute top-[59px] z-[1] h-[60px] w-full transition-all duration-200 lg:top-[73px] ${
          scroll ? "opacity-100" : "opacity-0"
        }`}
      ></div>
      <SimpleBar
        className="sidebar-menu h-[calc(100%-59px)] px-4 lg:h-[calc(100%-73px)]"
        scrollableNodeProps={{ ref: scrollableNodeRef }}
      >
        <Link
          to="/profile"
          onClick={() => setMobileMenu(false)}
          className="mb-4 flex w-full items-center gap-3 rounded-xl border border-slate-200 bg-slate-50 p-3 transition-colors hover:bg-slate-100 dark:border-slate-700 dark:bg-slate-700/50 dark:hover:bg-slate-700"
        >
          <img
            src={UserAvatar}
            alt={t("mainHeader.User profile")}
            onError={(event) => {
              event.currentTarget.onerror = null;
              event.currentTarget.src = UserAvatar;
            }}
            className="h-11 w-11 shrink-0 rounded-full object-cover ring-2 ring-primary-500/30"
          />
          <div className="min-w-0 flex-1">
            <p className="truncate text-sm font-semibold text-slate-800 dark:text-slate-100">
              {user?.name || t("mainHeader.No user found")}
            </p>
            <p className="truncate text-xs text-slate-500 dark:text-slate-400">
              {user?.email || t("mainHeader.Email not available")}
            </p>
            <p className="truncate text-xs font-medium text-primary-600 dark:text-primary-400">
              {user?.employee?.designation?.name ||
                user?.roles?.[0]?.roleName ||
                t("mainHeader.User")}
            </p>
          </div>
          <Icon icon="heroicons-outline:chevron-right" className="shrink-0" />
        </Link>
        <Navmenu menus={menuItems} />
        <div className="p-4">
          <button
            onClick={handleClearCache}
            disabled={clearing}
            aria-busy={clearing}
            className="btn btn-sm block w-full bg-blue-500 text-white hover:bg-blue-600 disabled:cursor-wait disabled:opacity-60"
          >
            {clearing && (
              <Icon
                icon="heroicons-outline:refresh"
                className="mr-2 inline-block animate-spin"
              />
            )}
            {t(`mainHeader.${clearing ? "Clearing cache..." : "Cache Clear"}`)}
          </button>
          <br></br>
          <button
            onClick={logout}
            className="btn btn-sm block w-full bg-red-500 text-white hover:bg-red-600"
          >
            {t("mainHeader.Logout")}
          </button>
        </div>

        <div className="relative mb-24 mt-24 rounded-2xl bg-slate-900 p-4 text-center text-white lg:mb-10">
          <img
            src={svgRabitImage}
            alt=""
            className="relative mx-auto -mt-[73px]"
          />
          {/* <div className="max-w-[160px] mx-auto mt-6">
            <div className="widget-title">Unlimited Access</div>
            <div className="text-xs font-light">
              Upgrade your system to business plan
            </div>
          </div>
          <div className="mt-6">
            <button className="btn bg-white hover:bg-opacity-80 text-slate-900 btn-sm w-full block">
              Upgrade
            </button>
          </div> */}
        </div>
        {/* 3) Here's the new Logout button  */}
      </SimpleBar>
    </div>
  );
};

export default MobileMenu;
