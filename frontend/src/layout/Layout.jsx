import React, { useEffect, Suspense, Fragment, useRef, useState } from "react";
import { Outlet, useLocation, useNavigate } from "react-router-dom";
import Header from "@/components/partials/header";
import Sidebar from "@/components/partials/sidebar";
import Settings from "@/components/partials/settings";
import useWidth from "@/hooks/useWidth";
import useSidebar from "@/hooks/useSidebar";
import useContentWidth from "@/hooks/useContentWidth";
import useMenulayout from "@/hooks/useMenulayout";
import useMenuHidden from "@/hooks/useMenuHidden";
import Footer from "@/components/partials/footer";
import Breadcrumbs from "@/components/ui/Breadcrumbs";
import MobileMenu from "../components/partials/sidebar/MobileMenu";
import useMobileMenu from "@/hooks/useMobileMenu";
import MobileFooter from "@/components/partials/footer/MobileFooter";
import { ToastContainer } from "react-toastify";
import { useSelector } from "react-redux";
import Loading from "@/components/Loading";
import { motion, AnimatePresence } from "framer-motion";
import AuthService from "@/services/AuthService";
import { logOut } from "@/store/api/auth/authSlice";
import { useDispatch } from "react-redux";
import QuickSetting from "@/components/partials/QuickSetting/index.jsx";
import MaintenanceSidebar from "@/components/partials/maintenanceSidebar/index.jsx";
import Renderer from "@/components/ui/authorization/Renderer.jsx";
import permissions from "@/constant/permissions.js";
import MovementsSidebar from "@/components/partials/movementsSidebar/index.jsx";
import StoreRequestSidebar from "@/components/partials/storeRequestSidebar/index.jsx";
import SettlementSidebar from "@/components/partials/settlementSidebar/index.jsx";
import TabBer from "@/pages/dashboard/TabBer.jsx";

const Layout = () => {
  const { width, breakpoints } = useWidth();
  const [collapsed] = useSidebar();
  const navigate = useNavigate();
  const location = useLocation();
  const { isAuth, user } = useSelector((state) => state.auth);

  const dispatch = useDispatch();

  useEffect(() => {
    console.log("Layout useEffect");

    const result = new AuthService().validateToken();
    // validateToken now returns { valid, reason }; tolerate the older boolean.
    const isValid = typeof result === "object" ? result.valid : result;

    if (!isValid) {
      dispatch(logOut());
    }

    if (!isAuth || !user) {
      navigate("/");
    }
  }, [isAuth, navigate]);
  const switchHeaderClass = () => {
    if (menuType === "horizontal" || menuHidden) {
      return "ltr:ml-0 rtl:mr-0";
    } else if (collapsed) {
      return "ltr:ml-[72px] rtl:mr-[72px]";
    } else {
      return "ltr:ml-[248px] rtl:mr-[248px]";
    }
  };
  // content width
  const [contentWidth] = useContentWidth();
  const [menuType] = useMenulayout();
  const [menuHidden] = useMenuHidden();
  // mobile menu
  const [mobileMenu, setMobileMenu] = useMobileMenu();
  const nodeRef = useRef(null);

  // A mobile drawer left open must not remain active after resizing to desktop.
  useEffect(() => {
    if (width >= breakpoints.xl && mobileMenu) {
      setMobileMenu(false);
    }
  }, [width, breakpoints.xl, mobileMenu, setMobileMenu]);

  // sidebar configs
  const sidebarConfigs = [
    {
      path: "/create-maintenance",
      Component: MaintenanceSidebar,
      permission: permissions?.maintenance?.sideManu,
    },
    {
      path: "/create-movements",
      Component: MovementsSidebar,
      permission: permissions?.itemMovement?.sideManu,
    },
    {
      path: "/product-store-request-create",
      Component: StoreRequestSidebar,
      permission: permissions?.productRequest?.sideManu,
    },
    {
      path: "/expense-settles",
      Component: SettlementSidebar,
      permission: permissions?.exSettle?.sideManu,
    },
    {
      path: "/dashboard",
      Component: TabBer,
    },
  ];

  return (
    <div className="flex min-h-screen flex-col">
      <ToastContainer />
      <Header className={width >= breakpoints.xl ? switchHeaderClass() : ""} />
      {menuType === "vertical" && width >= breakpoints.xl && !menuHidden && (
        <Sidebar />
      )}

      <MobileMenu
        className={`${
          width < breakpoints.xl && mobileMenu
            ? "visible left-0 z-[9999] opacity-100"
            : "invisible left-[-300px] z-[-999] opacity-0"
        }`}
      />
      {/* mobile menu overlay*/}
      {width < breakpoints.xl && mobileMenu && (
        <div
          className="overlay fixed inset-0 z-[999] bg-slate-900/50 opacity-100 backdrop-blur-sm backdrop-filter"
          onClick={() => setMobileMenu(false)}
        ></div>
      )}
      <Settings />
      <QuickSetting />

      {/*<Renderer*/}
      {/*  permissions={*/}
      {/*    permissions.maintenance.sideManu*/}
      {/*      ? [permissions.maintenance.sideManu]*/}
      {/*      : []*/}
      {/*  }*/}
      {/*>*/}
      {/*  {location.pathname === "/create-maintenance" && <MaintenanceSidebar />}*/}
      {/*</Renderer>*/}
      {/*<Renderer*/}
      {/*  permissions={*/}
      {/*    permissions.itemMovement.sideManu*/}
      {/*      ? [permissions.itemMovement.sideManu]*/}
      {/*      : []*/}
      {/*  }*/}
      {/*>*/}
      {/*  {location.pathname === "/create-movements" && <MovementsSidebar />}*/}
      {/*</Renderer>*/}
      {/*<Renderer*/}
      {/*  permissions={*/}
      {/*    permissions.productRequest.sideManu*/}
      {/*      ? [permissions.productRequest.sideManu]*/}
      {/*      : []*/}
      {/*  }*/}
      {/*>*/}
      {/*  {location.pathname === "/product-store-request-create" && (*/}
      {/*    <StoreRequestSidebar />*/}
      {/*  )}*/}
      {/*</Renderer>*/}

      {/*<Renderer*/}
      {/*  permissions={*/}
      {/*    permissions.exSettle.sideManu*/}
      {/*      ? [permissions.exSettle.sideManu]*/}
      {/*      : []*/}
      {/*  }*/}
      {/*>*/}
      {/*  {location.pathname === "/expense-settles" && <SettlementSidebar />}*/}
      {/*</Renderer>*/}

      {sidebarConfigs.map(({ path, Component, permission }, index) => (
        <Renderer key={index} permissions={permission ? [permission] : []}>
          {location.pathname === path && <Component />}
        </Renderer>
      ))}

      <div
        className={`content-wrapper flex-1 transition-all duration-150 ${
          width >= breakpoints.xl ? switchHeaderClass() : ""
        }`}
      >
        {/* md:min-h-screen will h-full*/}
        <div className="page-content page-min-height">
          <div
            className={
              contentWidth === "boxed" ? "container mx-auto" : "container-fluid"
            }
          >
            <Suspense fallback={<Loading />}>
              <motion.div
                key={location.pathname}
                initial="pageInitial"
                animate="pageAnimate"
                exit="pageExit"
                variants={{
                  pageInitial: {
                    opacity: 0,
                    y: 50,
                  },
                  pageAnimate: {
                    opacity: 1,
                    y: 0,
                  },
                  pageExit: {
                    opacity: 0,
                    y: -50,
                  },
                }}
                transition={{
                  type: "tween",
                  ease: "easeInOut",
                  duration: 0.5,
                }}
              >
                <Breadcrumbs />
                {<Outlet />}
              </motion.div>
            </Suspense>
          </div>
        </div>
      </div>
      {width < breakpoints.md && <MobileFooter />}
      {width >= breakpoints.md && (
        <Footer className={width >= breakpoints.xl ? switchHeaderClass() : ""} />
      )}
    </div>
  );
};

export default Layout;
