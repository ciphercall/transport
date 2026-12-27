import React, {
  createContext,
  useCallback,
  useContext,
  useRef,
  useState,
} from "react";
import TWorkshopService from "@/services/TWorkshopService";
import EmployeeService from "@/services/EmployeeService";
import TpVehiclesService from "@/services/TpVehiclesService";
import DealerService from "@/services/DealerService";
import SectorService, {
  sectorCodeOf,
  sectorLabel,
} from "@/services/SectorService.js";
import CompanyService from "@/services/CompanyService.js";
import TripServices from "@/services/TripServices";
import AccountLedgerNameService from "@/services/AccountLedgerNameService.js";
import SettingAreaService from "@/services/SettingAreaService.js";
import BankListService from "@/services/BankListService.js";
import IssueTypeService from "@/services/IssueTypeService.js";
import { toast } from "react-toastify";
import TVMaintenanceJobService from "@/services/TVMaintenanceJobService.js";
import ProductService from "@/services/ProductService.js";
import UnitService from "@/services/UnitService.js";
import TVehicleCategoryService from "@/services/TVehicleCategoryService.js";
import SubCategoryService from "@/services/SubCategoryService.js";

const GlobalDataContext = createContext();

export const GlobalDataProvider = ({ children }) => {
  // State for all types of data
  const [employeesData, setEmployeesData] = useState([]);
  const [vehiclesData, setVehiclesData] = useState([]);
  const [dealersData, setDealersData] = useState([]);
  const [workshopsData, setWorkshopsData] = useState([]);
  const [sectorData, setSectorData] = useState([]);
  const [companiesData, setCompaniesData] = useState([]);
  const [tripsData, setTripsData] = useState([]);
  const [accountLedgerNamesData, setAccountLedgerNamesData] = useState([]);
  const [areasData, setAreasData] = useState([]);
  const [suppliersData, setSuppliersData] = useState([]);
  const [customerData, setCustomerData] = useState([]);
  const [bankListsData, setBankListsData] = useState([]);
  const [incomesAllData, setIncomesAllData] = useState([]);
  const [expensesAllData, setExpensesAllData] = useState([]);
  const [issueTypesData, setIssueTypesData] = useState([]);
  const [maintenanceData, setMaintenanceData] = useState([]);
  const [vehicleProductsData, setVehicleProductsData] = useState([]);
  const [vTypesData, setVTypesData] = useState([]);
  const [unitData, setUnitData] = useState([]);
  const [productData, setProductData] = useState([]);
  const [transportSector, setTransportSector] = useState([]);
  const [productType, setProductType] = useState([]);
  const [loading, setLoading] = useState(false);
  const loadedTypesRef = useRef(new Set());
  const inFlightRequestsRef = useRef(new Map());
  const pendingRequestCountRef = useRef(0);

  // Generic fetch function
  const fetchData = useCallback((type, { force = false } = {}) => {
    if (!force && loadedTypesRef.current.has(type)) {
      return Promise.resolve();
    }

    if (!force && inFlightRequestsRef.current.has(type)) {
      return inFlightRequestsRef.current.get(type);
    }

    const request = (async () => {
      pendingRequestCountRef.current += 1;
    setLoading(true);
    try {
      let response = [];
      switch (type) {
        case "employees":
          response = await new EmployeeService().getSalesEmpList();
          console.log("response", response);

          setEmployeesData(
            Array.isArray(response)
              ? response
                  .filter((e) => e.departmentName === "Production Farm")
                  // .map((e) => ({ value: e.id, label: e.employeeName }))
                  .map((e) => ({
                    value: e.employeeId,
                    label: e.designationName
                      ? `${e.employeeName} - ${e.designationName}`
                      : e.employeeName,
                  }))
              : [],
          );
          break;

        case "vehicles":
          response = await new TpVehiclesService().getAll();

          console.log("response", response);
          setVehiclesData(
            Array.isArray(response?.data)
              ? response.data.map((v) => ({
                  value: v.id,
                  label: v.tVehicleNo + " | " + v.numberPlate,
                  capacity: Number(v.fuelTankCapacity),
                }))
              : [],
          );
          break;

        case "dealers":
          response = await new DealerService().getDealList();
          setDealersData(
            Array.isArray(response)
              ? response.map((d) => ({ value: d.id, label: d.tradeName }))
              : [],
          );
          break;

        case "workshops":
          response = await new TWorkshopService().getAll();
          setWorkshopsData(
            Array.isArray(response?.data)
              ? response.data.map((w) => ({
                  value: w.id,
                  label: w.workshop_name,
                }))
              : [],
          );
          break;

        case "sectors":
          response = await new SectorService().getSalesPointFilterList();
          setSectorData(
            Array.isArray(response)
              ? response.map((s) => ({
                  value: s.id,
                  // `Name (code)` — sectorCode is read-only (HRM/sync assigned).
                  label: sectorLabel(s, s.name ?? ""),
                  code: sectorCodeOf(s),
                }))
              : [],
          );
          break;

        case "companies":
          response = await new CompanyService().getAll();
          setCompaniesData(
            Array.isArray(response)
              ? response.map((c) => ({ value: c.id, label: c.nameEn }))
              : [],
          );
          break;

        // case "trips":
        //   response = await new TripServices().getAll2();

        //   console.log("response trips", response);
        //   setTripsData(
        //     Array.isArray(response?.data)
        //       ? response?.data.map((c) => ({
        //           value: c.id,
        //           label:
        //             c.tripCode +
        //             " | " +
        //             c.tripTitle +
        //             " | " +
        //             c.vehicle.vehicle.tVehicleNo,
        //         }))
        //       : [],
        //   );
        //   break;

        case "trips":
          response = await new TripServices().getRawTrips();

          console.log("response trips", response);

          setTripsData(
            Array.isArray(response)
              ? response.map((c) => ({
                  value: c.id,
                  label:
                    `${c.tripCode || ""} | ` +
                    `${c.tripTitle || ""} | ` +
                    `${c.vehicle?.tVehicleNo || "No Vehicle"}`,
                }))
              : [],
          );

          break;

        case "accountLedgerNames":
          response = await new AccountLedgerNameService().getAll();

          setAccountLedgerNamesData(
            Array.isArray(response)
              ? response.map((c) => ({ value: c.id, label: c.name }))
              : [],
          );
          break;

        case "areas":
          response = await new SettingAreaService().getAll();
          setAreasData(
            Array.isArray(response.mergedData)
                ? response.mergedData.map((c) => ({
                  value: c.id,
                  label: c.area_name_en,
                  labelBn: c.area_name_bn,
                }))
              : [],
          );
          break;

        case "suppliers":
          response = await new DealerService().getSupplierTransporterDealList();

          setSuppliersData(
            Array.isArray(response)
              ? response.map((c) => ({
                  value: c.id,
                  label: c.tradeName,
                }))
              : [],
          );
          break;

        case "customers":
          response = await new DealerService().getCustomerPartnerDealList();

          setCustomerData(
            Array.isArray(response)
              ? response.map((c) => ({
                  value: c.id,
                  label: c.tradeName,
                }))
              : [],
          );
          break;

        case "bankLists":
          response = await new BankListService().getBankList();

          setBankListsData(
            Array.isArray(response)
              ? response.map((c) => ({
                  value: c.id,
                  label: c.shortName,
                }))
              : [],
          );
          break;

        case "incomeNames":
          response = await new AccountLedgerNameService().getAllIncomeNames();

          setIncomesAllData(
            Array.isArray(response)
              ? response.map((c) => ({ value: c.id, label: c.name }))
              : [],
          );
          break;

        case "expenseNames":
          response = await new AccountLedgerNameService().getAllExpenseNames();

          setExpensesAllData(
            Array.isArray(response)
              ? response.map((c) => ({ value: c.id, label: c.name }))
              : [],
          );
          break;

        case "issueTypes":
          response = await new IssueTypeService().getAll();

          setIssueTypesData(
            Array.isArray(response.data)
              ? response?.data.map((c) => ({ value: c.id, label: c.name }))
              : [],
          );
          break;

        case "maintenance":
          response = await new TVMaintenanceJobService().getAll();

          setMaintenanceData(
            Array.isArray(response.mergedData)
              ? response?.mergedData.map((c) => ({
                  value: c.id,
                  label: c.job_title,
                }))
              : [],
          );
          break;

        case "products":
          response = await new ProductService().getApproveProList();

          setVehicleProductsData(
            Array.isArray(response)
              ? response.map((e) => ({
                  value: e.id,
                  label: e.productName,
                }))
              : [],
          );
          break;

        case "units":
          response = await new UnitService().getAll();

          console.log("response units", response);

          setUnitData(
            Array.isArray(response)
              ? response.map((e) => ({
                  value: e.id,
                  label: e.name,
                }))
              : [],
          );
          break;

        case "fuel-products":
          response = await new ProductService().getFuelProducts();

          console.log("response products", response);

          setProductData(
            Array.isArray(response)
              ? response.map((e) => ({
                  value: e.id,
                  label: e.productName,
                }))
              : [],
          );
          break;

        case "v-types":
          response = await new TVehicleCategoryService().getAll();

          console.log("response vehicle", response);

          setVTypesData(
            Array.isArray(response)
              ? response.map((e) => ({
                  value: e.id,
                  label: e.name,
                }))
              : [],
          );
          break;

        case "transport-sector":
          response = await new SectorService().getSectorFilterList();

          console.log("response transport-sector", response);

          setTransportSector(
            Array.isArray(response)
              ? response.map((e) => ({
                  value: e.id,
                  // `Name (code)` — sectorCode is read-only (HRM/sync assigned).
                  label: sectorLabel(e, e.name ?? ""),
                  code: sectorCodeOf(e),
                }))
              : [],
          );
          break;

        case "product-type":
          response = await new SubCategoryService().getVehicleSubActiveList();

          console.log("response product-type", response);

          setProductType(
            Array.isArray(response)
              ? response.map((e) => ({
                  value: e.id,
                  label: e.childCategoryName,
                }))
              : [],
          );
          break;

        default:
          throw new Error("Unknown data type");
      }

      loadedTypesRef.current.add(type);
    } catch (error) {
      console.error(`Error fetching ${type}:`, error);
      toast.error(`Failed to load ${type} data.`);
    } finally {
      pendingRequestCountRef.current -= 1;
      setLoading(pendingRequestCountRef.current > 0);
    }
    })();

    const trackedRequest = request.finally(() => {
      if (inFlightRequestsRef.current.get(type) === trackedRequest) {
        inFlightRequestsRef.current.delete(type);
      }
    });

    inFlightRequestsRef.current.set(type, trackedRequest);
    return trackedRequest;
  }, []);

  return (
    <GlobalDataContext.Provider
      value={{
        employeesData,
        vehiclesData,
        dealersData,
        workshopsData,
        sectorData,
        companiesData,
        tripsData,
        areasData,
        suppliersData,
        customerData,
        accountLedgerNamesData,
        bankListsData,
        incomesAllData,
        expensesAllData,
        issueTypesData,
        maintenanceData,
        vehicleProductsData,
        vTypesData,
        unitData,
        productData,
        transportSector,
        productType,
        loading,
        fetchData, // single generic fetch function
      }}
    >
      {children}
    </GlobalDataContext.Provider>
  );
};

// Hook to use global data
export const useGlobalData = () => useContext(GlobalDataContext);
