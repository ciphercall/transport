import React, { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import TripSupplierBilltFilter from "./TripSupplierBilltFilter.jsx";
import TripSupplierBillService from "@/services/TripSupplierBillService";
import { actions } from "./action";
import StatusUpdateFrom from "@/components/common/StatusUpdateFrom.jsx";
import TripServices from "@/services/TripServices";
import DealerService from "@/services/DealerService";
// Redux...Auto Sidebar Collapsed
import { handleSidebarCollapsed } from "@/store/layout";
import { useDispatch } from "react-redux";
import { handleSweetAction } from "@/utils/handleSweetAction.js";
import ReloadButton from "@/components/ui/ReloadButton.jsx";
import PrintTable from "@/pages/tp-vehicle/prints/PrintTable.jsx";
import { TripSupplierBillPrintCols } from "@/pages/tp-supplier-bill/TripSupplierBillPrintCols.jsx";
import SpinnerSquare from "@/components/common/SpinnerSquare.jsx";
import { DataNotFound } from "@/components/DataNotFound.jsx";
import permissions from "@/constant/permissions";
import TripSupplierBillTable from "@/pages/tp-supplier-bill/TripSupplierBillTable.jsx";
import TailwindPagination from "@/components/common/TailwindPagination.jsx";
import StatusCountCards from "@/components/StatusCountCards.jsx";
import { useTranslation } from "react-i18next";

const tripSupplierBillService = new TripSupplierBillService();

export default function Index() {
  const { t } = useTranslation();
  const statusOptions = [
    {
      label: t("tripSupplierBills.approved"),
      value: "approved",
      status: "approved",
    },
    {
      label: t("tripSupplierBills.declined"),
      value: "declined",
      status: "declined",
    },
    {
      label: t("tripSupplierBills.pending"),
      value: "pending",
      status: "pending",
    },
  ];
  // Auto Sidebar Collapsed
  const [isDarkMode, setIsDarkMode] = useState(false);
  const [print, setPrint] = useState(false);
  const dispatch = useDispatch();
  const [reloading, setReloading] = useState(false);
  const [pagination, setPagination] = useState({
    first: 0,
    rows: 25,
    page: 0,
    totalRecords: 0,
  });

  const [tSuppBills, setTSuppBills] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchFromData, setSearchFromData] = useState({
    trip_id: "",
    head_id: "",
    supplierId: "",
    driverId: "",
    status: "",
    start_date: "",
    end_date: "",
  });
  const [selected, setSelected] = useState({
    action: "",
    data: "",
  });

  const navigate = useNavigate();
  const [statusData, setStatusData] = useState([]);
  const [res, setRes] = useState({});

  // 🔹 filter DropdownData
  const [tripList, setTripList] = useState([]);
  const [supplierList, setSupplierList] = useState([]);

  const tripService = new TripServices();
  const dealerService = new DealerService();

  useEffect(() => {
    const loadDropdowns = async () => {
      try {
        const [trips, suppliers] = await Promise.all([
          tripService.getAll2(),
          dealerService.getSupplierTransporterDealList(),
        ]);

        const tripList = Array.isArray(trips?.data) ? trips.data : [];
        const formattedTrips = tripList.map((t) => ({
          label: t.tripTitle,
          value: t.id,
        }));

        const mergedSuppliers = Array.isArray(suppliers)
          ? suppliers
          : suppliers?.mergedData || suppliers?.data || [];

        const formattedSuppliers = mergedSuppliers.map((s) => ({
          label: `${s.tradeName} (${s.dealerCode})`,
          value: s.id,
        }));

        setTripList(formattedTrips);
        setSupplierList(formattedSuppliers);
      } catch (err) {
        console.error("Failed to load dropdowns:", err);
      }
    };

    loadDropdowns();
  }, []);

  // 🔹 Fetch paginated & filtered documents
  const fetchSuppBills = async (
    page = 1,
    limit = 50,
    filters = searchFromData,
  ) => {
    try {
      setReloading(true);
      const res = await tripSupplierBillService.getAll(
        filters.trip_id,
        filters.head_id,
        filters.supplierId,
        filters.driverId,
        filters.status,
        filters.start_date,
        filters.end_date,
        page,
        limit,
      );

      setRes(res);

      const { data, total, current_page, per_page, totalStatus } = res;

      setTSuppBills(data);
      setStatusData(totalStatus);

      setPagination({
        first: (current_page[0] - 1) * limit,
        rows: per_page?.[0] || limit,
        page: current_page[0] - 1,
        totalRecords: total[0],
      });
      setReloading(false);
    } catch (err) {
      console.error(err);
    }
  };

  console.log("res", res);

  useEffect(() => {
    fetchSuppBills();
  }, []);

  // 🔍 Handle Search Button Click
  const handleSearch = () => {
    fetchSuppBills(1, pagination.rows, searchFromData);
  };

  // 🧾 Handle Clear Search (optional)
  const handleReset = () => {
    const cleared = {
      trip_id: "",
      head_id: "",
      supplierId: "",
      driverId: "",
      status: "",
      start_date: "",
      end_date: "",
    };
    setSearchFromData(cleared);
    fetchSuppBills(1, pagination.rows, cleared);
  };

  // ----------------------------- Reload for data ------------------------
  const handleReload = async () => {
    setReloading(true);
    await fetchSuppBills();
    setReloading(false);
  };

  const handleAction = async (value, id) => {
    setSelected({
      action: value,
      data: id,
    });

    console.log(value, id);

    if (value === "send") navigate("/create-t-supp-b");
    if (value === "view") navigate(`/t-supp-b-details/${id?.id}`);
    if (value === "edit") navigate(`/update-t-supp-b/${id?.id}`);

    if (value === "delete") {
      await handleSweetAction({
        value: "delete",
        service: tripSupplierBillService,
        id: id?.id, // ID of the vehicle to delete
        onSuccess: ({ id }) => {
          setTSuppBills((prev) => prev.filter((v) => v.id !== id));
        },
      });
    }
  };

  // --------------------------------------Auto Sidebar Collapsed--------------------------------------------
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

  const handlePrint = () => setPrint(!print);

  // ---------------------------------------- dynamic status update ------------------------------------------------
  const updateVehicleStatusLocally = (id, newStatus) => {
    setTSuppBills((prev) =>
      prev.map((v) => (v.id === id ? { ...v, status: newStatus } : v)),
    );
  };

  return (
    <div className="p-4">
      <TripSupplierBilltFilter
        filters={searchFromData}
        setFilters={setSearchFromData}
        onSearch={handleSearch}
        onReset={handleReset}
        handlePrint={handlePrint}
        print={print}
        addPermission={permissions.tripSupplierBill.create}
        printPermission={permissions.tripSupplierBill.print}
      />

      {/* Reload for data */}
      <div className="flex justify-between">
        <h2 className="mb-4 text-2xl font-semibold">
          {t("tripSupplierBills.title")}
        </h2>
        {reloading && <SpinnerSquare />}

        <div className="flex items-center gap-2">
          <div>
            <p>
              {t("tripSupplierBills.total_amount")}: ৳{res.totalAmount}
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
          total="supplier"
          data={tSuppBills}
          documentTitle="Trip Supplier Bill"
          displayTitle={t("tripSupplierBills.document_title")}
          defultTable={false}
        />
      ) : (
        <>
          {tSuppBills.length > 0 ? (
            <TripSupplierBillTable
              actions={actions}
              data={tSuppBills}
              handleAction={handleAction}
              handleReload={handleReload}
              statusOptions={statusOptions}
              tripSupplierBillService={tripSupplierBillService}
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
          fetchSuppBills(page, rows, searchFromData)
        }
      />

      <StatusUpdateFrom
        title={t("tripSupplierBills.update_status")}
        service={tripSupplierBillService}
        statusOptions={statusOptions}
        selected={selected}
        setSelected={setSelected}
        onStatusUpdated={updateVehicleStatusLocally}
        handleReload={handleReload}
      />
    </div>
  );
}
