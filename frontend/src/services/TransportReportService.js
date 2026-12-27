import { toast } from "react-toastify";
import ServiceBase from "./ServiceBase";

const buildQueryString = (filters = {}) => {
  const params = new URLSearchParams();

  Object.entries(filters).forEach(([key, value]) => {
    if (
      value === undefined ||
      value === null ||
      value === "" ||
      value === "all"
    ) {
      return;
    }

    if (Array.isArray(value)) {
      const cleanValue = value
        .filter((item) => item !== undefined && item !== null && item !== "")
        .join(",");

      if (cleanValue) {
        params.append(key, cleanValue);
      }

      return;
    }

    params.append(key, value);
  });

  return params.toString();
};

class TransportReportService extends ServiceBase {
  async TripCustomerBillWiseReport(filters = {}) {
    try {
      const queryString = buildQueryString(filters);

      const url = `${this.baseURL}/api/v2/reports/customer-bill-wise${
        queryString ? `?${queryString}` : ""
      }`;

      const res = await this.axios.get(url);

      return {
        success: res?.data?.success ?? false,
        message: res?.data?.message || "",
        summary: res?.data?.summary || {
          totalBills: 0,
          totalAmount: 0,
          approvedAmount: 0,
        },
        customerSummary: res?.data?.customerSummary || [],
        headSummary: res?.data?.headSummary || [],
        data: res?.data?.data || [],
        meta: res?.data?.meta || {},
      };
    } catch (err) {
      const message =
        err?.response?.data?.message ||
        err?.response?.data?.error ||
        "Failed to fetch Customer Bill Wise Report";

      toast.error(message);
      throw err;
    }
  }

  async TripSupplierBillWiseReport(filters = {}) {
    try {
      const queryString = buildQueryString(filters);

      const url = `${this.baseURL}/api/v2/reports/supplier-bill-wise${
        queryString ? `?${queryString}` : ""
      }`;

      const res = await this.axios.get(url);

      return {
        success: res?.data?.success ?? false,
        message: res?.data?.message || "",
        summary: res?.data?.summary || {
          totalBills: 0,
          totalAmount: 0,
          approvedAmount: 0,
        },
        supplierSummary: res?.data?.supplierSummary || [],
        headSummary: res?.data?.headSummary || [],
        data: res?.data?.data || [],
        meta: res?.data?.meta || {},
      };
    } catch (err) {
      const message =
        err?.response?.data?.message ||
        err?.response?.data?.error ||
        "Failed to fetch Supplier Bill Wise Report";

      toast.error(message);
      throw err;
    }
  }

  async TripVehicleWiseReport(filters = {}) {
    try {
      const queryString = buildQueryString(filters);

      const url = `${this.baseURL}/api/v2/reports/vehicle-wise${
        queryString ? `?${queryString}` : ""
      }`;

      const res = await this.axios.get(url);

      return {
        success: res?.data?.success ?? false,
        message: res?.data?.message || "",
        summary: res?.data?.summary || {
          totalVehicles: 0,
          totalTrips: 0,
          totalIncome: 0,
          totalExpense: 0,
          totalProfitLoss: 0,
          totalInsideFuelQty: 0,
          totalInsideFuelCost: 0,
          totalOutsideFuelQty: 0,
          totalOutsideFuelCost: 0,
          totalFuelQty: 0,
          totalFuelCost: 0,
        },
        data: res?.data?.data || [],
        meta: res?.data?.meta || {},
      };
    } catch (err) {
      const message =
        err?.response?.data?.message ||
        err?.response?.data?.error ||
        "Failed to fetch Vehicle Wise Report";

      toast.error(message);
      throw err;
    }
  }

  async TripDriverBillReport(filters = {}) {
    try {
      const queryString = buildQueryString(filters);

      const url = `${this.baseURL}/api/v2/reports/driver-bill-wise${
        queryString ? `?${queryString}` : ""
      }`;

      const res = await this.axios.get(url);

      return {
        success: res?.data?.success ?? false,
        message: res?.data?.message || "",
        summary: res?.data?.summary || {
          totalRows: 0,
          totalAdvanceAmount: 0,
          totalExpenseAmount: 0,
          totalFuelAmount: 0,
          totalFuelQty: 0,
          totalSettlementUsedAmount: 0,
          totalSettlementReturnAmount: 0,
          totalSettlementPayableAmount: 0,
          totalCashReturnReceived: 0,
          totalCashPaidToDriver: 0,
        },
        // sourceSummary: res?.data?.sourceSummary || [],
        // driverSummary: res?.data?.driverSummary || [],
        // tripSummary: res?.data?.tripSummary || [],
        // data: res?.data?.data || [],
        driverSummary: res?.data?.driverSummary || [],
        meta: res?.data?.meta || {},
      };
    } catch (err) {
      const message =
        err?.response?.data?.message ||
        err?.response?.data?.error ||
        "Failed to fetch Driver Bill Report";

      toast.error(message);
      throw err;
    }
  }

  async TripFuelBillWiseReport(filters = {}) {
    try {
      const queryString = buildQueryString(filters);

      const url = `${this.baseURL}/api/v2/reports/fuel-bill-wise${
        queryString ? `?${queryString}` : ""
      }`;

      const res = await this.axios.get(url);

      return {
        success: res?.data?.success ?? false,
        message: res?.data?.message || "",
        fuelType: res?.data?.fuelType || "all",

        summary: res?.data?.summary || {
          totalFuelGroups: 0,
          totalTrips: 0,
          totalRows: 0,

          totalInsideFuelQty: 0,
          totalInsideFuelCost: 0,

          totalOutsideFuelQty: 0,
          totalOutsideFuelCost: 0,

          totalFuelQty: 0,
          totalFuelCost: 0,
        },

        sourceSummary: res?.data?.sourceSummary || [],
        data: res?.data?.data || [],

        meta: res?.data?.meta || {
          totalFuelGroups: 0,
          totalRows: 0,
          pagination: false,
        },
      };
    } catch (err) {
      const message =
        err?.response?.data?.message ||
        err?.response?.data?.error ||
        "Failed to fetch Fuel Bill Report";

      toast.error(message);
      throw err;
    }
  }

  async TripExpenseBillWiseReport(filters = {}) {
    try {
      const queryString = buildQueryString(filters);

      const url = `${this.baseURL}/api/v2/reports/expense-bill-wise${
        queryString ? `?${queryString}` : ""
      }`;

      const res = await this.axios.get(url);

      return {
        success: res?.data?.success ?? false,
        message: res?.data?.message || "",

        summary: res?.data?.summary || {
          totalRows: 0,
          totalExpenseHeads: 0,
          totalTrips: 0,
          totalDrivers: 0,
          totalVehicles: 0,
          totalAmount: 0,
        },

        expenseSummary: res?.data?.expenseSummary || [],
        driverSummary: res?.data?.driverSummary || [],
        vehicleSummary: res?.data?.vehicleSummary || [],
        tripSummary: res?.data?.tripSummary || [],

        data: res?.data?.data || [],

        meta: res?.data?.meta || {
          total: 0,
          pagination: false,
        },
      };
    } catch (err) {
      const message =
        err?.response?.data?.message ||
        err?.response?.data?.error ||
        "Failed to fetch Expense Bill Report";

      toast.error(message);
      throw err;
    }
  }

  async TripOutsideFuelExpenseReport(filters = {}) {
    try {
      const queryString = buildQueryString(filters);

      const url = `${this.baseURL}/api/v2/reports/outside-fuel-expense-wise${
        queryString ? `?${queryString}` : ""
      }`;

      const res = await this.axios.get(url);

      return {
        success: res?.data?.success ?? false,
        message: res?.data?.message || "",

        summary: res?.data?.summary || {
          totalGroups: 0,
          totalTrips: 0,
          totalRows: 0,
          totalFuelQty: 0,
          totalAmount: 0,
          averageRate: 0,
        },

        data: res?.data?.data || [],

        meta: res?.data?.meta || {
          totalGroups: 0,
          totalTrips: 0,
          totalRows: 0,
          pagination: false,
        },
      };
    } catch (err) {
      const message =
        err?.response?.data?.message ||
        err?.response?.data?.error ||
        "Failed to fetch Outside Fuel Expense Report";

      toast.error(message);
      throw err;
    }
  }

  async MaintenanceGeneralReport(filters = {}) {
    try {
      const queryString = buildQueryString(filters);

      const url = `${this.baseURL}/api/v2/reports/maintenance-general${
        queryString ? `?${queryString}` : ""
      }`;

      const res = await this.axios.get(url);

      return {
        success: res?.data?.success ?? false,
        message: res?.data?.message || "",

        summary: res?.data?.summary || {},
        charts: res?.data?.charts || {
          statusWise: [],
          vehicleWise: [],
          workshopWise: [],
        },

        data: res?.data?.data || [],
        count: res?.data?.count || 0,
        filters: res?.data?.filters || {},
      };
    } catch (err) {
      const message =
        err?.response?.data?.message ||
        err?.response?.data?.error ||
        "Failed to fetch Maintenance General Report";

      toast.error(message);
      throw err;
    }
  }

  async MaintenanceVehicleWiseReport(filters = {}) {
    try {
      const queryString = buildQueryString(filters);

      const url = `${this.baseURL}/api/v2/reports/maintenance-vehicle-wise${
        queryString ? `?${queryString}` : ""
      }`;

      const res = await this.axios.get(url);

      return {
        success: res?.data?.success ?? false,
        message: res?.data?.message || "",

        summary: res?.data?.summary || {
          total_vehicles: 0,
          total_jobs: 0,
          total_workshops: 0,
          total_issue_types: 0,
          total_mechanics: 0,

          total_labor_cost: 0,
          total_parts_cost: 0,
          total_other_cost: 0,
          total_discount: 0,
          total_tax: 0,
          total_grand_amount: 0,

          total_parts_count: 0,
          total_part_quantity: 0,
          total_parts_price: 0,

          average_job_cost: 0,

          open_jobs: 0,
          pending_jobs: 0,
          completed_jobs: 0,
          billed_jobs: 0,
          cancelled_jobs: 0,

          active_vehicles: 0,
          maintenance_vehicles: 0,
          inactive_vehicles: 0,
          retired_vehicles: 0,
        },

        charts: res?.data?.charts || {
          statusWise: [],
          vehicleStatusWise: [],
          ownershipWise: [],
          workshopWise: [],
          issueTypeWise: [],
        },

        data: res?.data?.data || [],
        count: res?.data?.count || 0,
        filters: res?.data?.filters || {},
      };
    } catch (err) {
      const message =
        err?.response?.data?.message ||
        err?.response?.data?.error ||
        "Failed to fetch Vehicle Wise Maintenance Report";

      toast.error(message);
      throw err;
    }
  }

  async MaintenanceCostWiseReport(filters = {}) {
    try {
      const queryString = buildQueryString(filters);

      const url = `${this.baseURL}/api/v2/reports/maintenance-cost-wise${
        queryString ? `?${queryString}` : ""
      }`;

      const res = await this.axios.get(url);

      return {
        success: res?.data?.success ?? false,
        message: res?.data?.message || "",

        summary: res?.data?.summary || {
          total_jobs: 0,
          total_vehicles: 0,
          total_workshops: 0,
          total_issue_types: 0,
          total_mechanics: 0,

          total_labor_cost: 0,
          total_parts_cost: 0,
          total_other_cost: 0,
          total_discount: 0,
          total_tax: 0,
          total_grand_amount: 0,

          total_parts_count: 0,
          total_part_quantity: 0,
          total_parts_price: 0,

          average_job_cost: 0,
          highest_job_cost: 0,
          lowest_job_cost: 0,

          zero_cost_jobs: 0,
          low_cost_jobs: 0,
          medium_cost_jobs: 0,
          high_cost_jobs: 0,

          open_jobs: 0,
          pending_jobs: 0,
          completed_jobs: 0,
          billed_jobs: 0,
          cancelled_jobs: 0,
        },

        charts: res?.data?.charts || {
          costBreakdown: [],
          costRangeWise: [],
          vehicleCostWise: [],
          workshopCostWise: [],
          issueTypeCostWise: [],
          partCostWise: [],
          monthWise: [],
        },

        data: res?.data?.data || [],
        count: res?.data?.count || 0,
        filters: res?.data?.filters || {},
      };
    } catch (err) {
      const message =
        err?.response?.data?.message ||
        err?.response?.data?.error ||
        "Failed to fetch Maintenance Cost Wise Report";

      toast.error(message);
      throw err;
    }
  }

  //dashboard
  async TransportDashboardReport(filters = {}) {
    try {
      const queryString = buildQueryString(filters);

      const url = `${this.baseURL}/api/v2/transport-dashboard-report${
        queryString ? `?${queryString}` : ""
      }`;

      const res = await this.axios.get(url);

      // Backend response:
      // data: [ { filters, trips, vehicleTripFinancialSummary, topCustomers, ... } ]
      const dashboardData = Array.isArray(res?.data?.data)
        ? res.data.data[0] || {}
        : res?.data?.data || {};

      return {
        success: res?.data?.success ?? false,
        message: res?.data?.message || "",

        filters: dashboardData?.filters || {
          startDate: null,
          endDate: null,
          companyId: null,
          sectorId: null,
        },

        trips: dashboardData?.trips || {
          cards: [],
          financialSummary: {
            supplierBill: 0,
            customerBill: 0,

            insideFuelCost: 0,
            outsideFuelCost: 0,
            totalFuelCost: 0,

            tripFuelCost: 0,
            fuelIssueCost: 0,
            fuelCost: 0,

            driverBill: 0,

            totalIncome: 0,
            totalExpense: 0,
            netProfitLoss: 0,

            balance: 0,
            profit: 0,
            loss: 0,

            statusWise: [],
            chart: [],
          },
        },

        vehicleTripFinancialSummary:
          dashboardData?.vehicleTripFinancialSummary || {
            chart: [],
            table: [],
          },

        topCustomers: Array.isArray(dashboardData?.topCustomers)
          ? dashboardData.topCustomers
          : [],

        maintenance: dashboardData?.maintenance || {
          cards: [],
          totals: {
            totalJobs: 0,
          },
        },

        fuels: dashboardData?.fuels || {
          cards: [
            {
              key: "totalIssue",
              label: "Fuel Issue",
              value: 0,
            },
            {
              key: "totalUse",
              label: "Fuel Use",
              value: 0,
            },
            {
              key: "insideFuelQty",
              label: "Inside Fuel Qty",
              value: 0,
            },
            {
              key: "insideFuelCost",
              label: "Inside Fuel Cost",
              value: 0,
            },
            {
              key: "outsideFuelQty",
              label: "Outside Fuel Qty",
              value: 0,
            },
            {
              key: "outsideFuelCost",
              label: "Outside Fuel Cost",
              value: 0,
            },
            {
              key: "totalFuelQty",
              label: "Total Fuel Qty",
              value: 0,
            },
            {
              key: "totalCost",
              label: "Fuel Cost",
              value: 0,
            },
            {
              key: "totalStock",
              label: "Fuel Stock",
              value: 0,
            },
          ],
          totals: {
            totalIssue: 0,
            totalStock: 0,
          },
          statusWise: [],
        },

        inventoryStock: dashboardData?.inventoryStock || {
          cards: [],
          totals: {
            totalRows: 0,
            totalStock: 0,
            receiveQty: 0,
            issueQty: 0,
            lockQty: 0,
            stockValue: 0,
          },
          table: [],
        },
      };
    } catch (err) {
      const message =
        err?.response?.data?.message ||
        err?.response?.data?.error ||
        "Failed to fetch Transport Dashboard Report";

      toast.error(message);
      throw err;
    }
  }

  async VehicleDashboardReport(filters = {}) {
    try {
      const queryString = buildQueryString(filters);

      const url = `${this.baseURL}/api/v2/reports/vehicle-dashboard${
        queryString ? `?${queryString}` : ""
      }`;

      const res = await this.axios.get(url);

      const reportData = res?.data?.data || {};

      return {
        success: res?.data?.success ?? false,
        message: res?.data?.message || "",

        filters: {
          startDate: null,
          endDate: null,
          companyId: null,
          sectorId: null,
          vehicleId: null,
          status: null,
          ...(reportData?.filters || {}),
        },

        cards: Array.isArray(reportData?.cards) ? reportData.cards : [],

        summary: {
          totalVehicles: 0,
          activeVehicles: 0,
          inactiveVehicles: 0,
          totalIdleVehicles: 0,

          totalTrips: 0,
          totalIncome: 0,
          totalExpense: 0,
          totalProfit: 0,
          totalLoss: 0,
          netProfitLoss: 0,

          totalFuelCost: 0,
          totalMaintenanceCost: 0,
          totalDriverBill: 0,

          totalKm: 0,
          totalFuelQty: 0,
          avgActualKmpl: 0,
          avgStandardKmpl: 0,

          ...(reportData?.summary || {}),
        },

        maintenance: {
          cards: [
            {
              key: "totalJobs",
              label: "Total Jobs",
              value: 0,
            },
            {
              key: "openJobs",
              label: "Open Jobs",
              value: 0,
            },
            {
              key: "completedJobs",
              label: "Completed Jobs",
              value: 0,
            },
            {
              key: "billedJobs",
              label: "Billed Jobs",
              value: 0,
            },
            {
              key: "grandTotal",
              label: "Maintenance Cost",
              value: 0,
            },
          ],
          ...(reportData?.maintenance || {}),
        },

        fuels: {
          cards: [
            {
              key: "totalIssue",
              label: "Inside Fuel Issue",
              value: 0,
            },
            {
              key: "insideFuelQty",
              label: "Inside Fuel Qty",
              value: 0,
            },
            {
              key: "insideFuelCost",
              label: "Inside Fuel Cost",
              value: 0,
            },
            {
              key: "outsideFuelQty",
              label: "Outside Fuel Qty",
              value: 0,
            },
            {
              key: "outsideFuelCost",
              label: "Outside Fuel Cost",
              value: 0,
            },
            {
              key: "totalFuelQty",
              label: "Total Fuel Qty",
              value: 0,
            },
            {
              key: "totalFuelCost",
              label: "Total Fuel Cost",
              value: 0,
            },
          ],
          totals: {
            totalIssue: 0,

            insideFuelQty: 0,
            insideFuelCost: 0,

            outsideFuelQty: 0,
            outsideFuelCost: 0,

            totalFuelQty: 0,
            totalFuelCost: 0,

            // old frontend support
            quantity: 0,
            cost: 0,
            fuelIssueCost: 0,
            tripFuelCost: 0,
          },
          ...(reportData?.fuels || {}),
        },

        inventoryStock: {
          cards: [],
          totals: {
            totalRows: 0,
            totalStock: 0,
            receiveQty: 0,
            issueQty: 0,
            lockQty: 0,
            stockValue: 0,
          },
          table: [],
          ...(reportData?.inventoryStock || {}),
        },

        topMaintenance: Array.isArray(reportData?.topMaintenance)
          ? reportData.topMaintenance
          : [],

        idleVehicles: Array.isArray(reportData?.idleVehicles)
          ? reportData.idleVehicles
          : [],

        charts: {
          topProfitVehicles: [],
          topLossVehicles: [],
          topExpenseVehicles: [],
          topFuels: [],
          vehicleStatusWise: [],
          ...(reportData?.charts || {}),
        },

        data: Array.isArray(reportData?.data) ? reportData.data : [],
      };
    } catch (err) {
      const message =
        err?.response?.data?.message ||
        err?.response?.data?.error ||
        "Failed to fetch Vehicle Dashboard Report";

      toast.error(message);
      throw err;
    }
  }

  async MaintenanceDashboardReport(filters = {}) {
    try {
      const queryString = buildQueryString(filters);

      const url = `${this.baseURL}/api/v2/reports/maintenance-dashboard${
        queryString ? `?${queryString}` : ""
      }`;

      const res = await this.axios.get(url);

      const reportData = res?.data?.data || {};

      return {
        success: res?.data?.success ?? false,
        message: res?.data?.message || "",

        filters: reportData?.filters || {
          startDate: null,
          endDate: null,
          companyId: null,
          sectorId: null,
          vehicleId: null,
          workshopId: null,
          issueTypeId: null,
          mechanicId: null,
          status: null,
          jobStatus: null,
          requestStatus: null,
          priority: null,
        },

        cards: Array.isArray(reportData?.cards) ? reportData.cards : [],

        summary: reportData?.summary || {
          totalRequests: 0,
          totalJobs: 0,
          totalVehicles: 0,
          totalWorkshops: 0,
          totalIssueTypes: 0,
          totalMechanics: 0,

          totalLaborCost: 0,
          totalPartsCost: 0,
          totalOtherCost: 0,
          totalDiscount: 0,
          totalTax: 0,
          totalMaintenanceCost: 0,
          averageJobCost: 0,

          totalPartsCount: 0,
          totalPartsQuantity: 0,
          totalPartsPrice: 0,

          openJobs: 0,
          inProgressJobs: 0,
          completedJobs: 0,
          billedJobs: 0,
          cancelledJobs: 0,

          openRequests: 0,
          approvedRequests: 0,
          completedRequests: 0,
          cancelledRequests: 0,
        },

        requests: reportData?.requests || {
          statusWise: [],
          priorityWise: [],
          vehicleWise: [],
        },

        maintenance: reportData?.maintenance || {
          statusWise: [],
          costBreakdown: [],
        },

        vehicleWise: Array.isArray(reportData?.vehicleWise)
          ? reportData.vehicleWise
          : [],

        topMaintenance: Array.isArray(reportData?.topMaintenance)
          ? reportData.topMaintenance
          : [],

        charts: reportData?.charts || {
          jobStatusWise: [],
          requestStatusWise: [],
          priorityWise: [],
          vehicleWise: [],
          workshopWise: [],
          mechanicWise: [],
        },

        recentMaintenance: Array.isArray(reportData?.recentMaintenance)
          ? reportData.recentMaintenance
          : [],

        data: Array.isArray(reportData?.data) ? reportData.data : [],
      };
    } catch (err) {
      const message =
        err?.response?.data?.message ||
        err?.response?.data?.error ||
        "Failed to fetch Maintenance Dashboard Report";

      toast.error(message);
      throw err;
    }
  }

  async AccountsDashboardReport(filters = {}) {
    try {
      const queryString = buildQueryString(filters);

      const url = `${this.baseURL}/api/v2/reports/accounts-dashboard${
        queryString ? `?${queryString}` : ""
      }`;

      const res = await this.axios.get(url);

      const reportData = res?.data?.data || {};

      return {
        success: res?.data?.success ?? false,
        message: res?.data?.message || "",

        filters: reportData?.filters || {
          startDate: null,
          endDate: null,
          companyId: null,
          sectorId: null,
          dealerGroup: null,
          dealerId: null,
          ledgerId: null,
          status: null,
        },

        cards: Array.isArray(reportData?.cards) ? reportData.cards : [],

        summary: reportData?.summary || {
          totalDebit: 0,
          totalCredit: 0,

          totalIncome: 0,
          totalExpense: 0,
          netProfitLoss: 0,
          profit: 0,
          loss: 0,

          totalReceivable: 0,
          totalPayable: 0,

          bankIn: 0,
          bankOut: 0,
          bankBalance: 0,

          totalCollection: 0,
          totalReceiveVoucher: 0,

          totalTransactions: 0,
          totalDealers: 0,
          customerCount: 0,
          supplierCount: 0,
        },

        incomeExpense: reportData?.incomeExpense || {
          cards: [],
          headWiseIncome: [],
          headWiseExpense: [],
        },

        cashBank: reportData?.cashBank || {
          cards: [],
          bankWise: [],
          cashBankFlow: [],
        },

        receivablePayable: reportData?.receivablePayable || {
          cards: [],
          topReceivable: [],
          topPayable: [],
          dealerGroupWise: [],
        },

        paymentReceive: reportData?.paymentReceive || {
          cards: [],
          paymentModeWise: [],
          paymentForWise: [],
          recentReceives: [],
        },

        charts: reportData?.charts || {
          monthlyIncomeExpense: [],
          topIncomeHeads: [],
          topExpenseHeads: [],
          bankWise: [],
          dealerGroupWise: [],
        },

        recentTransactions: Array.isArray(reportData?.recentTransactions)
          ? reportData.recentTransactions
          : [],

        data: reportData?.data || {
          transactions: [],
          topReceivable: [],
          topPayable: [],
        },
      };
    } catch (err) {
      const message =
        err?.response?.data?.message ||
        err?.response?.data?.error ||
        "Failed to fetch Accounts Dashboard Report";

      toast.error(message);
      throw err;
    }
  }

  async GpsDashboardReport(filters = {}) {
    try {
      const queryString = buildQueryString(filters);

      const url = `${this.baseURL}/api/v2/reports/gps-dashboard${
        queryString ? `?${queryString}` : ""
      }`;

      const res = await this.axios.get(url);

      const reportData = res?.data?.data || {};

      return {
        success: res?.data?.success ?? false,
        message: res?.data?.message || "",

        filters: {
          startDate: null,
          endDate: null,

          companyId: null,
          sectorId: null,
          vehicleId: null,
          gpsDeviceId: null,
          status: null,

          speedLimit: 60,
          movingSpeed: 5,
          offlineMinutes: 30,

          ...(reportData?.filters || {}),
        },

        cards: Array.isArray(reportData?.cards) ? reportData.cards : [],

        summary: {
          totalVehicles: 0,

          gpsInstalledVehicles: 0,
          noGpsVehicles: 0,
          gpsCoveragePercent: 0,

          onlineVehicles: 0,
          offlineVehicles: 0,

          movingVehicles: 0,
          idleVehicles: 0,
          stoppedVehicles: 0,

          overSpeedVehicles: 0,

          totalGpsKm: 0,
          averageSpeed: 0,
          maxSpeed: 0,

          totalAlerts: 0,
          overSpeedAlerts: 0,
          geofenceAlerts: 0,
          powerCutAlerts: 0,
          sosAlerts: 0,

          ...(reportData?.summary || {}),
        },

        gps: {
          cards: [],
          statusWise: [],
          deviceStatusWise: [],

          ...(reportData?.gps || {}),

          cards: Array.isArray(reportData?.gps?.cards)
            ? reportData.gps.cards
            : [],

          statusWise: Array.isArray(reportData?.gps?.statusWise)
            ? reportData.gps.statusWise
            : [],

          deviceStatusWise: Array.isArray(reportData?.gps?.deviceStatusWise)
            ? reportData.gps.deviceStatusWise
            : [],
        },

        alerts: {
          cards: [],
          summary: {
            totalAlerts: 0,
            overSpeedAlerts: 0,
            geofenceAlerts: 0,
            powerCutAlerts: 0,
            sosAlerts: 0,
          },
          typeWise: [],
          vehicleWise: [],
          recentAlerts: [],

          ...(reportData?.alerts || {}),

          cards: Array.isArray(reportData?.alerts?.cards)
            ? reportData.alerts.cards
            : [],

          summary: {
            totalAlerts: 0,
            overSpeedAlerts: 0,
            geofenceAlerts: 0,
            powerCutAlerts: 0,
            sosAlerts: 0,
            ...(reportData?.alerts?.summary || {}),
          },

          typeWise: Array.isArray(reportData?.alerts?.typeWise)
            ? reportData.alerts.typeWise
            : [],

          vehicleWise: Array.isArray(reportData?.alerts?.vehicleWise)
            ? reportData.alerts.vehicleWise
            : [],

          recentAlerts: Array.isArray(reportData?.alerts?.recentAlerts)
            ? reportData.alerts.recentAlerts
            : [],
        },

        charts: {
          vehicleGpsStatusWise: [],
          topSpeedVehicles: [],
          topDistanceVehicles: [],
          lowSignalVehicles: [],
          alertTypeWise: [],

          ...(reportData?.charts || {}),

          vehicleGpsStatusWise: Array.isArray(
            reportData?.charts?.vehicleGpsStatusWise,
          )
            ? reportData.charts.vehicleGpsStatusWise
            : [],

          topSpeedVehicles: Array.isArray(reportData?.charts?.topSpeedVehicles)
            ? reportData.charts.topSpeedVehicles
            : [],

          topDistanceVehicles: Array.isArray(
            reportData?.charts?.topDistanceVehicles,
          )
            ? reportData.charts.topDistanceVehicles
            : [],

          lowSignalVehicles: Array.isArray(
            reportData?.charts?.lowSignalVehicles,
          )
            ? reportData.charts.lowSignalVehicles
            : [],

          alertTypeWise: Array.isArray(reportData?.charts?.alertTypeWise)
            ? reportData.charts.alertTypeWise
            : [],
        },

        data: {
          vehicles: Array.isArray(reportData?.data?.vehicles)
            ? reportData.data.vehicles
            : [],

          recentAlerts: Array.isArray(reportData?.data?.recentAlerts)
            ? reportData.data.recentAlerts
            : [],
        },

        raw: reportData,
      };
    } catch (err) {
      const message =
        err?.response?.data?.message ||
        err?.response?.data?.error ||
        "Failed to fetch GPS Dashboard Report";

      toast.error(message);
      throw err;
    }
  }

  // fuel issue report
  // async FuelIssueReport000(filters = {}) {
  //   try {
  //     const queryString = buildQueryString(filters);

  //     const url = `${this.baseURL}/api/v2/fuel-issue-report${
  //       queryString ? `?${queryString}` : ""
  //     }`;

  //     const res = await this.axios.get(url);

  //     const reportData = res?.data?.data || {};

  //     return {
  //       success: res?.data?.success ?? false,
  //       message: res?.data?.message || "",

  //       filters: {
  //         startDate: null,
  //         endDate: null,

  //         product_id: null,
  //         station_id: null,
  //         trip_id: null,
  //         vehicle_id: null,
  //         driver_id: null,

  //         search: null,
  //         status: "valid",
  //         group_by: "vehicle",
  //         limit: 5000,

  //         ...(reportData?.filters || {}),
  //       },

  //       summary: {
  //         totalGroups: 0,
  //         totalRows: 0,
  //         totalQuantity: 0,
  //         totalCost: 0,
  //         avgUnitPrice: 0,

  //         ...(reportData?.summary || {}),
  //       },

  //       groups: Array.isArray(reportData?.groups) ? reportData.groups : [],

  //       data: Array.isArray(reportData?.groups) ? reportData.groups : [],

  //       raw: reportData,
  //     };
  //   } catch (err) {
  //     const message =
  //       err?.response?.data?.message ||
  //       err?.response?.data?.error ||
  //       "Failed to fetch Fuel Issue Report";

  //     toast.error(message);
  //     throw err;
  //   }
  // }

  async FuelIssueReport(filters = {}) {
    try {
      const queryString = buildQueryString(filters);

      const url = `${this.baseURL}/api/v2/fuel-issue-report${
        queryString ? `?${queryString}` : ""
      }`;

      const res = await this.axios.get(url);

      const reportData = res?.data?.data || {};

      const groups = Array.isArray(reportData?.groups)
        ? reportData.groups.map((group) => ({
            ...group,
            summary: {
              totalRows: 0,
              totalQuantity: 0,
              totalCost: 0,
              avgUnitPrice: 0,

              // new fields
              status: {
                draft: 0,
                inTransit: 0,
                delivered: 0,
                settled: 0,
                statusText: "InTra: 0 | Dle: 0",
              },
              statusText: "InTra: 0 | Dle: 0",
              totalOdometer: 0,
              kmpl: 0,
              standardKmpl: 0,
              standardKmplText: "-",
              kmplInfo: [],

              ...(group?.summary || {}),
            },
            details: Array.isArray(group?.details) ? group.details : [],
          }))
        : [];

      return {
        success: res?.data?.success ?? false,
        message: res?.data?.message || "",

        filters: {
          startDate: null,
          endDate: null,

          product_id: null,
          station_id: null,
          trip_id: null,
          vehicle_id: null,
          driver_id: null,

          search: null,
          status: "valid",
          group_by: "vehicle",
          limit: 5000,

          ...(reportData?.filters || {}),
        },

        summary: {
          totalGroups: 0,
          totalRows: 0,
          totalQuantity: 0,
          totalCost: 0,
          avgUnitPrice: 0,

          // new fields
          totalFuelQty: 0,
          totalFuelCost: 0,
          totalOdometer: 0,
          kmpl: 0,

          ...(reportData?.summary || {}),

          // fallback support
          totalFuelQty:
            reportData?.summary?.totalFuelQty ??
            reportData?.summary?.totalQuantity ??
            0,

          totalFuelCost:
            reportData?.summary?.totalFuelCost ??
            reportData?.summary?.totalCost ??
            0,
        },

        groups: groups,

        data: groups,

        raw: reportData,
      };
    } catch (err) {
      const message =
        err?.response?.data?.message ||
        err?.response?.data?.error ||
        "Failed to fetch Fuel Issue Report";

      toast.error(message);
      throw err;
    }
  }
}

export default new TransportReportService();
