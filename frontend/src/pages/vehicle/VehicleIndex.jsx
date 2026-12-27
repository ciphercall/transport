import React, { useEffect, useMemo, useState } from "react";
import { PlusIcon } from "@heroicons/react/24/solid";
//table
import VehiclesTable from "@/components/vehicleComponents/VehiclesTable.jsx";
//form
import VehicleFormModal from "@/components/vehicleComponents/VehicleFormModal.jsx";
//error
import ErrorMessage from "@/components/common/ErrorMessage.jsx";
//loader
import Loader from "@/components/common/Loader.jsx";
//service
import VehicleService from "@/services/VehicleService";
//delete
import ConfirmDialog from "@/components/common/ConfirmDialog.jsx";
//pagination
import Pagination from "@/components/common/Pagination.jsx";
//filters
import VehicleFilters from "@/components/vehicleComponents/VehicleFilters.jsx";

// Redux...Auto Sidebar Collapsed
import { handleSidebarCollapsed } from "@/store/layout";
import { useDispatch } from "react-redux";

const vehicleService = new VehicleService();

const initialFilters = {
  vehicleNo: "",
  vehicleType: "",
  status: "",
  start: "",
  end: "",
};

export default function VehicleIndex() {
  // Auto Sidebar Collapsed
  const [isDarkMode, setIsDarkMode] = useState(false);
  const dispatch = useDispatch();

  const [vehicles, setVehicles] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  // filter applied query
  const [filters, setFilters] = useState(initialFilters);
  const [query, setQuery] = useState(initialFilters);

  // paging
  const [page, setPage] = useState(1);
  const [perPage, setPerPage] = useState(100);
  const [meta, setMeta] = useState({
    current_page: 1,
    last_page: 1,
    total: 0,
    per_page: 100,
  });

  // modals
  const [showModal, setShowModal] = useState(false);
  const [editVehicle, setEditVehicle] = useState(null);

  // delete
  const [pendingDeleteId, setPendingDeleteId] = useState(null);
  const [deleting, setDeleting] = useState(false);

  const params = useMemo(
    () => ({ ...query, page, perPage }),
    [query, page, perPage],
  );

  const fetchVehicles = async () => {
    try {
      setLoading(true);
      const raw = await vehicleService.getAll(params);
      // backend return data
      const items = raw?.data?.data ?? raw?.data ?? raw?.items ?? [];
      const m = raw?.meta ?? meta;
      setVehicles(items);
      setMeta({
        current_page: m.current_page ?? page,
        last_page: m.last_page ?? 1,
        total: m.total ?? items.length,
        per_page: m.per_page ?? perPage,
      });
    } catch (err) {
      console.error(err);
      setError("Failed to load vehicles.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchVehicles();
  }, [params]);

  // filter handlers
  const onFilterChange = (name, value) =>
    setFilters((p) => ({ ...p, [name]: value }));
  const onSearch = () => {
    setQuery(filters);
    setPage(1);
  };
  const onReset = () => {
    setFilters(initialFilters);
    setQuery(initialFilters);
    setPage(1);
  };

  // pagination handlers
  const onPageChange = (p) => setPage(p);
  const onPerPageChange = (pp) => {
    setPerPage(pp);
    setPage(1);
  };

  // modal
  const openForm = (vehicle = null) => {
    setEditVehicle(vehicle);
    setShowModal(true);
  };
  const closeForm = () => {
    setEditVehicle(null);
    setShowModal(false);
  };

  // delete
  const askDelete = (id) => setPendingDeleteId(id);
  const confirmDelete = async () => {
    if (!pendingDeleteId) return;
    try {
      setDeleting(true);
      await vehicleService.delete(pendingDeleteId);
      fetchVehicles();
    } catch (err) {
      console.error(err);
      alert("Failed to delete vehicle.");
    } finally {
      setDeleting(false);
      setPendingDeleteId(null);
    }
  };

  // --------------------------------------Auto Sidebar Collapsed--------------------------------------------
  useEffect(() => {
    dispatch(handleSidebarCollapsed(true));
    // Detect dark mode based on a CSS class or theme setting
    setIsDarkMode(
      window.matchMedia &&
        window.matchMedia("(prefers-color-scheme: dark)").matches,
    );
    return () => {
      dispatch(handleSidebarCollapsed(false));
    };
  }, []);

  //loading
  if (loading) return <Loader />;
  if (error) return <ErrorMessage message={error} />;

  return (
    <div className="space-y-4">
      {/* title  */}
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold">Vehicles</h1>
      </div>

      {/*  filter bar */}
      <VehicleFilters
        values={filters}
        onChange={onFilterChange}
        onSearch={onSearch}
        onReset={onReset}
      />

      {/* add btn */}
      <div className="my-2 flex justify-end">
        <button
          className="inline-flex items-center gap-2 rounded-lg bg-info-600 px-4 py-2 text-white shadow-sm transition hover:bg-info-700"
          onClick={() => openForm()}
        >
          <PlusIcon className="h-5 w-5" />
          Add
        </button>
      </div>

      {/* table */}
      <VehiclesTable
        vehicles={vehicles}
        onEdit={openForm}
        onDelete={askDelete}
      />

      {/* pagination */}
      <Pagination
        meta={meta}
        onPageChange={onPageChange}
        onPerPageChange={onPerPageChange}
      />

      {/* form modal */}
      {showModal && (
        <VehicleFormModal
          vehicle={editVehicle}
          onClose={closeForm}
          onSuccess={fetchVehicles}
        />
      )}

      {/* delete confirm */}
      <ConfirmDialog
        open={!!pendingDeleteId}
        title="Delete this vehicle?"
        description="This will be permanently deleted."
        confirmText={deleting ? "Deleting…" : "Delete"}
        cancelText="Cancel"
        tone="danger"
        onConfirm={confirmDelete}
        onClose={() => setPendingDeleteId(null)}
      />
    </div>
  );
}
