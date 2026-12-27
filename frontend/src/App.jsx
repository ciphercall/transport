import { NotificationProvider } from "./hooks/useFrontendNotifications";
import React, { lazy, Suspense, useEffect, useMemo } from "react";
import { Routes, Route, Navigate, useNavigate } from "react-router-dom";
import "./i18n/i18n"; // ✅ must be imported before App
import { GlobalDataProvider } from "@/context/GlobalDataContext"; // ✅ must be imported before App
import useCacheClear from "@/hooks/useCacheClear";

// home pages  & dashboard
//import Dashboard from "./pages/dashboard";
const Dashboard = lazy(() => import("./pages/dashboard"));
const Ecommerce = lazy(() => import("./pages/dashboard/ecommerce"));
const CrmPage = lazy(() => import("./pages/dashboard/crm"));
const ProjectPage = lazy(() => import("./pages/dashboard/project"));
const BankingPage = lazy(() => import("./pages/dashboard/banking"));

const Login = lazy(() => import("./pages/auth/login"));
const Login2 = lazy(() => import("./pages/auth/login2"));
const Login3 = lazy(() => import("./pages/auth/login3"));
const Register = lazy(() => import("./pages/auth/register"));
const Register2 = lazy(() => import("./pages/auth/register2"));
const Register3 = lazy(() => import("./pages/auth/register3"));
const ForgotPass = lazy(() => import("./pages/auth/forgot-password"));
const ForgotPass2 = lazy(() => import("./pages/auth/forgot-password2"));
const ForgotPass3 = lazy(() => import("./pages/auth/forgot-password3"));
const LockScreen = lazy(() => import("./pages/auth/lock-screen"));
const LockScreen2 = lazy(() => import("./pages/auth/lock-screen2"));
const LockScreen3 = lazy(() => import("./pages/auth/lock-screen3"));
const Error = lazy(() => import("./pages/404"));

// Employees page
const EmployeesIndex = lazy(() => import("./pages/employees/EmployeesIndex"));

import Layout from "./layout/Layout";
import AuthLayout from "./layout/AuthLayout";

// components pages
const Button = lazy(() => import("./pages/components/button"));
const Dropdown = lazy(() => import("./pages/components/dropdown"));
const Badges = lazy(() => import("./pages/components/badges"));
const Colors = lazy(() => import("./pages/components/colors"));
const Typography = lazy(() => import("./pages/components/typography"));
const Alert = lazy(() => import("./pages/components/alert"));
const Progressbar = lazy(() => import("./pages/components/progress-bar"));
const Card = lazy(() => import("./pages/components/card"));
const Image = lazy(() => import("./pages/components/image"));
const Placeholder = lazy(() => import("./pages/components/placeholder"));
const Tooltip = lazy(() => import("./pages/components/tooltip-popover"));
const Modal = lazy(() => import("./pages/components/modal"));
const Carousel = lazy(() => import("./pages/components/carousel"));
const Pagination = lazy(() => import("./pages/components/pagination"));
const TabsAc = lazy(() => import("./pages/components/tab-accordion"));
const Video = lazy(() => import("./pages/components/video"));

// forms components
const InputPage = lazy(() => import("./pages/forms/input"));
const TextareaPage = lazy(() => import("./pages/forms/textarea"));
const CheckboxPage = lazy(() => import("./pages/forms/checkbox"));
const RadioPage = lazy(() => import("./pages/forms/radio-button"));
const SwitchPage = lazy(() => import("./pages/forms/switch"));
const InputGroupPage = lazy(() => import("./pages/forms/input-group"));
const InputlayoutPage = lazy(() => import("./pages/forms/input-layout"));
const InputMask = lazy(() => import("./pages/forms/input-mask"));
const FormValidation = lazy(() => import("./pages/forms/form-validation"));
const FileInput = lazy(() => import("./pages/forms/file-input"));
const FormRepeater = lazy(() => import("./pages/forms/form-repeater"));
const FormWizard = lazy(() => import("./pages/forms/form-wizard"));
const SelectPage = lazy(() => import("./pages/forms/select"));
const Flatpicker = lazy(() => import("./pages/forms/date-time-picker"));

// chart page
const AppexChartPage = lazy(() => import("./pages/chart/appex-chart"));
const ChartJs = lazy(() => import("./pages/chart/chartjs"));
const Recharts = lazy(() => import("./pages/chart/recharts"));

// map page
const MapPage = lazy(() => import("./pages/map"));

// table pages
const BasicTablePage = lazy(() => import("./pages/table/table-basic"));
const TanstackTable = lazy(() => import("./pages/table/react-table"));

// utility pages
const InvoicePage = lazy(() => import("./pages/utility/invoice"));
const InvoiceAddPage = lazy(() => import("./pages/utility/invoice-add"));
const InvoicePreviewPage = lazy(
  () => import("./pages/utility/invoice-preview"),
);
const InvoiceEditPage = lazy(() => import("./pages/utility/invoice-edit"));
const PricingPage = lazy(() => import("./pages/utility/pricing"));
const BlankPage = lazy(() => import("./pages/utility/blank-page"));
const ComingSoonPage = lazy(() => import("./pages/utility/coming-soon"));
const UnderConstructionPage = lazy(
  () => import("./pages/utility/under-construction"),
);
const BlogPage = lazy(() => import("./pages/utility/blog"));
const BlogDetailsPage = lazy(() => import("./pages/utility/blog/blog-details"));
const FaqPage = lazy(() => import("./pages/utility/faq"));
const Settings = lazy(() => import("./pages/utility/settings"));
const Profile = lazy(() => import("./pages/utility/profile"));
const IconPage = lazy(() => import("./pages/icons"));
const NotificationPage = lazy(() => import("./pages/utility/notifications"));
const NotificationRulesPage = lazy(() => import("./pcns/RulesPage"));
const ChangelogPage = lazy(() => import("./pages/changelog"));

// widget pages
const BasicWidget = lazy(() => import("./pages/widget/basic-widget"));
const StatisticWidget = lazy(() => import("./pages/widget/statistic-widget"));

// app page
const TodoPage = lazy(() => import("./pages/app/todo"));
const EmailPage = lazy(() => import("./pages/app/email"));
const ChatPage = lazy(() => import("./pages/app/chat"));
const ProjectPostPage = lazy(() => import("./pages/app/projects"));
const ProjectDetailsPage = lazy(
  () => import("./pages/app/projects/project-details"),
);

const KanbanPage = lazy(() => import("./pages/app/kanban"));
const CalenderPage = lazy(() => import("./pages/app/calendar"));

//Ecommerce-Pages

const EcommercePage = lazy(() => import("./pages/ecommerce"));

import Loading from "@/components/Loading";
const ProductDetails = lazy(() =>
  import("./pages/ecommerce/productDetails").then((module) => ({ default: module.ProductDetails }))
);
const Cart = lazy(() => import("./pages/ecommerce/cart"));
const Wishlist = lazy(() => import("./pages/ecommerce/wish-list"));
const Orders = lazy(() => import("./pages/ecommerce/orders"));
const OrderDetails = lazy(() => import("./pages/ecommerce/orderDetails"));
const Checkout = lazy(() => import("./pages/ecommerce/checkout"));
const EditProduct = lazy(() => import("./pages/ecommerce/edit-product"));
const Customers = lazy(() => import("./pages/ecommerce/customers"));
const Sellers = lazy(() => import("./pages/ecommerce/sellers"));
const AddProduct = lazy(() => import("./pages/ecommerce/add-product"));
const InvoiceEPage = lazy(() => import("./pages/ecommerce/invoice-ecompage"));
const CompanyIndex = lazy(() => import("./pages/companies/CompanyIndex"));
const SMSIndex = lazy(() => import("./pages/sms/SMSIndex"));
const SectorIndex = lazy(() => import("./pages/sectors/SectorIndex"));
const ShiftsIndex = lazy(() => import("./pages/shifts/ShiftsIndex"));
const DepartmentIndex = lazy(() => import("./pages/departments/DepartmentIndex"));
const DesignationIndex = lazy(() => import("./pages/designation/DesignationIndex"));
const QuantityTypeIndex = lazy(() => import("./pages/quantity-type/QuantityTypeIndex"));
const HrSettingIndex = lazy(() => import("./pages/hrsetting/HrSettingIndex"));
import PrintLayout from "./layout/PrintLayout";
const EmployeeForm = lazy(() => import("./pages/employees/EmployeeForm"));
const EmployeeUpdate = lazy(() => import("./pages/employees/EmployeeUpdate"));
const PrintEmployees = lazy(() => import("./pages/employees/PrintEmployees"));
const EmployeeDetails = lazy(() => import("./pages/employees/EmployeeDetails"));
const PrintEmpDetails = lazy(() => import("./pages/employees/PrintEmpDetails"));
const UsersIndex = lazy(() => import("./pages/users/UsersIndex"));
const UserDetails = lazy(() => import("./pages/users/UserDetails"));
const PermissionsIndex = lazy(() => import("./pages/permissions/PermissionsIndex"));
const Roles = lazy(() => import("./pages/roles/RolesIndex"));
const RoleDetails = lazy(() => import("./pages/roles/RoleDetails"));
const RoleUpdate = lazy(() => import("./pages/roles/RoleUpdate"));
const CreateRole = lazy(() => import("./pages/roles/CreateRole"));
const CreateUser = lazy(() => import("./pages/users/CreateUser"));
const UpdateUser = lazy(() => import("./pages/users/UpdateUser"));
const PrintUser = lazy(() => import("./pages/users/PrintUser"));

const UserActivityIndex = lazy(() => import("./pages/user-activity/UserActivityIndex"));
const PrintUserActivity = lazy(() => import("./pages/user-activity/PrintUserActivity"));
const LogActivityIndex = lazy(() => import("./pages/log-activity/LogActivityIndex"));
const PrintLogActivity = lazy(() => import("./pages/log-activity/PrintLogActivity"));
const DealerIndex = lazy(() => import("./pages/dealers/DealerIndex"));
const PrintDealers = lazy(() => import("./pages/dealers/PrintDealers"));
const DealerForm = lazy(() => import("./pages/dealers/DealerForm"));
const DealerUpdate = lazy(() => import("./pages/dealers/DealerUpdate"));
const DealerDetails = lazy(() => import("./pages/dealers/DealerDetails"));
const PrintDealerDetails = lazy(() => import("./pages/dealers/PrintDealerDetails"));

const ProductIndex = lazy(() => import("./pages/products/ProductIndex"));
const ProductForm = lazy(() => import("./pages/products/ProductForm"));
const ProductUpdate = lazy(() => import("./pages/products/ProductUpdate"));
const ProductDetail = lazy(() => import("./pages/products/ProductDetail"));
const PrintProducts = lazy(() => import("./pages/products/PrintProducts"));
// import PrintProductDetails from "./pages/products/PrintProductDetails";
const CategoryIndex = lazy(() => import("./pages/categories/CategoryIndex"));
const SubCategoryIndex = lazy(() => import("./pages/sub-categories/SubCategoryIndex"));
const ChildCategoryIndex = lazy(() => import("./pages/child-categories/ChildCategoryIndex"));
const UnitIndex = lazy(() => import("./pages/units/UnitIndex"));
const BankListIndex = lazy(() => import("./pages/bank-list/BankListIndex"));
const NewBankListIndex = lazy(() => import("./pages/new-bank-list/NewBankListIndex"));
const PrintBankList = lazy(() => import("./pages/bank-list/PrintBankList"));
const PaymentTypeIndex = lazy(() => import("./pages/payment-type/PaymentTypeIndex"));
const ZoneIndex = lazy(() => import("./pages/zone/ZoneIndex"));
const PrintZone = lazy(() => import("./pages/zone/PrintZone"));
import AuthService from "./services/AuthService"; // Import AuthService
const AllChartHeadLedgerIndex = lazy(() => import("./pages/all-chart-ledger/AllChartHeadLedgerIndex"));
const PrintChartHeadLedger = lazy(() => import("./pages/all-chart-ledger/PrintChartHeadLedger"));
const BankLedgerIndex = lazy(() => import("./pages/bank-ledger/BankLedgerIndex"));
const PrintBankLedger = lazy(() => import("./pages/bank-ledger/PrintBankLedger"));
const BankTransferIndex = lazy(() => import("./pages/bank-transfer/BankTransferIndex"));
const BankTransferForm = lazy(() => import("./pages/bank-transfer/BankTransferForm"));
const BankTransferUpdate = lazy(() => import("./pages/bank-transfer/BankTransferUpdate"));
const PrintBankTransfer = lazy(() => import("./pages/bank-transfer/PrintBankTransfer"));
const JournalEntryIndex = lazy(() => import("./pages/journal-entry/JournalEntryIndex"));
const PrintJournalEntry = lazy(() => import("./pages/journal-entry/PrintJournalEntry"));
const JournalEntryForm = lazy(() => import("./pages/journal-entry/JournalEntryForm"));
const JournalEntryUpdate = lazy(() => import("./pages/journal-entry/JournalEntryUpdate"));
const JournalEntryDetails = lazy(() => import("./pages/journal-entry/JournalEntryDetails"));
const PrintJournalEntryDetails = lazy(() => import("./pages/journal-entry/PrintJournalEntryDetails"));
const PaymentReceiveIndex = lazy(() => import("./pages/pay-receive-info/PaymentReceiveIndex"));
const PaymentReceiveUpdate = lazy(() => import("./pages/pay-receive-info/PaymentReceiveUpdate"));
const PrintPaymentReceive = lazy(() => import("./pages/pay-receive-info/PrintPaymentReceive"));
const PaymentReceiveForm = lazy(() => import("./pages/pay-receive-info/PaymentReceiveForm"));
const PaymentReceiveDetails = lazy(() => import("./pages/pay-receive-info/PaymentReceiveDetails"));
const PrintPaymentReceiveDetails = lazy(() => import("./pages/pay-receive-info/PrintPaymentReceiveDetails"));
const AccountClassIndex = lazy(() => import("./pages/acc-class/AccountClassIndex"));
const AccountGroupIndex = lazy(() => import("./pages/acc-group/AccountGroupIndex"));
const AccountSubGroupIndex = lazy(() => import("./pages/acc-sub-group/AccountSubGroupIndex"));
const AccountLedgerNameIndex = lazy(() => import("./pages/acc-ledger/AccountLedgerNameIndex"));
const PrintAccountLedgerName = lazy(() => import("./pages/acc-ledger/PrintAccountLedgerName"));
const PaymentPayableIndex = lazy(() => import("./pages/pay-payable-info/PaymentPayableIndex"));
const PrintPayablePayment = lazy(() => import("./pages/pay-payable-info/PrintPayablePayment"));
const PaymentPayableForm = lazy(() => import("./pages/pay-payable-info/PaymentPayableForm"));
const PaymentPayableUpdate = lazy(() => import("./pages/pay-payable-info/PaymentPayableUpdate"));
const PaymentPayableDetails = lazy(() => import("./pages/pay-payable-info/PaymentPayableDetails"));
const PrintPaymentPayableDetails = lazy(() => import("./pages/pay-payable-info/PrintPaymentPayableDetails"));
//Feed inventory
const FeedTransferIndex = lazy(() => import("./pages/feed-transfer/FeedTransferIndex"));
const FeedTransferForm = lazy(() => import("./pages/feed-transfer/FeedTransferForm"));
const FeedTransferDetails = lazy(() => import("./pages/feed-transfer/FeedTransferDetails"));
const FeedTransferUpdate = lazy(() => import("./pages/feed-transfer/FeedTransferUpdate"));
const PrintFeedTransfer = lazy(() => import("./pages/feed-transfer/PrintFeedTransfer"));
const PrintFeedTransferDetails = lazy(() => import("./pages/feed-transfer/PrintFeedTransferDetails"));
const FeedTransferChallan = lazy(() => import("./pages/feed-transfer/FeedTransferChallan"));
const FeedReceiveIndex = lazy(() => import("./pages/feed-receive/FeedReceiveIndex"));
const PrintFeedReceive = lazy(() => import("./pages/feed-receive/PrintFeedReceive"));
const FeedReceiveForm = lazy(() => import("./pages/feed-receive/FeedReceiveForm"));
const FeedReceiveUpdate = lazy(() => import("./pages/feed-receive/FeedReceiveUpdate"));
const FeedReceiveDetails = lazy(() => import("./pages/feed-receive/FeedReceiveDetails"));
const PrintFeedReceiveDetails = lazy(() => import("./pages/feed-receive/PrintFeedReceiveDetails"));
const FeedStockIndex = lazy(() => import("./pages/feed-stock/FeedStockIndex"));
const PrintFeedStock = lazy(() => import("./pages/feed-stock/PrintFeedStock"));
const FpLedgerIndex = lazy(() => import("./pages/feed-production-ledger/FpLedgerIndex"));
const PrintFpLedger = lazy(() => import("./pages/feed-production-ledger/PrintFpLedger"));
const FeedStockAdjustmentIndex = lazy(() => import("./pages/feed-stock-adjustment/FeedStockAdjustmentIndex"));
const PrintFeedStockAdjustment = lazy(() => import("./pages/feed-stock-adjustment/PrintFeedStockAdjustment"));
const FeedStockAdjustmentForm = lazy(() => import("./pages/feed-stock-adjustment/FeedStockAdjustmentForm"));
const FeedStockAdjustmentUpdate = lazy(() => import("./pages/feed-stock-adjustment/FeedStockAdjustmentUpdate"));
const FeedStockAdjustmentDetails = lazy(() => import("./pages/feed-stock-adjustment/FeedStockAdjustmentDetails"));
const PrintFeedAdjustmentDetails = lazy(() => import("./pages/feed-stock-adjustment/PrintFeedAdjustmentDetails"));
const LabourInfoIndex = lazy(() => import("./pages/labour-info/LabourInfoIndex"));
const PrintLabourInfo = lazy(() => import("./pages/labour-info/PrintLabourInfo"));
const LabourInfoForm = lazy(() => import("./pages/labour-info/LabourInfoForm"));
const LabourInfoUpdate = lazy(() => import("./pages/labour-info/LabourInfoUpdate"));
const LabourDetailIndex = lazy(() => import("./pages/labour-detail/LabourDetailIndex"));
const PrintLabourDetail = lazy(() => import("./pages/labour-detail/PrintLabourDetail"));
const LabourPaymentIndex = lazy(() => import("./pages/labour-payment/LabourPaymentIndex"));
const PrintLabourPayment = lazy(() => import("./pages/labour-payment/PrintLabourPayment"));
const LabourPaymentForm = lazy(() => import("./pages/labour-payment/LabourPaymentForm"));
const LabourPaymentUpdate = lazy(() => import("./pages/labour-payment/LabourPaymentUpdate"));
const PaymentReceiveReport = lazy(() => import("./pages/pr-report/PaymentReceiveReport"));
const PrintPaymentReceiveReport = lazy(() => import("./pages/pr-report/PrintPaymentReceiveReport"));
const PrintLabourPaymentGenerate = lazy(() => import("./pages/labour-payment/PrintLabourPaymentGenerate"));
const EmpSalesGroupIndex = lazy(() => import("./pages/emp-sales-group/EmpSalesGroupIndex"));
//chicks Distribution Vehicle,Driver,Route
const VehicleIndex = lazy(() => import("./pages/vehicle/VehicleIndex"));
const DriverIndex = lazy(() => import("./pages/driver/DriverIndex"));
const RouteIndex = lazy(() => import("./pages/road/RouteIndex"));
//chicks Distribution
const ChicksDeliveryIndex = lazy(() => import("./pages/distributions/ChicksDeliveryIndex"));
const DistributionPage = lazy(() => import("./pages/distributions/DistributionPage"));
const DriverInfoCreate = lazy(() => import("./pages/distributions/DriverInfoCreate"));
const PrintDeliveryDistribution = lazy(() => import("./pages/distributions/PrintDeliveryDistribution"));
const PrintHatcheryDistribution = lazy(() => import("./pages/distributions/PrintHatcheryDistribution"));
const ChicksDeliveryChallan = lazy(() => import("./pages/distributions/ChicksDeliveryChallan"));
const ChicksDeliveryInvoice = lazy(() => import("./pages/distributions/ChicksDeliveryInvoice"));
const TripInformationTable = lazy(() => import("@/pages/Trips/TripInfo.jsx"));
const ClientsInfoTable = lazy(() => import("@/pages/clients/ClientsInfoTable.jsx"));
const Clients = lazy(() => import("@/pages/clients/Index.jsx"));
const VSupInfoTable = lazy(() => import("@/pages/vehicleSuppliers/VSupInfoTable.jsx"));
const VehicleSuppliers = lazy(() => import("@/pages/vehicleSuppliers/Index.jsx"));
const Vehicles = lazy(() => import("@/pages/tp-vehicle/Index.jsx"));
const VehiclesDocuments = lazy(() => import("@/pages/tp-vehicle/VehiclesDocuments.jsx"));
const CreateVehicle = lazy(() => import("@/pages/tp-vehicle/CreateVehicle.jsx"));
//SettingArea
const SettingAreaIndex = lazy(() => import("./pages/setting-area/SettingAreaIndex"));
const UpdateSettingArea = lazy(() => import("./pages/setting-area/UpdateSettingArea"));
const SettingAreaDetails = lazy(() => import("./pages/setting-area/SettingAreaDetails"));
const CreateSettingArea = lazy(() => import("./pages/setting-area/CreateSettingArea"));
//TripPoint
const TripPointIndex = lazy(() => import("./pages/trip-points/TripPointIndex"));
const CreateTripPoint = lazy(() => import("./pages/trip-points/CreateTripPoint"));
const UpdateTripPoint = lazy(() => import("./pages/trip-points/UpdateTripPoint"));
const TripPointDetails = lazy(() => import("./pages/trip-points/TripPointDetails"));

//TripSupplierBill
const TripSupplierBills = lazy(() => import("@/pages/tp-supplier-bill/Index.jsx"));
const CreateTripSupplierBill = lazy(() => import("./pages/tp-supplier-bill/CreateTripSupplierBill"));
const UpdateTripSupplierBill = lazy(() => import("./pages/tp-supplier-bill/UpdateTripSupplierBill"));
const TripSupplierBillDetails = lazy(() => import("./pages/tp-supplier-bill/TripSupplierBillDetails"));

//TripCustomerBill
const TripCustomerBills = lazy(() => import("@/pages/tp-customer-bill/Index.jsx"));
const CreateTripCustomerBill = lazy(() => import("./pages/tp-customer-bill/CreateTripCustomerBill"));
const UpdateTripCustomerBill = lazy(() => import("./pages/tp-customer-bill/UpdateTripCustomerBill"));
const TripCustomerBillDetails = lazy(() => import("./pages/tp-customer-bill/TripCustomerBillDetails"));
const View = lazy(() => import("@/pages/tp-vehicle/View.jsx"));
//TripSuspenseIssue
const TripSuspenseIssueIndex = lazy(() => import("./pages/trip-suspanse-issue/TripSuspanseIssueIndex"));
const CreateTripSuspenseIssue = lazy(() => import("./pages/trip-suspanse-issue/CreateTripSuspenseIssue"));
const UpdateTripSuspenseIssue = lazy(() => import("./pages/trip-suspanse-issue/UpdateTripSuspenseIssue"));
const TripSuspenseIssueDetails = lazy(() => import("./pages/trip-suspanse-issue/TripSuspenseIssueDetails"));
//
const IncomeInfo = lazy(() => import("@/pages/income/IncomeInfo.jsx"));
const CreateMaintenance = lazy(() => import("@/pages/maintenance/CreateMaintenance.jsx"));
//fuel
const TFuelInfo = lazy(() => import("@/pages/fuels/TFuelInfo.jsx"));
const ValidFuel = lazy(() => import("@/pages/tFuel/validFuel/ValidFuel.jsx"));

//TripSusExSettle
const TripSuspenseSettlementPage = lazy(() => import("./pages/suspense-expense-settlement/TripSuspenseSettlementPage"));
const TripSettlementIndex = lazy(() => import("./pages/suspense-expense-settlement/TripSettlementIndex"));
const TripExpenseIndex = lazy(() => import("./pages/trip-expense/TripExpenseIndex"));
const PrintTripExpense = lazy(() => import("./pages/trip-expense/PrintTripExpense"));
const TripFuelDetailIndex = lazy(() => import("./pages/trip-fuel-details/TripFuelDetailIndex"));
const PrintTripFuelDetails = lazy(() => import("./pages/trip-fuel-details/PrintTripFuelDetails"));
//Brand
const BrandIndex = lazy(() => import("./pages/brand/BrandIndex"));
const CreateFuel = lazy(() => import("./pages/tFuel/CreateFuel"));
const UpdateVehicle = lazy(() => import("./pages/tp-vehicle/UpdateVehicle"));
const TripView = lazy(() => import("@/pages/Trips/TripView.jsx"));
const MaintenanceView = lazy(() => import("@/pages/maintenance/MaintenanceView.jsx"));
const CreateKmpl = lazy(() => import("@/pages/tKMPL/CreateKmpl.jsx"));
const UpdateKmpl = lazy(() => import("@/pages/tKMPL/UpdateKmpl.jsx"));
const UpdateFuel = lazy(() => import("@/pages/tFuel/UpdateFuel.jsx"));
const CreateMovements = lazy(() => import("@/pages/vehicle-item-movements/CreateMovements.jsx"));
const Index = lazy(() => import("@/pages/vehicle-product/Index.jsx"));
const RequestView = lazy(() => import("@/pages/t-products-requests/RequestView.jsx"));
const SettlementView = lazy(() => import("@/pages/suspense-expense-settlement/SettlementView.jsx"));

const SectorWiseClosingStockIndex = lazy(() => import("./pages/feed-stock/SectorWiseClosingStockIndex"));
const PrintSectorWiseClosingStock = lazy(() => import("./pages/feed-stock/PrintSectorWiseClosingStock"));

// // Multi Dashboard
const AccountDashboard = lazy(() => import("./pages/account-dashboard"));
const VehicleDashboard = lazy(() => import("./pages/vehicleDashboard"));
const MaintenanceDashboard = lazy(
  () => import("./pages/maintenance-dashboard"),
);
const TripsDashboard = lazy(() => import("./pages/dashboard/index2.jsx"));
const GpsDashboard = lazy(() => import("./pages/gps-dashboard/index.jsx"));

// Reports
const Reports = lazy(() => import("./pages/reports/Index.jsx"));
const MaintenanceReports = lazy(
  () => import("./pages/maintenanceReports/Index.jsx"),
);
const NewMaintenanceReports = lazy(
  () => import("./pages/newMaintenanceReports/Index.jsx"),
);
// Trips
const Trips = lazy(() => import("./pages/Trips/Index.jsx"));
// Maintenance
const Maintenance = lazy(() => import("./pages/maintenance/Index.jsx"));
// Fuel
const Fuel = lazy(() => import("./pages/tFuel/Index.jsx"));
// Maintenance Request
const RequestInfo = lazy(() => import("./pages/tMaintenanceRequest/Index.jsx"));
const CreateRequest = lazy(() => import("./pages/tMaintenanceRequest/Create.jsx"));
const MaintenanceRequestDetails = lazy(
  () => import("./pages/tMaintenanceRequest/RequestDetails.jsx"),
);
// work shop
const Workshop = lazy(() => import("@/pages/tWorkshop/Index.jsx"));
// issue types
const IssueTypes = lazy(
  () => import("@/pages/tMaintenanceIssueTypes/Index.jsx"),
);

// Kmpl
const KmplView = lazy(() => import("./pages/tKMPL/KmplView.jsx"));
const Kmpl = lazy(() => import("./pages/tKMPL/Index.jsx"));
// Vehicle Personal Item
const VehicleItems = lazy(() => import("@/pages/tVPersonal-items/Index.jsx"));
const ItemStock = lazy(() => import("./pages/vehicle-item-stocks/Index.jsx"));
const ItemMovement = lazy(
  () => import("./pages/vehicle-item-movements/Index.jsx"),
);
const ProductStoreIndex = lazy(
  () => import("./pages/t-products-requests/Index.jsx"),
);
const ProductStoreCreate = lazy(
  () => import("./pages/t-products-requests/./CreateRequest"),
);

function App() {
  const { revision } = useCacheClear();
  const navigate = useNavigate();
  const authService = useMemo(() => new AuthService(), []);

  // Token expiration check on app load and every minute
  useEffect(() => {
    const checkTokenValidity = () => {
      const result = authService.validateToken();
      // validateToken now returns { valid, reason } so an expiry can be
      // explained; older boolean returns are still tolerated.
      const isValidToken = typeof result === "object" ? result.valid : result;
      if (!isValidToken) {
        const reason = typeof result === "object" ? result.reason : null;
        if (reason && reason !== "missing") {
          sessionStorage.setItem("signOutReason", AuthService.signOutMessage(reason));
        }
        navigate("/");
      }
    };

    const handleUnauthorized = () => {
      localStorage.removeItem("token");
      localStorage.removeItem("user");
      localStorage.removeItem("loginTime");
      navigate("/");
    };

    const stopActivityTracking = authService.setupActivityListeners();
    window.addEventListener("auth:unauthorized", handleUnauthorized);

    // Run the check immediately on app load
    checkTokenValidity();

    const interval = setInterval(checkTokenValidity, 60 * 1000);

    return () => {
      clearInterval(interval);
      stopActivityTracking();
      window.removeEventListener("auth:unauthorized", handleUnauthorized);
    };
  }, [authService, navigate]);

  return (
    <main className="App hide-for-print relative">
      <GlobalDataProvider key={revision}>
        <Routes>
          <Route path="/" element={<AuthLayout />}>
            <Route path="/" element={<Login />} />
            <Route path="/login2" element={<Login2 />} />
            <Route path="/login3" element={<Login3 />} />
            <Route path="/register" element={<Register />} />
            <Route path="/register2" element={<Register2 />} />
            <Route path="/register3" element={<Register3 />} />
            <Route path="/forgot-password" element={<ForgotPass />} />
            <Route path="/forgot-password2" element={<ForgotPass2 />} />
            <Route path="/forgot-password3" element={<ForgotPass3 />} />
            <Route path="/lock-screen" element={<LockScreen />} />
            <Route path="/lock-screen2" element={<LockScreen2 />} />
            <Route path="/lock-screen3" element={<LockScreen3 />} />
          </Route>
          <Route path="/_print/*" element={<NotificationProvider><PrintLayout /></NotificationProvider>}>
            <Route path="employees" element={<PrintEmployees />} />
            <Route path="empd/:id" element={<PrintEmpDetails />} />
            <Route path="dealers-print" element={<PrintDealers />} />
            <Route path="dealer-d-print/:id" element={<PrintDealerDetails />} />
            <Route path="products-print" element={<PrintProducts />} />
            <Route path="banklp" element={<PrintBankList />} />
            <Route path="zone-print" element={<PrintZone />} />
            <Route path="userprint" element={<PrintUser />} />
            <Route
              path="chart-ledger-print"
              element={<PrintChartHeadLedger />}
            />
            <Route path="bank-ledger-print" element={<PrintBankLedger />} />
            <Route path="bank-transfer-print" element={<PrintBankTransfer />} />
            <Route path="j-entry-print" element={<PrintJournalEntry />} />
            <Route path="pr-info-print" element={<PrintPaymentReceive />} />
            <Route path="pp-info-print" element={<PrintPayablePayment />} />
            <Route
              path="acc-ledger-print"
              element={<PrintAccountLedgerName />}
            />
            <Route path="useraprint" element={<PrintUserActivity />} />
            <Route path="logaprint" element={<PrintLogActivity />} />
            <Route
              path="pay-rec-d-print/:id"
              element={<PrintPaymentReceiveDetails />}
            />
            <Route
              path="pay-payable-d-print/:id"
              element={<PrintPaymentPayableDetails />}
            />
            <Route
              path="j-entry-d-print/:id"
              element={<PrintJournalEntryDetails />}
            />
            <Route
              path="pr-report-print"
              element={<PrintPaymentReceiveReport />}
            />
            {/* Feed print inventory */}
            <Route path="feed-transfer-print" element={<PrintFeedTransfer />} />
            <Route
              path="feed-transfer-d-print/:id"
              element={<PrintFeedTransferDetails />}
            />
            <Route
              path="transport-receive-print"
              element={<PrintFeedReceive />}
            />
            <Route
              path="transport-receive-d-print/:id"
              element={<PrintFeedReceiveDetails />}
            />
            <Route path="transport-stock-print" element={<PrintFeedStock />} />
            <Route
              path="sector-wise-closing-stock-print"
              element={<PrintSectorWiseClosingStock />}
            />
            <Route path="fp-ledger-print" element={<PrintFpLedger />} />
            <Route
              path="feed-stock-adj-print"
              element={<PrintFeedStockAdjustment />}
            />
            <Route
              path="feed-stock-adj-d-print/:id"
              element={<PrintFeedAdjustmentDetails />}
            />
            <Route path="lab-detail-print" element={<PrintLabourDetail />} />
            <Route path="lab-info-print" element={<PrintLabourInfo />} />
            <Route path="lab-payment-print" element={<PrintLabourPayment />} />
            <Route
              path="lab-pay-gen-print"
              element={<PrintLabourPaymentGenerate />}
            />

            {/* chicks print */}
            <Route
              path="c-delivery-print"
              element={<PrintDeliveryDistribution />}
            />
            <Route
              path="c-hatchery-print"
              element={<PrintHatcheryDistribution />}
            />

            <Route path="trip-expense-print" element={<PrintTripExpense />} />
            <Route path="t-fuel-d-print" element={<PrintTripFuelDetails />} />
          </Route>

          <Route path="/*" element={<NotificationProvider><Layout /></NotificationProvider>}>
            <Route path="dashboard" element={<Dashboard />} />
            {/* Multi Dashbord  */}
            <Route path="account-dashboard" element={<AccountDashboard />} />
            <Route path="vehicle-dashboard" element={<VehicleDashboard />} />
            <Route
              path="maintenance-dashboard"
              element={<MaintenanceDashboard />}
            />
            <Route path="trip-dashboard" element={<TripsDashboard />} />
            <Route path="gps-dashboard" element={<GpsDashboard />} />

            {/* Multi Dashbord */}
            <Route path="ecommerce" element={<Ecommerce />} />
            <Route path="crm" element={<CrmPage />} />
            <Route path="project" element={<ProjectPage />} />
            <Route path="banking" element={<BankingPage />} />
            {/* App pages */}
            <Route path="todo" element={<TodoPage />} />
            <Route path="email" element={<EmailPage />} />
            <Route path="chat" element={<ChatPage />} />
            <Route path="projects" element={<ProjectPostPage />} />
            <Route path={"projects/:id"} element={<ProjectDetailsPage />} />
            <Route path="project-details" element={<ProjectDetailsPage />} />
            <Route path="kanban" element={<KanbanPage />} />
            <Route path="calender" element={<CalenderPage />} />
            {/* Components pages */}
            <Route path="button" element={<Button />} />
            <Route path="dropdown" element={<Dropdown />} />
            <Route path="badges" element={<Badges />} />
            <Route path="colors" element={<Colors />} />
            <Route path="typography" element={<Typography />} />
            <Route path="alert" element={<Alert />} />
            <Route path="progress-bar" element={<Progressbar />} />
            <Route path="card" element={<Card />} />
            <Route path="image" element={<Image />} />
            <Route path="Placeholder" element={<Placeholder />} />
            <Route path="tooltip-popover" element={<Tooltip />} />
            <Route path="modal" element={<Modal />} />
            <Route path="carousel" element={<Carousel />} />
            <Route path="Paginations" element={<Pagination />} />
            <Route path="tab-accordion" element={<TabsAc />} />
            <Route path="video" element={<Video />} />
            <Route path="input" element={<InputPage />} />
            <Route path="textarea" element={<TextareaPage />} />
            <Route path="checkbox" element={<CheckboxPage />} />
            <Route path="radio-button" element={<RadioPage />} />
            <Route path="switch" element={<SwitchPage />} />
            <Route path="input-group" element={<InputGroupPage />} />
            <Route path="input-layout" element={<InputlayoutPage />} />
            <Route path="input-mask" element={<InputMask />} />
            <Route path="form-validation" element={<FormValidation />} />
            <Route path="file-input" element={<FileInput />} />
            <Route path="form-repeater" element={<FormRepeater />} />
            <Route path="form-wizard" element={<FormWizard />} />
            <Route path="select" element={<SelectPage />} />
            <Route path="date-time-picker" element={<Flatpicker />} />
            <Route path="appex-chart" element={<AppexChartPage />} />
            <Route path="chartjs" element={<ChartJs />} />
            <Route path="recharts" element={<Recharts />} />
            <Route path="map" element={<MapPage />} />
            <Route path="table-basic" element={<BasicTablePage />} />
            <Route path="react-table" element={<TanstackTable />} />
            <Route path="invoice" element={<InvoicePage />} />
            <Route path="invoice-add" element={<InvoiceAddPage />} />
            <Route path="invoice-preview" element={<InvoicePreviewPage />} />
            <Route path="invoice-edit" element={<InvoiceEditPage />} />
            <Route path="pricing" element={<PricingPage />} />
            <Route path="blank-page" element={<BlankPage />} />
            <Route path="blog" element={<BlogPage />} />
            <Route path="blog-details" element={<BlogDetailsPage />} />
            <Route path="faq" element={<FaqPage />} />
            <Route path="settings" element={<Settings />} />
            <Route path="profile" element={<Profile />} />
            <Route path="basic" element={<BasicWidget />} />
            <Route path="statistic" element={<StatisticWidget />} />
            <Route path="icons" element={<IconPage />} />
            <Route path="notifications" element={<NotificationPage />} />
            <Route path="notifications/rules" element={<NotificationRulesPage />} />
            <Route path="changelog" element={<ChangelogPage />} />
            <Route path="products" element={<EcommercePage />} />
            <Route path="products/:id" element={<ProductDetails />} />
            <Route path="cart" element={<Cart />} />
            <Route path="wishlist" element={<Wishlist />} />
            <Route path="orders" element={<Orders />} />
            <Route path="order-details" element={<OrderDetails />} />
            <Route path="checkout" element={<Checkout />} />
            <Route path="add-product" element={<AddProduct />} />
            <Route path="edit-product" element={<EditProduct />} />
            <Route path="customers" element={<Customers />} />
            <Route path="sellers" element={<Sellers />} />
            <Route path="invoice-ecommerce" element={<InvoiceEPage />} />
            {/* PPHL Acounts pages */}
            <Route path="companies" element={<CompanyIndex />} />
            <Route path="sms" element={<SMSIndex />} />
            <Route path="sectors" element={<SectorIndex />} />
            <Route path="shifts" element={<ShiftsIndex />} />
            <Route path="departments" element={<DepartmentIndex />} />
            <Route path="designations" element={<DesignationIndex />} />
            <Route path="q-types" element={<QuantityTypeIndex />} />
            <Route path="employees" element={<EmployeesIndex />} />
            <Route path="employee-create" element={<EmployeeForm />} />
            <Route path="update-employee/:id" element={<EmployeeUpdate />} />
            <Route path="employee-details/:id" element={<EmployeeDetails />} />
            <Route path="dealers" element={<DealerIndex />} />
            <Route path="dealer-create" element={<DealerForm />} />
            <Route path="update-dealer/:id" element={<DealerUpdate />} />
            <Route path="dealer-details/:id" element={<DealerDetails />} />
            <Route path="products-index" element={<ProductIndex />} />
            <Route path="product-create-form" element={<ProductForm />} />
            <Route path="update-product/:id" element={<ProductUpdate />} />
            <Route path="product-details/:id" element={<ProductDetail />} />
            <Route path="categories" element={<CategoryIndex />} />
            <Route path="sub-categories" element={<SubCategoryIndex />} />
            <Route path="child-categories" element={<ChildCategoryIndex />} />
            <Route path="units" element={<UnitIndex />} />
            <Route path="permissions" element={<PermissionsIndex />} />
            <Route path="roles" element={<Roles />} />
            <Route path="roles/:id" element={<RoleDetails />} />
            <Route path="update-role/:id" element={<RoleUpdate />} />
            <Route path="create-role" element={<CreateRole />} />
            <Route path="users" element={<UsersIndex />} />
            <Route path="user-details/:id" element={<UserDetails />} />
            <Route path="create-user" element={<CreateUser />} />
            <Route path="update-user/:id" element={<UpdateUser />} />
            <Route path="user-activity" element={<UserActivityIndex />} />
            <Route path="log-activity" element={<LogActivityIndex />} />
            <Route path="bank-lists" element={<BankListIndex />} />
            <Route path="new-bank-lists" element={<NewBankListIndex />} />
            <Route path="p-types" element={<PaymentTypeIndex />} />
            {/* feed inventory route start here  */}
            {/* feed transfers  */}
            <Route path="feed-transfers" element={<FeedTransferIndex />} />
            <Route path="feed-trans-create" element={<FeedTransferForm />} />
            <Route
              path="feed-transfer-details/:id"
              element={<FeedTransferDetails />}
            />
            <Route
              path="update-feed-transfer/:id"
              element={<FeedTransferUpdate />}
            />
            <Route
              path="feed-transfer-chalan"
              element={<FeedTransferChallan />}
            />
            {/* feed receives  */}
            <Route path="transport-receives" element={<FeedReceiveIndex />} />
            <Route
              path="transport-receive-create"
              element={<FeedReceiveForm />}
            />
            <Route
              path="update-transport-receive/:id"
              element={<FeedReceiveUpdate />}
            />
            <Route
              path="transport-receive-details/:id"
              element={<FeedReceiveDetails />}
            />
            {/* feed stock */}
            <Route path="transport-stocks" element={<FeedStockIndex />} />
            {/* feed production ledger */}
            <Route path="fp-ledgers" element={<FpLedgerIndex />} />
            {/* feed stock adjustments */}
            <Route
              path="feed-stock-adj-index"
              element={<FeedStockAdjustmentIndex />}
            />
            <Route
              path="create-feed-stock-adj"
              element={<FeedStockAdjustmentForm />}
            />
            <Route
              path="update-feed-stock-adj/:id"
              element={<FeedStockAdjustmentUpdate />}
            />
            <Route
              path="feed-stock-adj-details/:id"
              element={<FeedStockAdjustmentDetails />}
            />
            {/* labourInfo route  */}
            <Route path="lab-infos" element={<LabourInfoIndex />} />
            <Route path="lab-info-create" element={<LabourInfoForm />} />
            <Route path="update-lab-info/:id" element={<LabourInfoUpdate />} />

            {/* labourDetail route  */}
            <Route path="lab-details" element={<LabourDetailIndex />} />

            {/* labourPayment route  */}
            <Route path="lab-payments" element={<LabourPaymentIndex />} />
            <Route path="lab-payment-create" element={<LabourPaymentForm />} />
            <Route
              path="update-lab-payment/:id"
              element={<LabourPaymentUpdate />}
            />
            <Route
              path="payment-receive-reports"
              element={<PaymentReceiveReport />}
            />
            {/* chicks route start here  */}
            {/*  Vehicle,Driver,Route route  */}
            <Route path="vehicles" element={<VehicleIndex />} />
            <Route path="drivers" element={<DriverIndex />} />
            <Route path="routes" element={<RouteIndex />} />

            {/* chicks Distribution  */}
            <Route path="c-deliveries" element={<ChicksDeliveryIndex />} />
            <Route path="cd-info" element={<DriverInfoCreate />} />
            <Route path="chicks-distribution" element={<DistributionPage />} />
            <Route
              path="c-delivery-challan"
              element={<ChicksDeliveryChallan />}
            />
            <Route
              path="c-delivery-invoice"
              element={<ChicksDeliveryInvoice />}
            />
            {/* chicks route end here  */}
            <Route path="zones" element={<ZoneIndex />} />
            <Route
              path="all-chart-ledgers"
              element={<AllChartHeadLedgerIndex />}
            />
            <Route path="b-ledgers" element={<BankLedgerIndex />} />
            <Route path="bt-infos" element={<BankTransferIndex />} />
            <Route path="bt-info-create" element={<BankTransferForm />} />
            <Route path="update-bt-info/:id" element={<BankTransferUpdate />} />

            <Route path="j-entries" element={<JournalEntryIndex />} />
            <Route path="j-entries-create" element={<JournalEntryForm />} />
            <Route
              path="update-jr-entries/:id"
              element={<JournalEntryUpdate />}
            />
            <Route
              path="details-jr-entries/:id"
              element={<JournalEntryDetails />}
            />

            <Route path="pr-infos" element={<PaymentReceiveIndex />} />
            <Route path="pr-info-create" element={<PaymentReceiveForm />} />
            <Route
              path="update-pr-info/:id"
              element={<PaymentReceiveUpdate />}
            />
            <Route
              path="details-pr-info/:id"
              element={<PaymentReceiveDetails />}
            />

            <Route path="pp-infos" element={<PaymentPayableIndex />} />
            <Route path="pp-info-create" element={<PaymentPayableForm />} />
            <Route
              path="update-pp-info/:id"
              element={<PaymentPayableUpdate />}
            />
            <Route
              path="details-pp-info/:id"
              element={<PaymentPayableDetails />}
            />
            <Route path="acc-class" element={<AccountClassIndex />} />
            <Route path="acc-groups" element={<AccountGroupIndex />} />
            <Route path="acc-sub-groups" element={<AccountSubGroupIndex />} />
            <Route
              path="acc-ledger-names"
              element={<AccountLedgerNameIndex />}
            />
            <Route path="emp-sales-groups" element={<EmpSalesGroupIndex />} />

            {/*------------------------------------------------------------ Reports ---------------------------------*/}
            <Route path="reports" element={<Reports />} />
            <Route
              path="maintenance-reports"
              element={<MaintenanceReports />}
            />
            <Route
              path="new-maintenance-report"
              element={<NewMaintenanceReports />}
            />

            {/*------------------------------------------------------------ Trips -----------------------------------*/}
            <Route path="trip-bookings" element={<Trips />} />
            <Route path="trip-information" element={<TripInformationTable />} />
            <Route path="trip-view/:id" element={<TripView />} />

            {/*------------------------------------------------------------- Income ---------------------------------*/}
            <Route path="income-info" element={<IncomeInfo />} />

            {/*--------------------------------------------------------- Vehicle  -----------------------------------*/}
            <Route path="vehicles-info" element={<Vehicles />} />
            <Route path="vehicles-documents" element={<VehiclesDocuments />} />
            <Route path="create-vehicle" element={<CreateVehicle />} />
            <Route path="vehicles-info/:id" element={<View />} />
            <Route path="update-vehicle/:id" element={<UpdateVehicle />} />
            <Route path="v-personal-item" element={<VehicleItems />} />
            <Route path="item-stocks" element={<ItemStock />} />
            <Route path="vehicle-product" element={<Index />} />

            {/*----------------------------------------------- Vehicle Movements  -----------------------------------*/}
            <Route path="item-movements" element={<ItemMovement />} />
            <Route path="create-movements" element={<CreateMovements />} />

            {/*--------------------------------------------------- Product store  -----------------------------------*/}
            <Route
              path="product-store-request"
              element={<ProductStoreIndex />}
            />
            <Route
              path="product-store-request-create"
              element={<ProductStoreCreate />}
            />
            <Route path="product-store-request/:id" element={<RequestView />} />

            {/*-------------------------------------------------------- Maintenance ---------------------------------*/}
            <Route path="maintenance-types" element={<Maintenance />} />
            <Route path="create-maintenance" element={<CreateMaintenance />} />
            <Route path="maintenance-types/:id" element={<MaintenanceView />} />
            <Route path="request-info" element={<RequestInfo />} />
            <Route path="request-info/:id" element={<MaintenanceRequestDetails />} />
            <Route path="create-request" element={<CreateRequest />} />
            <Route path="update-request/:id" element={<CreateRequest />} />
            <Route path="work-shop" element={<Workshop />} />
            <Route path="issue-types" element={<IssueTypes />} />

            {/*--------------------------------------------------------- Fuel Issue ---------------------------------*/}
            <Route path="fuel-info" element={<Fuel />} />
            <Route path="create-fuel" element={<CreateFuel />} />
            <Route path="update-fuel/:id" element={<UpdateFuel />} />
            <Route path="valid-fuel" element={<ValidFuel />} />
            {/*-------------------------------------------------------------- Fuel ---------------------------------*/}
            <Route path="fuels" element={<TFuelInfo />} />

            {/*----------------------------------------------------------- TripFuelDetails ---------------------------------*/}
            <Route path="trip-fuel-details" element={<TripFuelDetailIndex />} />

            {/*--------------------------------------------------- KMPL ---------------------------------------------*/}
            <Route path="kmpl-info" element={<Kmpl />} />
            <Route path="create-kmpl" element={<CreateKmpl />} />
            <Route path="kmpl-info/:id" element={<KmplView />} />
            <Route path="update-kmpl/:id" element={<UpdateKmpl />} />

            {/*-------------------------------------------------------- SettingArea ---------------------------------*/}
            <Route path="setting-areas" element={<SettingAreaIndex />} />
            <Route path="create-setting-area" element={<CreateSettingArea />} />
            <Route
              path="update-setting-area/:id"
              element={<UpdateSettingArea />}
            />
            <Route
              path="setting-area-details/:id"
              element={<SettingAreaDetails />}
            />

            {/*----------------------------------------------------------- TripPoint ---------------------------------*/}
            <Route path="trip-points" element={<TripPointIndex />} />
            <Route path="create-trip-point" element={<CreateTripPoint />} />
            <Route path="update-trip-point/:id" element={<UpdateTripPoint />} />
            <Route
              path="trip-point-details/:id"
              element={<TripPointDetails />}
            />

            {/*----------------------------------------------------------- TripSupplierBill ---------------------------------*/}
            <Route path="trip-supplier-bills" element={<TripSupplierBills />} />
            <Route
              path="create-t-supp-b"
              element={<CreateTripSupplierBill />}
            />
            <Route
              path="update-t-supp-b/:id"
              element={<UpdateTripSupplierBill />}
            />
            <Route
              path="t-supp-b-details/:id"
              element={<TripSupplierBillDetails />}
            />
            {/*----------------------------------------------------------- TripCustomerBill ---------------------------------*/}
            <Route path="trip-customer-bills" element={<TripCustomerBills />} />
            <Route path="create-t-cus-b" element={<CreateTripCustomerBill />} />
            <Route
              path="update-t-cus-b/:id"
              element={<UpdateTripCustomerBill />}
            />
            <Route
              path="t-cus-b-details/:id"
              element={<TripCustomerBillDetails />}
            />
            {/*----------------------------------------------------------- TripSuspenseIssue ---------------------------------*/}
            <Route
              path="trip-suspense-issues"
              element={<TripSuspenseIssueIndex />}
            />
            <Route
              path="create-ts-issue"
              element={<CreateTripSuspenseIssue />}
            />
            <Route
              path="update-ts-issue/:id"
              element={<UpdateTripSuspenseIssue />}
            />
            <Route
              path="ts-issue-details/:id"
              element={<TripSuspenseIssueDetails />}
            />

            {/*----------------------------------------------------------- TripExpense ---------------------------------*/}
            <Route path="trip-expense" element={<TripExpenseIndex />} />
            {/*----------------------------------------------------------- TripExSettle ---------------------------------*/}
            <Route
              path="expense-settles"
              element={<TripSuspenseSettlementPage />}
            />

            <Route
              path="expense-settles-index"
              element={<TripSettlementIndex />}
            />
            <Route
              path="expense-settles-index/:id"
              element={<SettlementView />}
            />

            {/*----------------------------------------------------------- ProductBrand ---------------------------------*/}
            <Route path="brands" element={<BrandIndex />} />

            {/*----------------------------------------------------------- SectorWiseClosingStock ---------------------------------*/}
            <Route
              path="sector-wise-closing-stocks"
              element={<SectorWiseClosingStockIndex />}
            />

            {/*----------------------------------------------------------- Hr Setting ---------------------------------*/}
            <Route path="hrsetting" element={<HrSettingIndex />} />
            <Route path="*" element={<Navigate to="/404" />} />
          </Route>
          <Route
            path="/404"
            element={
              <Suspense fallback={<Loading />}>
                <Error />
              </Suspense>
            }
          />
          <Route
            path="/coming-soon"
            element={
              <Suspense fallback={<Loading />}>
                <ComingSoonPage />
              </Suspense>
            }
          />
          <Route
            path="/under-construction"
            element={
              <Suspense fallback={<Loading />}>
                <UnderConstructionPage />
              </Suspense>
            }
          />
        </Routes>
      </GlobalDataProvider>
    </main>
  );
}

export default App;
