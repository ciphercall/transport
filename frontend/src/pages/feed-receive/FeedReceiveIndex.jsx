// General imports
import React, { useState, useMemo, useEffect } from "react";
import Card from "@/components/ui/Card";
import Icon from "@/components/ui/Icon";
import Tooltip from "@/components/ui/Tooltip";
import Modal from "@/components/ui/Modal";
import Select from "@/components/ui/Select";
import Textarea from "@/components/ui/Textarea";
import Textinput from "@/components/ui/Textinput";
import Fileinput from "@/components/ui/Fileinput";
import Checkbox from "@/components/ui/Checkbox";
import Loading from "@/components/Loading";
import Button from "@/components/ui/Button";
import Alert from "@/components/ui/Alert";
import ReactSelect from "react-select";
import Flatpickr from "react-flatpickr";
import { toast } from "react-toastify";
import Select2 from "react-select";
import EffectModal from "@/components/ui/EffectModal";
import { Link } from "react-router-dom";
// New data table
import DataTable from "react-data-table-component";
import { useSelector } from "react-redux";
// For custom dark theme
import initTheme from "@/components/ui/data-table-component/CustomTheme";
//  for CSV
import ExportCSV from "@/components/ui/data-table-component/ExportCSV";
// for custom styles
import customStyles from "@/components/ui/data-table-component/CustomStyles";
import FeedReceiveData from "@/components/encaps/feed-receives/feed-receive/FeedReceiveData";

// Services
import ProductService from "@/services/ProductService";
import ChildCategoryService from "@/services/ChildCategoryService";

// specific components
import DeleteFeedReceiveDialog from "@/components/encaps/feed-receives/DeleteFeedReceiveDialog";
import UpdateFeedReceiveStatus from "@/components/encaps/feed-receives/UpdateFeedReceiveStatus";
import Renderer from "@/components/ui/authorization/Renderer";
import permissions from "@/constant/permissions";
import dayjs from "dayjs";
import QSURL from "@/services/QSURL";
import SectorService, { sectorLabel } from "@/services/SectorService";
import { FiRotateCw } from "react-icons/fi";
import SpinnerSquare from "@/components/common/SpinnerSquare.jsx";
import ReloadButton from "@/components/ui/ReloadButton.jsx";

// Redux
import { handleSidebarCollapsed } from "@/store/layout";
import { useDispatch } from "react-redux";
import FeedReceiveService from "@/services/FeedReceiveService";
import FeedTransferService from "@/services/FeedTransferService";
import LabourInfoService from "@/services/LabourInfoService";
import { useTranslation } from "react-i18next";

const FeedReceiveIndex = () => {
  const { t, i18n } = useTranslation("translation", {
    keyPrefix: "feedReceivePage",
  });
  const [currentPage, setCurrentPage] = useState(1);
  const [rowsPerPage, setRowsPerPage] = useState(30);
  const [totalRows, setTotalRows] = useState(0);
  // Columns for showing data
  const COLUMNS = [
    {
      name: t("id"),
      selector: (row) => row?.id,
      sortable: true,
      width: "4.5rem",
    },
    {
      name: t("status"),
      selector: (row) => row?.status,
      cell: (row) => {
        //  fp ledger details
        const [details, setDetails] = useState(null);

        // Get details
        async function getOne(id) {
          try {
            const data = await new FeedReceiveService().getOne(id);
            setDetails(data);
          } catch (err) {
            console.log(err);
          }
        }
        return (
          <Renderer
            permissions={[permissions.feedReceive.approved]}
            status={row?.status?.status}
          >
            <UpdateFeedReceiveStatus
              onOpen={() => getOne(row?.status?.id)}
              label={row?.status?.status}
              details={details}
              onSuccess={getAll}
            />
          </Renderer>
        );
      },
    },
    {
      name: t("receive_id"),
      selector: (row) => row?.recId,
      sortable: true,
      wrap: true,
      width: "6rem",
    },
    {
      name: t("receive_date"),
      selector: (row) => row?.date,
      sortable: true,
      format: (row) =>
        new Date(row?.date).toLocaleDateString(
          i18n.language === "bn" ? "bn-BD" : "en-GB",
          { year: "numeric", month: "long", day: "numeric" },
        ),
      wrap: true,
    },
    // {
    //   name: "Transfer",
    //   selector: (row) => row?.feedTransfers?.name,
    //   sortable: true,
    //   wrap: true,
    //   width: "9rem",
    // },
    {
      name: t("transfer"),
      selector: (row) => row?.oldTransferId,
      sortable: true,
      wrap: true,
      width: "9rem",
    },
    {
      name: t("transfer_from"),
      selector: (row) => row?.transferFrom,
      sortable: true,
      wrap: true,
      width: "9rem",
    },
    // {
    //   name: "Rec Head",
    //   selector: (row) => row?.recHead,
    //   sortable: true,
    //   width: "7rem",
    //   wrap: true,
    // },

    {
      name: t("receive_store"),
      selector: (row) => row?.recStore,
      sortable: true,
      wrap: true,
      width: "6rem",
    },
    // {
    //   name: "ChNo & UnLBy",
    //   cell: (row) => (
    //     <div>
    //       <span className="">ChalanNo: {row?.chalanNo}</span>
    //       <br />
    //       <span className="">UnloadBy: {row?.labInfo?.name}</span>
    //     </div>
    //   ),
    //   sortable: true,
    //   wrap: true,
    //   width: "9rem",
    // },
    {
      name: t("challan_no"),
      selector: (row) => row?.chalanNo,
      sortable: true,
      wrap: true,
      width: "6rem",
    },

    // {
    //   name: 'UnLoad By',
    //   selector: (row) =>row?.labInfo?.name,
    //   sortable: true,
    //   wrap: true,
    //   width: '7rem',
    // },
    {
      name: t("remarks"),
      selector: (row) => row?.remarks,
      sortable: true,
      wrap: true,
      width: "7rem",
    },
    {
      name: t("authorized_by"),
      cell: (row) => (
        <div>
          <span className="text-purple-700 dark:text-purple-400">
            {t("created_short")}: {row?.crBy}
          </span>
          <br />
          <span className="text-green-700 dark:text-green-400">
            {t("approved_short")}: {row?.appBy}
          </span>
        </div>
      ),
      sortable: true,
      wrap: true,
      width: "9rem",
    },

    // {
    //   name: 'Status',
    //   selector: (row) => row?.status,
    //   cell: (row) => {
    //     //  fp ledger details
    //     const [details, setDetails] = useState(null);

    //     // Get details
    //     async function getOne(id) {
    //       try {
    //         const data = await new FeedReceiveService().getOne(id);
    //         setDetails(data);
    //       } catch (err) {
    //         console.log(err);
    //       }
    //     }
    //     return (
    //       <Renderer
    //         permissions={[permissions.feedReceive.approved]}
    //         status={row?.status?.status}
    //       >
    //         <UpdateFeedReceiveStatus
    //           onOpen={() => getOne(row?.status?.id)}
    //           label={row?.status?.status}
    //           details={details}
    //           onSuccess={getAll}
    //         />
    //       </Renderer>
    //     );
    //   },
    // },
    {
      name: "Action",
      selector: (row) => row?.action, // Action is id
      cell: (row) => {
        const [details, setDetails] = useState(null);

        const { id } = row;

        async function getOne(id) {
          try {
            const data = await new FeedReceiveService().getOne(id);
            setDetails(data);
          } catch (err) {
            console.log(err);
          }
        }
        return (
          <div className="flex space-x-3 rtl:space-x-reverse">
            <Renderer permissions={[permissions.feedReceive.read]}>
              <Link to={`/transport-receive-details/${row?.action}`}>
                <Tooltip
                  content={t("view")}
                  className="max-w-5xl"
                  placement="top"
                  arrow
                  animation="shift-away"
                  theme="success"
                >
                  <button type="button" className={`action-btn bg-success-600`}>
                    <Icon icon="heroicons:eye" />
                  </button>
                </Tooltip>
              </Link>
            </Renderer>
            <Renderer permissions={[permissions.feedReceive.update]}>
              <Link to={`/update-transport-receive/${row?.action}`}>
                <Tooltip
                  content={t("update")}
                  placement="top"
                  arrow
                  animation="shift-away"
                  theme="warning"
                >
                  <button type="button" className={`action-btn bg-warning-600`}>
                    <Icon icon="heroicons:pencil-square" />
                  </button>
                </Tooltip>
              </Link>
            </Renderer>
            <Renderer permissions={[permissions.feedReceive.delete]}>
              <DeleteFeedReceiveDialog
                id={row?.action}
                onSuccess={getAll}
                name={""}
              />
            </Renderer>
          </div>
        );
      },
    },
  ]?.map((item) => ({ ...item, center: true }));

  const columns = COLUMNS;

  // feed-receive list
  const [feedreceives, setFeedReceives] = useState([]);

  const [getLoading, setGetLoading] = useState(false);
  const [reloading, setReloading] = useState(false);

  const [totalItems, setTotalItems] = useState(0);

  const { darkMode } = useSelector((state) => state.layout);
  const [isDarkMode, setIsDarkMode] = useState(false);
  const dispatch = useDispatch();

  //  Call init theme like this
  initTheme();

  // Supplementary form states
  const [feedtransfers, setFeedTransfers] = useState([]);

  //transferFrom & recStore states
  const [sectors, setSectors] = useState([]);
  const [toStores, setToStores] = useState([]);
  const [labInfos, setLabInfos] = useState([]);

  const [products, setProducts] = useState([]);
  const [productId, setProductId] = useState("");
  const [childCategories, setChildCategories] = useState([]);
  const [childCategoryId, setChildCategoryId] = useState("");

  async function getAll(
    filterRecId,
    filterReceiveStore,
    filterTransferFrom,
    filterChildCategory,
    filterProduct,
    filterSn,
    filterStatus,
    start,
    end,
    page = currentPage,
    limit = rowsPerPage,
  ) {
    setGetLoading(true);
    setReloading(true);
    try {
      start = start ? dayjs(start).format("YYYY-MM-DD") : "";
      end = dayjs(end).format("YYYY-MM-DD");
      const data = await new FeedReceiveService().getAll(
        filterRecId,
        filterReceiveStore,
        filterTransferFrom,
        filterChildCategory,
        filterProduct,
        filterSn,
        filterStatus,
        start,
        end,
        page,
        limit,
      );
      //setFeedReceives(data);
      setFeedReceives(data.mergedData);
      setTotalItems(data.total);
      setTotalRows(data.total); // Set total rows for pagination
    } catch (err) {
      console.log(err);
    }
    setGetLoading(false);
    setReloading(false);
  }

  // Handle page change
  const handlePageChange = (page) => {
    setCurrentPage(page);
    getAll(
      filterRecId,
      filterReceiveStore?.value,
      filterTransferFrom?.value,
      filterChildCategory?.value,
      filterProduct?.value,
      filterSn,
      filterStatus,
      start,
      end,
      page,
      rowsPerPage,
    );
  };

  // Handle rows per page change
  const handleRowsPerPageChange = (newRowsPerPage, page) => {
    setRowsPerPage(newRowsPerPage);
    setCurrentPage(1); // Reset to first page when changing rows per page
    getAll(
      filterRecId,
      filterReceiveStore?.value,
      filterTransferFrom?.value,
      filterChildCategory?.value,
      filterProduct?.value,
      filterSn,
      filterStatus,
      start,
      end,
      1, // Always go to first page when changing rows per page
      newRowsPerPage,
    );
  };

  // Helper data
  async function getSupplements() {
    try {
      const transData = await new FeedTransferService().getAll();
      console.log("check transData", transData);

      //const secData = await new SectorService().getSecList();
      const secData = await new SectorService().getSectorFilterList();
      const secFData = await new SectorService().getSecList();
      const labData = await new LabourInfoService().getLabInfoList();
      const proData = await new ProductService().getChildCateProApproveList();
      const chiData =
        await new ChildCategoryService().getTransportChildCateList();

      //const trans = transData?.map((etr) => ({
      const trans = transData?.mergedData?.map((etr) => ({
        label: `(${etr?.trId}) ${etr?.fromStore}`,
        value: etr?.id,
      }));

      const secs = secData?.map((sec) => ({
        // `Name (code)` — sectorCode is read-only (assigned by HRM sync).
        label: `${sectorLabel(sec)} (${
          !!Number(sec?.isSalesPoint) ? "SalesPoint" : "Not SalesPoint"
        })`,
        value: sec?.id,
      }));

      const secsF = secFData?.map((secf) => ({
        label: `${sectorLabel(secf)} (${
          !!Number(secf?.isSalesPoint) ? "SalesPoint" : "Not SalesPoint"
        })`,
        value: secf.id,
        isSalesPoint: secf.isSalesPoint,
        isFarm: secf.isFarm,
      }));
      const lbs = labData?.map((lab) => ({
        // label: lab?.labourName,
        label: ` ${lab?.labourName}-${lab?.name}`,
        value: lab?.id,
      }));

      const pros = proData?.map((pro) => ({
        label: pro?.productName,
        value: pro?.id,
        childCateId: pro?.childCategoryId,
        childCateName: pro?.childCategoryName,
      }));

      const chis = chiData?.map((chi) => ({
        //label: chi?.childCategoryName,
        label: `${chi?.childCategoryName}-(${chi?.subCategoryName})`,
        value: chi?.id,
      }));

      setFeedTransfers(trans);
      setToStores(secs);
      setSectors(secsF);
      setLabInfos(lbs);
      setProducts(pros);
      setChildCategories(chis);
    } catch (err) {
      console.log(err);
    }
  }

  // Runs once, to get data
  useEffect(() => {
    getAll();
    getSupplements();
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

  const data = useMemo(
    () =>
      feedreceives?.map((fdr) => ({
        ...fdr,
        // feedTransfers: {
        //   name: `(${fdr?.feedTransfers?.trId || ""}) ${
        //     fdr?.feedTransfers?.fromStore?.name || ""
        //   } ${fdr?.feedTransfers?.fromStore?.salesPointName || ""}`,
        // },

        transferFrom: `${fdr?.transferFrom?.name} `,
        recStore: `${fdr?.recStore?.name} `,
        labInfo: {
          name: `${fdr?.labInfo?.labourName}-${fdr?.labInfo?.name}`,
        },
        action: fdr?.id,
        status: {
          id: fdr?.id,
          status: fdr?.status,
        },
        details: fdr?.details || [],
      })),
    [feedreceives],
  );

  //Filtering state
  const [filterRecId, setFilterRecId] = useState("");
  const [filterReceiveStore, setFilterReceiveStore] = useState(null);
  const [filterTransferFrom, setFilterTransferFrom] = useState(null);
  const [filterChildCategory, setFilterChildCategoryId] = useState(null);
  const [filterProduct, setFilterProductId] = useState(null);
  const [filterSn, setFilterSn] = useState("");
  const [filterStatus, setFilterStatus] = useState("");
  const [start, setStart] = useState(null);
  const [end, setEnd] = useState(dayjs());

  // Modal states
  const [showCreateModal, setShowCreateModal] = useState(false);

  // UX state, for alerts and others
  const [success, setSuccess] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const [valMsgs, setValMsgs] = useState({});

  //Filter Childcategory to Product
  const filteredProducts = useMemo(() => {
    const filtered = products.filter(
      (pro) =>
        pro.childCateId === (filterChildCategory?.value || childCategoryId),
    );
    //console.log('Filtered Products:', filtered);
    return filtered;
  }, [products, filterChildCategory, childCategoryId]);

  useEffect(() => {
    if (filterChildCategory) {
      setFilterProductId(null);
    }
  }, [filterChildCategory]);

  const handleResetFilters = () => {
    // Clear all filter states
    setFilterRecId("");
    setFilterReceiveStore(null);
    setFilterTransferFrom(null);
    setFilterChildCategoryId(null);
    setFilterProductId("");
    setFilterSn("");
    setFilterStatus("");
    setStart(null);
    setEnd(dayjs());

    setCurrentPage(1);
    setRowsPerPage(30);
    setTotalRows(0);
    getAll("", "", "", "", "", "", "", null, dayjs());
  };

  const handleReload = async () => {
    await getAll(
      filterRecId,
      filterReceiveStore?.value,
      filterTransferFrom?.value,
      filterChildCategory?.value,
      filterProduct?.value,
      filterSn,
      filterStatus,
      start,
      end,
    );
  };
  return (
    <div>
      <h5>{t("search_receive")}</h5>
      <div className="my-4 grid grid-cols-1 gap-2 rounded-xl border-[1px] border-primary-500 p-4 shadow-neutral-400 md:grid-cols-5">
        <Textinput
          label={t("receive_id")}
          type="text"
          placeholder={t("receive_id")}
          value={filterRecId}
          onChange={(e) => setFilterRecId(e.target.value)}
        />
        <div className="z-10">
          <label className="form-label">{t("receive_store")}</label>
          <ReactSelect
            className="react-select"
            classNamePrefix="select"
            options={toStores}
            value={filterReceiveStore}
            onChange={setFilterReceiveStore}
            placeholder={t("select_receive_store")}
          />
        </div>
        <div className="z-10">
          <label className="form-label">{t("transfer_from")}</label>
          <ReactSelect
            className="react-select"
            classNamePrefix="select"
            options={sectors}
            value={filterTransferFrom}
            onChange={setFilterTransferFrom}
            placeholder={t("select_transfer_from")}
          />
        </div>

        <div className="z-10">
          <label className="form-label">{t("child_category")}</label>
          <ReactSelect
            className="react-select"
            classNamePrefix="select"
            options={childCategories}
            value={filterChildCategory}
            placeholder={t("select_child_category")}
            onChange={(selected) => {
              //console.log('Selected ChildCategoryID:', selected?.value);
              setFilterChildCategoryId(selected);
              setChildCategoryId(selected?.value || "");
              setFilterProductId(null); // Reset Product selection
            }}
          />
        </div>
        <div className="z-10">
          <label className="form-label">{t("product")}</label>
          <ReactSelect
            className="react-select"
            classNamePrefix="select"
            options={filteredProducts}
            value={filterProduct}
            onChange={setFilterProductId}
            placeholder={t("select_product")}
          />
        </div>
        <Textinput
          label={t("serial_no")}
          type="text"
          placeholder={t("serial_no")}
          value={filterSn}
          onChange={(e) => setFilterSn(e.target.value)}
        />
        <Select
          label={t("status")}
          placeholder={t("select_status")}
          value={filterStatus}
          onChange={(e) => setFilterStatus(e.target.value)}
          options={[
            { label: t("approved"), value: "approved" },
            { label: t("declined"), value: "declined" },
            { label: t("pending"), value: "pending" },
          ]}
          className="my-2"
        />
        <div className="">
          <label className="form-label">{t("start_date")}</label>
          <Flatpickr
            value={start}
            className="form-control py-2"
            onChange={(date) => setStart(date)}
          />
        </div>
        <div className="">
          <label className="form-label">{t("end_date")}</label>
          <Flatpickr
            value={end}
            className="form-control py-2"
            onChange={(date) => setEnd(date)}
          />
        </div>
        <div></div>
        <div className="mt-2 flex flex-wrap items-end gap-2">
          <Button
            className="btn-sm flex items-center justify-center gap-2 rounded-lg bg-gradient-to-br from-purple-600 to-blue-500 px-5 py-2 text-sm font-medium text-white transition-all duration-150 hover:bg-gradient-to-bl focus:outline-none focus:ring-4 focus:ring-blue-300 dark:focus:ring-blue-800"
            isLoading={getLoading}
            disabled={getLoading}
            onClick={() =>
              getAll(
                filterRecId,
                filterReceiveStore?.value,
                filterTransferFrom?.value,
                filterChildCategory?.value,
                filterProduct?.value,
                filterSn,
                filterStatus,
                start,
                end,
              )
            }
          >
            {t("search")}
          </Button>
          {/* Reset Button */}
          <Button
            className="btn-sm flex items-center justify-center gap-2 rounded-lg bg-gradient-to-r from-purple-500 via-purple-600 to-purple-700 px-5 py-2 text-sm font-medium text-white transition-all duration-150 hover:bg-gradient-to-br focus:outline-none focus:ring-4 focus:ring-purple-300 dark:focus:ring-purple-800"
            onClick={handleResetFilters}
          >
            <FiRotateCw className="text-base" />
            {t("reset")}
          </Button>
        </div>
      </div>
      <div className="my-2 flex justify-end gap-4">
        <Renderer permissions={[permissions.feedReceive.print]}>
          <Link
            to={new QSURL("/_print/transport-receive-print")
              .append("filterRecId", filterRecId)
              .append("filterReceiveStore", filterReceiveStore?.value)
              .append("filterTransferFrom", filterTransferFrom?.value)
              .append("filterChildCategory", filterChildCategory?.value)
              .append("filterProduct", filterProduct?.value)
              .append("filterSn", filterSn)
              .append("filterStatus", filterStatus)
              .append("start", start ? dayjs(start).format("YYYY-MM-DD") : "")
              .append("end", end ? dayjs(end).format("YYYY-MM-DD") : "")
              .get()}
          >
            <Button
              text={t("print")}
              icon={"heroicons:printer"}
              className="btn-sm bg-success-600"
              textColor="text-black"
            />
          </Link>
        </Renderer>
        <Renderer permissions={[permissions.feedReceive.create]}>
          <Link to="/transport-receive-create">
            <Button
              text={t("add_receive")}
              icon={"heroicons:plus"}
              className="btn-sm bg-primary-500"
            />
          </Link>
        </Renderer>
      </div>
      {/* {getLoading ? (
        <Loading />
      ) : ( */}
      <div className="flex justify-between">
        <h5 className="mb-4 text-2xl font-semibold">{t("receive_info")}</h5>
        {reloading && <SpinnerSquare />}
        <ReloadButton reloading={reloading} onClick={handleReload} />
      </div>
      <Card>
        <ExportCSV data={feedreceives} />

        <DataTable
          // Must use the name solarzied
          theme={darkMode ? "solarized" : "default"}
          title={t("manage_receive")}
          columns={columns}
          // These two lines for fixed header and scroll size

          fixedHeader
          fixedHeaderScrollHeight="800px"
          data={data}
          // custom styles, imported above
          customStyles={customStyles}
          pagination
          paginationServer // Enable server-side pagination
          paginationTotalRows={totalRows} // Total rows from backend
          paginationDefaultPage={currentPage} // Current page
          paginationPerPage={rowsPerPage} // Rows per page
          paginationRowsPerPageOptions={[25, 50, 75, 100]}
          onChangePage={handlePageChange} // Handle page change
          onChangeRowsPerPage={handleRowsPerPageChange} // Handle rows per page change
          expandableRows
          expandableRowsComponent={FeedReceiveData}
        />
      </Card>
      {/* )} */}
    </div>
  );
};
export default FeedReceiveIndex;
