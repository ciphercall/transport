import { useState, useEffect } from "react";
import Modal from "@/components/ui/Modal";
import TVehicleKmplService from "@/services/TVehicleKmplService";
import { handleSweetAction } from "@/utils/handleSweetAction.js";
import TailwindPagination from "@/components/common/TailwindPagination.jsx";
import MaintenanceForm from "@/pages/maintenance/from/MaintenanceFrom.jsx";
import StatusUpdateForm from "@/pages/tp-vehicle/from/StatusUpdateFrom.jsx";
import { useNavigate } from "react-router-dom";
import KmplTable from "@/pages/tKMPL/KmplTable.jsx";
import SearchFrom from "@/pages/tKMPL/from/SearchFrom.jsx";
import PrintTable from "@/pages/tp-vehicle/prints/PrintTable.jsx";
import { kmplPrintCols } from "@/pages/tKMPL/KmplPrintCols.jsx";
import ReloadButton from "@/components/ui/ReloadButton.jsx";
import SpinnerSquare from "@/components/common/SpinnerSquare.jsx";
import permissions from "@/constant/permissions";

import { useDispatch } from "react-redux";
import { handleSidebarCollapsed } from "@/store/layout";
import { DataNotFound } from "@/components/DataNotFound.jsx";
import StatusCountCards from "@/components/StatusCountCards.jsx";
import { useTranslation } from "react-i18next";
const tVehicleKmplService = new TVehicleKmplService();

export default function KMPL() {
  const { t } = useTranslation();
  const statusOptions = [
    { label: t("kmplPage.draft"), value: "draft", status: "draft" },
    { label: t("kmplPage.active"), value: "active", status: "active" },
    { label: t("kmplPage.inactive"), value: "inactive", status: "inactive" },
  ];
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const [kmpl, setKmpl] = useState([]);
  const [reloading, setReloading] = useState(false);
  const [print, setPrint] = useState(false);

  const [pagination, setPagination] = useState({
    first: 0,
    rows: 25,
    page: 0,
    totalRecords: 0,
  });

  const [searchFormData, setSearchFormData] = useState({
    vehicle_id: "",
    employee_id: "",
    status: "",
    start: "",
    end: "",
  });

  const [show, setShow] = useState(false);
  const [modalTitle, setModalTitle] = useState("");
  const [modalContent, setModalContent] = useState(null);
  const [selected, setSelected] = useState({ data: null, action: null });
  const [statusData, setStatusData] = useState([]);

  // =========================================================================
  // Fetch paginated & filtered KMPL records
  // =========================================================================
  const fetchKmpl = async (page = 1, limit = 25, filters = searchFormData) => {
    setReloading(true);
    try {
      const res = await tVehicleKmplService.getAll(
        filters.vehicle_id,
        filters.employee_id,
        filters.status,
        filters.start,
        filters.end,
        page,
        limit,
      );

      const { data, total, current_page, totalStatus } = res;

      setKmpl(data);
      setStatusData(totalStatus);

      setPagination({
        first: (current_page[0] - 1) * limit,
        rows: limit,
        page: current_page[0] - 1,
        totalRecords: total[0],
      });
      setReloading(false);
    } catch (err) {
      console.error(err);
    }
  };

  useEffect(() => {
    fetchKmpl();
  }, []);

  // =========================================================================
  // Handle Search
  // =========================================================================
  const handleSearch = () => {
    fetchKmpl(1, pagination.rows, searchFormData);
  };

  // =========================================================================
  // Handle Clear
  // =========================================================================
  const handleClear = () => {
    setSearchFormData({
      vehicle_id: "",
      employee_id: "",
      status: "",
      start: "",
      end: "",
    });

    fetchKmpl();
  };

  // =========================================================================
  // Handle Modal Action
  // =========================================================================
  const handleModalAction = async (action, id) => {
    switch (action) {
      case "status":
        setModalTitle(t("kmplPage.updateStatus"));
        setSelected({ data: id, action });
        break;

      case "delete":
        await handleSweetAction({
          value: "delete",
          service: tVehicleKmplService,
          id: id?.id,
        });
        fetchKmpl(pagination.page + 1, pagination.rows);
        break;

      case "edit":
        setModalTitle(t("kmplPage.editKmpl"));
        navigate(`/update-kmpl/${id?.id}`);
        setShow(true);
        break;

      case "view":
        navigate(`/kmpl-info/${id?.id}`);
        break;

      default:
        console.warn("Unknown action:", action);
    }
  };

  // =========================================================================
  // Auto Sidebar Collapsed
  // =========================================================================
  useEffect(() => {
    dispatch(handleSidebarCollapsed(true));
    return () => dispatch(handleSidebarCollapsed(false));
  }, [dispatch]);

  const handlePrint = () => setPrint(!print);

  // =========================================================================
  // Update KMPL Status Locally
  // =========================================================================
  const updateKmplStatusLocally = (id, newStatus) => {
    setKmpl((prev) =>
      prev.map((v) => (v.id === id ? { ...v, status: newStatus } : v)),
    );
  };

  // =========================================================================
  // Handle Reload
  // =========================================================================
  const handleReload = async () => {
    setReloading(true);
    await fetchKmpl();
    setReloading(false);
  };

  return (
    <div>
      <SearchFrom
        print={print}
        handlePrint={handlePrint}
        fromData={searchFormData}
        setFromData={setSearchFormData}
        handleSearch={handleSearch}
        handleClear={handleClear}
        statusOptions={statusOptions}
        addPermission={permissions.kmpl.create}
        printPermission={permissions.kmpl.print}
      />

      {/* Reload for data */}
      <div className="mb-4 flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
        <div className="flex items-center gap-2">
          <h2 className="text-xl font-semibold sm:text-2xl">
            {t("kmplPage.title")}
          </h2>
          {reloading && <SpinnerSquare />}
        </div>

        <div className="flex w-full items-start gap-2 sm:w-auto sm:items-center">
          <div className="min-w-0 flex-1 sm:flex-none sm:pr-2">
            <StatusCountCards options={statusOptions} data={statusData} />{" "}
          </div>
          <div className="shrink-0">
            <ReloadButton reloading={reloading} onClick={handleReload} />
          </div>
        </div>
      </div>

      {print ? (
        <PrintTable
          total="kmpl"
          data={kmpl}
          columns={kmplPrintCols}
          poweredBy={t("kmplPage.title")}
        />
      ) : (
        <>
          {kmpl?.length > 0 ? (
            <KmplTable
              data={kmpl}
              handleAction={handleModalAction}
              setShow={setShow}
              poweredBy="kmpl"
            />
          ) : (
            <DataNotFound />
          )}
        </>
      )}

      {/*<KmplTable*/}
      {/*  data={kmpl}*/}
      {/*  handleAction={handleModalAction}*/}
      {/*  setShow={setShow}*/}
      {/*  poweredBy="kmpl"*/}
      {/*/>*/}

      <TailwindPagination
        pagination={pagination}
        loadDeliveries={(page, rows) => fetchKmpl(page, rows, searchFormData)}
      />

      <Modal
        activeModal={show}
        onClose={() => setShow(false)}
        title={modalTitle}
        centered
        className="max-w-xl rounded-xl md:max-w-2xl xl:max-w-4xl"
        labelClass="hidden"
      >
        {modalContent}
      </Modal>

      <StatusUpdateForm
        selected={selected}
        setSelected={setSelected}
        service={tVehicleKmplService}
        statusOptions={statusOptions}
        onStatusUpdated={updateKmplStatusLocally}
      />
    </div>
  );
}
