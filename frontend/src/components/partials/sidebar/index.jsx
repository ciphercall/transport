import React, { useRef, useEffect, useState } from 'react';
import SidebarLogo from './Logo';
import Navmenu from './Navmenu';
import { menuItems } from '@/constant/data';
import SimpleBar from 'simplebar-react';
import useSidebar from '@/hooks/useSidebar';
import useSemiDark from '@/hooks/useSemiDark';
import useSkin from '@/hooks/useSkin';
import svgRabitImage from '@/assets/images/svg/rabit.svg';

const Sidebar = () => {
  const scrollableNodeRef = useRef();
  const [scroll, setScroll] = useState(false);

  useEffect(() => {
    const handleScroll = () => {
      if (scrollableNodeRef.current.scrollTop > 0) {
        setScroll(true);
      } else {
        setScroll(false);
      }
    };
    scrollableNodeRef.current.addEventListener('scroll', handleScroll);
  }, [scrollableNodeRef]);

  const [collapsed, setMenuCollapsed] = useSidebar();
  const [menuHover, setMenuHover] = useState(false);

  // semi dark option
  const [isSemiDark] = useSemiDark();
  // skin
  const [skin] = useSkin();
  return (
    <div className={isSemiDark ? 'dark' : ''}>
      <div
        className={`sidebar-wrapper border-r border-emerald-100/80 bg-[radial-gradient(circle_at_95%_10%,rgba(220,38,38,0.10)_0%,transparent_30%),radial-gradient(circle_at_10%_0%,#ffffff_0%,transparent_32%),linear-gradient(155deg,#f1f8ee_0%,#e2f0df_52%,#d1e6d3_100%)] shadow-[8px_0_30px_-24px_rgba(6,95,70,0.7)] dark:border-emerald-800/60 dark:bg-[radial-gradient(circle_at_92%_12%,rgba(239,68,68,0.38)_0%,rgba(185,28,28,0.20)_22%,transparent_46%),radial-gradient(circle_at_10%_0%,#08745a_0%,transparent_34%),linear-gradient(155deg,#07533f_0%,#064536_55%,#032f28_100%)] dark:shadow-[8px_0_30px_-20px_rgba(0,0,0,0.8)] ${
          collapsed ? 'w-[72px] close_sidebar' : 'w-[248px]'
        }
      ${menuHover ? 'sidebar-hovered' : ''}
      ${
        skin === 'bordered'
          ? 'border-r border-slate-200 dark:border-slate-700'
          : 'shadow-base'
      }
      `}
        onMouseEnter={() => {
          setMenuHover(true);
        }}
        onMouseLeave={() => {
          setMenuHover(false);
        }}
      >
        <SidebarLogo menuHover={menuHover} />
        <div
          className={`nav-shadow pointer-events-none absolute top-[73px] z-[1] h-[60px] w-full transition-all duration-200 ${
            scroll ? ' opacity-100' : ' opacity-0'
          }`}
        ></div>

        <SimpleBar
          className='sidebar-menu h-[calc(100%-73px)] px-4'
          scrollableNodeProps={{ ref: scrollableNodeRef }}
        >
          <Navmenu menus={menuItems} />
          {/* {!collapsed && (
            <div className="bg-slate-900 mb-16 mt-24 p-4 relative text-center rounded-2xl text-white">
              <img
                src={svgRabitImage}
                alt=""
                className="mx-auto relative -mt-[73px]"
              />
              <div className="max-w-[160px] mx-auto mt-6">
                <div className="widget-title">Unlimited Access</div>
                <div className="text-xs font-light">
                  Upgrade your system to business plan
                </div>
              </div>
              <div className="mt-6">
                <button className="btn bg-white hover:bg-opacity-80 text-slate-900 btn-sm w-full block">
                  Upgrade
                </button>
              </div>
            </div>
          )} */}
        </SimpleBar>
      </div>
    </div>
  );
};

export default Sidebar;
