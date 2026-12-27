import { useEffect, useRef, useState } from "react";
import MaintenanceFrom from "@/pages/newMaintenanceReports/from/MaintenanceFrom.jsx";
import CostWiseFrom from "@/pages/newMaintenanceReports/from/CostWiseFrom.jsx";
import OwnVehicleLedgerFrom from "@/pages/newMaintenanceReports/from/OwnVehicleLedgerFrom.jsx";
import DriverBillFrom from "@/pages/reports/from/DriverBillFrom.jsx";
import ExpenseG1From from "@/pages/reports/from/ExpenseG1From.jsx";
import ExpenseG2From from "@/pages/reports/from/ExpenseG2From.jsx";
import NagadanDepositFrom from "@/pages/reports/from/NagadanDepositFrom.jsx";
import PumpBillFrom from "@/pages/reports/from/PumpBillFrom.jsx";
import DealerService from "@/services/DealerService.js";
import { toast } from "react-toastify";
import { useTranslation } from "react-i18next";
import { getErrorMessage } from "@/lib/errorEnvelope";

const categories = [
{ key: "maintenance", value: "client_report" },
{ key: "costWise", value: "supplier_report" },
{ key: "vehicleLedger", value: "own_vehicle_ledger_report" },
  // { label: "Driver bill", value: "driver_bill" },
  // { label: "Fuel Bill", value: "pump_bill" },
  // { label: "Total Expense", value: "expense_1" },
  // { label: "All Reports", value: "nagadan_deposit" },
];

export default function NewMaintenanceReports() {
const { t } = useTranslation("translation", { keyPrefix: "reportsPage" });
  const [customerData, setCustomerData] = useState();
  const [supplierData, setSupplierData] = useState();

  const [activeTab, setActiveTab] = useState("client_report");
  const [details] = useState(
    "Detailed dealer information will be displayed here.",
  );

  const fetchData = async () => {
    const dealerService = new DealerService();

    try {
      switch (activeTab) {
        case "client_report": {
          const res = await dealerService.getCustomerPartnerDealList();
          setCustomerData(res);
          break;
        }
        case "supplier_report": {
          const res = await dealerService.getSupplierTransporterDealList();
          setSupplierData(res);
          break;
        }

        default:
          break;
      }
    } catch (error) {
      toast.error(getErrorMessage(error, "The request failed. Please try again."));
    }
  };

  useEffect(() => {
    fetchData();
  }, [activeTab]);

  const tabRefs = useRef([])
  const [indicatorStyle, setIndicatorStyle] = useState({ width: 0, left: 0 });

  useEffect(() => {
    const activeIndex = categories.findIndex((cat) => cat.value === activeTab);
    const activeEl = tabRefs.current[activeIndex];
    if (activeEl) {
      setIndicatorStyle({
        width: activeEl.offsetWidth,
        left: activeEl.offsetLeft,
      });
    }
  }, [activeTab, categories]);

  return (
    <div className="bg-slate-50 dark:bg-slate-900">
      <section className="flex-1 md:flex-[76%]">
        <div className="w-full p-3 pl-6 pr-6">
          <div className="relative w-full">
            <div className="scrollbar-hide overflow-x-auto md:overflow-visible">
              <ul
                className="relative flex min-w-max list-none flex-nowrap rounded-md bg-slate-200 px-1.5 py-1.5 dark:bg-gray-700 md:w-full md:min-w-0"
                role="tablist"
              >
                <div className="relative flex w-full">
                  {/* Sliding indicator */}
                  <div
                    className="absolute bottom-0 top-0 rounded-md bg-gradient-to-r from-pink-600 to-pink-800 shadow-md transition-all duration-300 ease-in-out"
                    style={{
                      width: indicatorStyle.width,
                      left: indicatorStyle.left,
                      zIndex: 0,
                    }}
                    aria-hidden="true"
                  />

                  {/* Tabs */}
                  {categories.map((category, index) => (
                    <li
                      key={category.value}
                      ref={(el) => (tabRefs.current[index] = el)}
                      className="relative flex-1 text-center"
                      style={{ zIndex: 1 }}
                    >
                      <button
                        className={`relative flex min-h-[44px] w-full cursor-pointer items-center justify-center whitespace-nowrap rounded-md border-0 px-4 py-2.5 text-sm font-medium transition-colors duration-300 ease-in-out ${
                          activeTab === category.value
                            ? "text-white dark:text-white"
                            : "text-gray-600 hover:text-gray-800 dark:text-gray-400 dark:hover:text-gray-200"
                        }`}
                        onClick={() => setActiveTab(category.value)}
                        role="tab"
                        aria-selected={activeTab === category.value}
                      >
                        {t(category.key)}
                      </button>
                    </li>
                  ))}
                </div>
              </ul>
            </div>
          </div>

          {/* Tab Content */}
          <div className="mt-6">
            {activeTab === "client_report" && (
              <MaintenanceFrom data={customerData} activeTab={activeTab} />
            )}
            {activeTab === "supplier_report" && (
              <CostWiseFrom data={supplierData} activeTab={activeTab} />
            )}
            {activeTab === "own_vehicle_ledger_report" && (
              <OwnVehicleLedgerFrom />
            )}
            {activeTab === "driver_bill" && <DriverBillFrom />}
            {activeTab === "pump_bill" && (
              <PumpBillFrom activeTab={activeTab} />
            )}{" "}
            {activeTab === "expense_1" && <ExpenseG1From />}
            {activeTab === "expense_2" && <ExpenseG2From />}
            {activeTab === "nagadan_deposit" && <NagadanDepositFrom />}
          </div>
        </div>
      </section>
    </div>
  );
}
