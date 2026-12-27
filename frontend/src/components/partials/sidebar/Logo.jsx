import { useTranslation } from "react-i18next";
import React from 'react';
import { Link } from 'react-router-dom';
import Icon from '@/components/ui/Icon';
import useDarkMode from '@/hooks/useDarkMode';
import useSidebar from '@/hooks/useSidebar';
import useSemiDark from '@/hooks/useSemiDark';
import useSkin from '@/hooks/useSkin';

// import images
import MobileLogo from "@/assets/images/logo/MfondLoaderLOgo.png";
import MobileLogoWhite from "@/assets/images/logo/MfondLoaderLOgo.png";

const SidebarLogo = ({ menuHover }) => {
  const { t } = useTranslation();
  const [isDark] = useDarkMode();
  const [collapsed, setMenuCollapsed] = useSidebar();
  // semi dark
  const [isSemiDark] = useSemiDark();
  // skin
  const [skin] = useSkin();
  return (
    <div
      className={`logo-segment z-[9] flex h-[73px] items-center justify-between border-b border-emerald-100/70 bg-white/45 px-4 backdrop-blur-sm dark:border-emerald-800/50 dark:bg-emerald-950/10
      ${menuHover ? 'logo-hovered' : ''}
      ${
        skin === 'bordered'
          ? ' border-b border-r-0 border-slate-200 dark:border-slate-700'
          : ' border-none'
      }
      
      `}
    >
      <Link to='/dashboard'>
        <div className='flex items-center space-x-4'>
          <div className='logo-icon'>
            {!isDark && !isSemiDark ? (
              <img src={MobileLogo} alt='' />
            ) : (
              <img src={MobileLogoWhite} alt='' />
            )}
          </div>

          {(!collapsed || menuHover) && (
            <div>
              <span className="bg-gradient-to-r from-emerald-600 from-0% via-emerald-500 via-[48%] to-red-600 to-[58%] bg-clip-text text-[26px] font-extrabold italic tracking-[-0.04em] text-transparent dark:from-emerald-300 dark:via-emerald-400 dark:to-red-400">{t("mainHeader.Transport")}</span>
            </div>
          )}
        </div>
      </Link>

      {(!collapsed || menuHover) && (
        <button
          type='button'
          onClick={() => setMenuCollapsed(!collapsed)}
          aria-label={t(collapsed ? "mainHeader.Expand sidebar" : "mainHeader.Collapse sidebar")}
          title={t(collapsed ? "mainHeader.Expand sidebar" : "mainHeader.Collapse sidebar")}
          className='flex h-8 w-8 shrink-0 items-center justify-center rounded-full border border-emerald-700 bg-emerald-600 text-lg text-white shadow-sm transition hover:bg-emerald-700 focus:outline-none focus-visible:ring-2 focus-visible:ring-emerald-500 focus-visible:ring-offset-2 dark:border-emerald-300 dark:bg-emerald-300 dark:text-emerald-950 dark:hover:bg-emerald-200 dark:focus-visible:ring-emerald-300 dark:focus-visible:ring-offset-emerald-950'
        >
          <Icon
            icon={collapsed ? 'heroicons:chevron-right-20-solid' : 'heroicons:chevron-left-20-solid'}
          />
        </button>
      )}
    </div>
  );
};

export default SidebarLogo;
