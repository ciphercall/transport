import React, { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import TripCustomerBilltFilter from "./TripCustomerBilltFilter.jsx";
import TripCustomerBillTable from "./TripCustomerBillTable.jsx";
import TripCustomerBillService from "@/services/TripCustomerBillService";
import { actions } from "./action";
import StatusUpdateFrom from "@/components/common/StatusUpdateFrom.jsx";
import { handleSidebarCollapsed } from "@/store/layout";
import { useDispatch } from "react-redux";
import TripServices from "@/services/TripServices";
import DealerService from "@/services/DealerService";
import { handleSweetAction } from "@/utils/handleSweetAction.js";
import PrintTable from "@/pages/tp-vehicle/prints/PrintTable.jsx";
import ReloadButton from "@/components/ui/ReloadButton.jsx";
import SpinnerSquare from "@/components/common/SpinnerSquare.jsx";
import { DataNotFound } from "@/components/DataNotFound.jsx";
import permissions from "@/constant/permissions";
import TailwindPagination from "@/components/common/TailwindPagination.jsx";
import StatusCountCards from "@/components/StatusCountCards.jsx";
import { useTranslation } from "react-i18next";

const tripCustomerBillService = new TripCustomerBillService();

export default function Index() {
  const { t } = useTranslation();
  const statusOptions = [
    {
      label: t("tripCustomerBills.approved"),
      value: "approved",
      status: "approved",
    },
    {
      label: t("tripCustomerBills.declined"),
      value: "declined",
      status: "declined",
    },
    {
      label: t("tripCustomerBills.pending"),
      value: "pending",
      status: "pending",
    },
  ];
  const [isDarkMode, setIsDarkMode] = useState(false);
  const [print, setPrint] = useState(false);
  const dispatch = useDispatch();
  const [tCusBills, setTCusBills] = useState([]);
  const [loading, setLoading] = useState(true);
  const [res, setRes] = useState(null);

  // ============================================================
  // Search From Data
  // ============================================================
  const [searchFromData, setSearchFromData] = useState({
    trip_id: "",
    head_id: "",
    customer_id: "",
    driverId: "",
    status: "",
    start_date: "",
    end_date: "",
  });
  const [selected, setSelected] = useState({
    value: "",
    id: "",
  });

  const navigate = useNavigate();

  const [reloading, setReloading] = useState(false);
  const [pagination, setPagination] = useState({
    first: 0,
    rows: 25,
    page: 0,
    totalRecords: 0,
  });
  const [tripList, setTripList] = useState([]);
  const [customerList, setCustomerList] = useState([]);
  const [statusData, setStatusData] = useState([]);

  const tripService = new TripServices();
  const dealerService = new DealerService();

  // ============================================================
  // Dropdowns Data
  // ============================================================
  useEffect(() => {
    const loadDropdowns = async () => {
      try {
        const [trips, customers] = await Promise.all([
          tripService.getAll2(),
          dealerService.getDealList(),
        ]);

        const formattedTrips = (trips || []).map((t) => ({
          label: t.tripTitle,
          value: t.id,
        }));

        const mergedCustomers = Array.isArray(customers)
          ? customers
          : customers?.mergedData || customers?.data || [];

        const formattedCustomers = mergedCustomers.map((s) => ({
          label: `${s.tradeName} (${s.dealerCode})`,
          value: s.id,
        }));

        setTripList(formattedTrips);
        setCustomerList(formattedCustomers);
      } catch (err) {
        console.error("Failed to load dropdowns:", err);
      }
    };

    loadDropdowns();
  }, []);

  // ============================================================
  // Fetch Customer Bills
  // ============================================================
  const fetchCusBills = async (
    page = 1,
    limit = 50,
    filters = searchFromData,
  ) => {
    try {
      setLoading(true);
      setReloading(true);
      const res = await tripCustomerBillService.getAll(
        filters.trip_id,
        filters.head_id,
        filters.customer_id,
        filters.driverId,
        filters.status,
        filters.start_date,
        filters.end_date,
        page,
        limit,
      );

      setRes(res);

      const { data, total, current_page, per_page, totalStatus } = res;

      setTCusBills(data);
      setStatusData(totalStatus);
      setPagination({
        first: (current_page[0] - 1) * limit,
        rows: per_page?.[0] || limit,
        page: current_page[0] - 1,
        totalRecords: total[0],
      });
      setReloading(false);
    } catch (error) {
      console.error("Failed to fetch trip customer bills:", error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchCusBills();
  }, []);

  // ============================================================
  // Handle Search Button Click
  // ============================================================
  const handleSearch = () => {
    fetchCusBills(1, pagination.rows, searchFromData);
  };

  // ============================================================
  // Handle Reset Button Click
  // ============================================================
  const handleReset = () => {
    const cleared = {
      trip_id: "",
      head_id: "",
      customer_id: "",
      driverId: "",
      status: "",
      start_date: "",
      end_date: "",
    };
    setSearchFromData(cleared);
    fetchCusBills(1, pagination.rows, cleared);
  };

  // ============================================================
  // Handle Action Button Click
  // ============================================================
  const handleAction = async (value, id) => {
    setSelected({
      action: value,
      data: id,
    });

    if (value === "send") navigate("/create-t-cus-b");
    if (value === "view") navigate(`/t-cus-b-details/${id?.id}`);
    if (value === "edit") navigate(`/update-t-cus-b/${id?.id}`);

    if (value === "delete") {
      await handleSweetAction({
        value: "delete",
        service: tripCustomerBillService,
        id: id?.id,
        onSuccess: ({ id }) => {
          setTCusBills((prev) => prev.filter((v) => v.id !== id));
        },
      });
    }
  };

  // ============================================================
  // Auto Sidebar Collapsed
  // ============================================================
  useEffect(() => {
    dispatch(handleSidebarCollapsed(true));
    setIsDarkMode(
      window.matchMedia &&
        window.matchMedia("(prefers-color-scheme: dark)").matches,
    );
    return () => {
      dispatch(handleSidebarCollapsed(false));
    };
  }, [dispatch]);

  // ============================================================
  // Update Vehicle Status Locally
  // ============================================================
  const updateVehicleStatusLocally = (id, newStatus) => {
    setTCusBills((prev) =>
      prev.map((v) => (v.id === id ? { ...v, status: newStatus } : v)),
    );
  };

  // ============================================================
  // Handle Print
  // ============================================================
  const handlePrint = () => setPrint(!print);

  // ============================================================
  // Handle Reload
  // ============================================================
  const handleReload = async () => {
    setReloading(true);
    await fetchCusBills();
    setReloading(false);
  };

  return (
    <div className="p-4">
      <TripCustomerBilltFilter
        filters={searchFromData}
        setFilters={setSearchFromData}
        onSearch={handleSearch}
        onReset={handleReset}
        tripList={tripList}
        customerList={customerList}
        print={print}
        handlePrint={handlePrint}
        addPermission={permissions.tripCustomerBill.create}
        printPermission={permissions.tripCustomerBill.print}
      />

      {/* Reload for data */}
      <div className="flex justify-between">
        <h2 className="mb-4 text-2xl font-semibold">
          {t("tripCustomerBills.title")}
        </h2>
        {reloading && <SpinnerSquare />}

        <div className="flex items-center gap-2">
          <div>
            <p>
              {t("tripCustomerBills.total_amount")}: ৳{res?.totalAmount}
            </p>
          </div>
          <div className="pr-2">
            <StatusCountCards options={statusOptions} data={statusData} />{" "}
          </div>
          <ReloadButton reloading={reloading} onClick={handleReload} />
        </div>
      </div>

      {/* ---------- Table ---------- */}
      {print ? (
        <PrintTable
          total="customer"
          data={tCusBills}
          defultTable={false}
          documentTitle="Trip Customer Bill"
          displayTitle={t("tripCustomerBills.document_title")}
        />
      ) : (
        <>
          {tCusBills.length > 0 ? (
            <TripCustomerBillTable
              actions={actions}
              data={tCusBills}
              handleAction={handleAction}
              tripCustomerBillService={tripCustomerBillService}
              statusOptions={statusOptions}
              handleReload={handleReload}
            />
          ) : (
            <DataNotFound />
          )}
        </>
      )}

      {/* ✅ Pagination */}
      <TailwindPagination
        pagination={pagination}
        loadDeliveries={(page, rows) =>
          fetchCusBills(page, rows, searchFromData)
        }
      />

      <StatusUpdateFrom
        title={t("tripCustomerBills.update_status")}
        selected={selected}
        setSelected={setSelected}
        service={tripCustomerBillService}
        statusOptions={statusOptions}
        onStatusUpdated={updateVehicleStatusLocally}
        handleReload={handleReload}
      />
    </div>
  );
}
