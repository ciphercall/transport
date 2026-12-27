import { useEffect, useRef } from "react";
import Dashboard from "@/pages/dashboard/index2.jsx";
import VehicleDashboard from "@/pages/vehicleDashboard/index.jsx";
import MaintenanceDashboard from "@/pages/maintenance-dashboard/index.jsx";
import AccountsDashboard from "@/pages/account-dashboard/index.jsx";
import permissions from "@/constant/permissions";
import Renderer from "@/components/ui/authorization/Renderer.jsx";
import { useGlobalStore } from "@/store/globalStore.js";
import GpsDashboard from "@/pages/gps-dashboard/index.jsx";

// Map each tab to its content component + permission
const TAB_CONFIG = [
  {
    value: "trip_dashboard",
    permission: permissions.tripDashboard?.read,
    component: <Dashboard />,
  },
  {
    value: "vehicle_dashboard",
    permission: permissions.vehicleDashboard?.read,
    component: <VehicleDashboard />,
  },
  {
    value: "maintenance_dashboard",
    permission: permissions.maintenanceDashboard?.read,
    component: <MaintenanceDashboard />,
  },
  {
    value: "account_dashboard",
    permission: permissions.accDashboard?.read,
    component: <AccountsDashboard />,
  },
  {
    value: "gps_dashboard",
    permission: permissions.gpsDashboard?.read,
    component: <GpsDashboard />,
  },
];

export default function Reports() {
  const activeTab = useGlobalStore((state) => state.activeTab);
  const isFirstRender = useRef(true);

  // ── scroll to top smoothly on every tab change ────────────────────────────
  useEffect(() => {
    // skip the very first mount — page is already at top
    if (isFirstRender.current) {
      isFirstRender.current = false;
      return;
    }

    window.scrollTo({ top: 0, behavior: "smooth" });
  }, [activeTab]);

  return (
    <div className="bg-transparent">
      <section className="flex-1 md:flex-[76%]">
        <div className="relative w-full px-3 py-3 sm:px-6">
          <div className="mt-6">
            {TAB_CONFIG.map(({ value, permission, component }) =>
              activeTab === value ? (
                <Renderer key={value} permissions={[permission]}>
                  {component}
                </Renderer>
              ) : null,
            )}
          </div>
        </div>
      </section>
    </div>
  );
}
