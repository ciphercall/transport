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
// specific components
// import DeleteLabourDetailDialog from '@/components/encaps/labour-details/DeleteLabourDetailDialog';
import UpdateLabourDetailStatus from "@/components/encaps/labour-details/UpdateLabourDetailStatus";
// import LabourDetailsView from '@/components/encaps/labour-details/LabourDetailsView';

import Renderer from "@/components/ui/authorization/Renderer";
import permissions from "@/constant/permissions";
import dayjs from "dayjs";
import QSURL from "@/services/QSURL";
import { FiRotateCw } from "react-icons/fi";

// Redux
import { handleSidebarCollapsed } from "@/store/layout";
import { useDispatch } from "react-redux";
import LabourInfoService from "@/services/LabourInfoService";
import UnitService from "@/services/UnitService";
import SectorService, { sectorLabel } from "@/services/SectorService";
import LabourDetailService from "@/services/LabourDetailService";

const LabourDetailIndex = () => {
  // Columns for showing data
  const COLUMNS = [
    {
      name: "ID",
      selector: (row) => row?.id,
      sortable: true,
      width: "4.5rem",
    },

    {
      name: "Labour",
      selector: (row) => row?.labInfo,
      sortable: true,
      wrap: true,
    },
    {
      name: "Depot",
      selector: (row) => row?.depot,
      sortable: true,
      wrap: true,
    },
    {
      name: "Unit",
      selector: (row) => row?.unit,
      sortable: true,
      wrap: true,
    },
    {
      name: "Tr Date",
      selector: (row) => row?.tDate,
      sortable: true,
      format: (row) => dayjs(row?.tDate)?.format("MMMM D, YYYY"),
      wrap: true,
    },
    {
      name: "Transaction",
      cell: (row) => (
        <div>
          <span>Tr No: {row?.transactionId}</span>
          <br />
          <span className="text-blue-700 dark:text-blue-400">
            Tr Type: {row?.transactionType}
          </span>
        </div>
      ),
      sortable: true,
      wrap: true,
      width: "10.5rem",
    },
    // {
    //   name: 'Tr No',
    //   selector: (row) => row?.transactionId,
    //   sortable: true,
    // },
    // {
    //   name: 'Tr Type',
    //   selector: (row) => row?.transactionType,
    //   sortable: true,
    //   width: '10.5rem',
    // },
    {
      name: "Work Type",
      selector: (row) => row?.workType,
      sortable: true,
      width: "9rem",
    },
    {
      name: "Qty",
      selector: (row) => row?.qty,
      sortable: true,
      wrap: true,
    },
    {
      name: "B Amount",
      selector: (row) => row?.bAmount,
      sortable: true,
      wrap: true,
      width: "8.5rem",
    },
    {
      name: "Auth By",
      cell: (row) => (
        <div>
          <span className="text-purple-700 dark:text-purple-400">
            C: {row?.crBy}
          </span>
          <br />
          <span className="text-green-700 dark:text-green-400">
            A: {row?.appBy}
          </span>
        </div>
      ),
      sortable: true,
      wrap: true,
      width: "9rem",
    },
    {
      name: "Payment Status",
      selector: (row) => row?.payStatus,
      cell: (row) => (
        <span
          className={`font-bold capitalize ${
            row?.payStatus === "Paid"
              ? "text-green-600"
              : row?.payStatus === "Due"
                ? "text-orange-500"
                : "text-red-600"
          }`}
        >
          {row?.payStatus}
        </span>
      ),
    },
    {
      name: "Status",
      selector: (row) => row?.status?.status,
      cell: (row) => (
        <span
          className={`font-bold capitalize ${
            row?.status?.status === "approved"
              ? "text-green-600"
              : row?.status?.status === "pending"
                ? "text-orange-500"
                : "text-red-600"
          }`}
        >
          {row?.status?.status}
        </span>
      ),
    },
    {
      name: "Status",
      selector: (row) => row?.status,
      cell: (row) => {
        //  Dealer details
        const [details, setDetails] = useState(null);

        // Get details
        async function getOne(id) {
          try {
            const data = await new LabourDetailService().getOne(id);
            setDetails(data);
          } catch (err) {
            console.log(err);
          }
        }
        return (
          <Renderer
            permissions={[permissions.labDetail.approved]}
            status={row?.status?.status}
          >
            <UpdateLabourDetailStatus
              onOpen={() => getOne(row?.status?.id)}
              label={row?.status?.status}
              details={details}
              onSuccess={getAll}
            />
          </Renderer>
        );
      },
    },
    // {
    //   name: 'Action',
    //   selector: (row) => row?.action, // Action is id
    //   cell: (row) => {
    //     const [details, setDetails] = useState(null);

    //     const { id } = row;

    //     async function getOne(id) {
    //       try {
    //         const data = await new LabourDetailService().getOne(id);
    //         setDetails(data);
    //       } catch (err) {
    //         console.log(err);
    //       }
    //     }
    //     return (
    //       <div className='flex space-x-3 rtl:space-x-reverse'>
    //         {/* <Renderer permissions={[permissions.labDetail.read]}>
    //           <EffectModal
    //             title='Labour Details'
    //             label='Details'
    //             className='max-w-4xl'
    //             labelClass='btn-success'
    //             // Or any of the sizes: 'sm', 'md', 'lg', 'xl', '2xl', 'full'
    //             onOpen={() => getOne(id)}
    //           >
    //             <LabourDetailsView details={details} />
    //           </EffectModal>
    //         </Renderer>
    //         <Renderer permissions={[permissions.labDetail.update]}>
    //           <Link to={`/update-lab-detail/${row?.action}`}>
    //             <Tooltip
    //               content='Update'
    //               placement='top'
    //               arrow
    //               animation='shift-away'
    //               theme='warning'
    //             >
    //               <button type='button' className={`action-btn bg-warning-600`}>
    //                 <Icon icon='heroicons:pencil-square' />
    //               </button>
    //             </Tooltip>
    //           </Link>
    //         </Renderer>
    //         <Renderer permissions={[permissions.labDetail.delete]}>
    //           <DeleteLabourDetailDialog
    //             id={row?.action}
    //             onSuccess={getAll}
    //             name={''}
    //           />
    //         </Renderer> */}
    //       </div>
    //     );
    //   },
    // },
  ]?.map((item) => ({ ...item, center: true }));

  const columns = useMemo(() => COLUMNS, []);

  // lab detail list
  const [labDetails, setLabDetails] = useState([]);

  const [getLoading, setGetLoading] = useState(false);

  const { darkMode } = useSelector((state) => state.layout);
  const [isDarkMode, setIsDarkMode] = useState(false);
  const dispatch = useDispatch();

  //  Call init theme like this
  initTheme();

  // Supplementary form states
  const [labInfos, setLabInfos] = useState([]);
  const [depots, setDepots] = useState([]);
  const [units, setUnits] = useState([]);

  async function getAll(
    filterLabour,
    filterDepot,
    filterTransaction,
    filterWorkType,
    filterTransactionType,
    filterStatus,
    start,
    end,
  ) {
    setGetLoading(true);
    try {
      start = start ? dayjs(start).format("YYYY-MM-DD") : "";
      end = dayjs(end).format("YYYY-MM-DD");
      const data = await new LabourDetailService().getAll(
        filterLabour,
        filterDepot,
        filterTransaction,
        filterWorkType,
        filterTransactionType,
        filterStatus,
        start,
        end,
      );
      setLabDetails(data);
    } catch (err) {
      console.log(err);
    }
    setGetLoading(false);
  }

  // Helper data
  async function getSupplements() {
    try {
      const unData = await new UnitService().getAll();
      //const secData = await new SectorService().getSalesPointList();
      //const secData = await new SectorService().getSecList();
      const secData = await new SectorService().getSectorFilterList();
      const labData = await new LabourInfoService().getAll();

      const uns = unData?.map((uni) => ({
        label: uni?.name,
        value: uni?.id,
      }));

      const secs = secData?.map((sec) => ({
        //label: sec?.name,
        // `Name (code)` — sectorCode is read-only (HRM sync).
        label: `${sectorLabel(sec)} (${
          !!Number(sec?.isSalesPoint) ? "SalesPoint" : "Not SalesPoint"
        })`,
        value: sec?.id,
        code: sec?.sectorCode ?? "",
      }));

      const lbs = labData?.map((lab) => ({
        label: lab?.labourName,
        value: lab?.id,
      }));

      setUnits(uns);
      setDepots(secs);
      setLabInfos(lbs);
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
      labDetails?.map((lbd) => ({
        ...lbd,
        labInfo: lbd?.labInfo?.labourName,
        depot: lbd?.depot?.name,
        unit: lbd?.unit?.name,
        action: lbd?.id,
        status: {
          id: lbd?.id,
          status: lbd?.status,
        },
      })),
    [labDetails],
  );

  // Form state
  const [labourId, setLabourId] = useState("");
  const [depotId, setDepotId] = useState("");
  const [unitId, setUnitId] = useState("");
  const [transactionId, setTransactionId] = useState("");
  const [transactionType, setTransactionType] = useState("");
  const [workType, setWorkType] = useState("");
  const [tDate, setTDate] = useState("");
  const [qty, setQty] = useState("");
  const [bAmount, setBAmount] = useState("");
  const [crBy, setCrBy] = useState("");
  const [appBy, setAppBy] = useState("");
  const [status, setStatus] = useState("");

  // Filtering state
  const [filterLabour, setFilterLabour] = useState(null);
  const [filterDepot, setFilterDepot] = useState(null);
  const [filterTransaction, setFilterTransaction] = useState("");
  const [filterWorkType, setFilterWorkType] = useState("");
  const [filterTransactionType, setFilterTransactionType] = useState("");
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

  async function handleCreate(e) {
    e.preventDefault();

    setLoading(true);
    try {
      setSuccess("");
      setError("");
      setValMsgs({});

      const payload = new FormData();
      payload.append("labourId", labourId);
      payload.append("depotId", depotId);
      payload.append("unitId", unitId);
      payload.append("transactionId", transactionId);
      payload.append("transactionType", transactionType);
      payload.append("workType", workType);
      payload.append("tDate", tDate);
      payload.append("qty", qty);
      payload.append("bAmount", bAmount);
      payload.append("crBy", crBy);
      payload.append("appBy", appBy);
      payload.append("status", status);

      const data = await new LabourDetailService().create(payload);

      const msg = "Labour Detail added!";
      setSuccess(msg);
      await getAll();
      setShowCreateModal(false);
      toast.success(msg);

      setLabourId("");
      setDepotId("");
      setUnitId("");
      setTransactionId("");
      setTransactionType("");
      setWorkType("");
      setTDate("");
      setQty("");
      setBAmount("");
      setCrBy("");
      setAppBy("");
      setStatus("");
    } catch (err) {
      console.log(err);
      setError(
        err?.message || err?.response?.data?.message || "Something went wrong!",
      );
      setValMsgs(err?.response?.data?.errors);
    }
    setLoading(false);
  }
  const handleResetFilters = () => {
    // Clear all filter states
    setFilterLabour(null);
    setFilterDepot(null);
    setFilterTransaction("");
    setFilterWorkType("");
    setFilterWorkType("");
    setFilterStatus("");
    setStart(null);
    setEnd(dayjs());

    // Reset pagination and fetch all data
    setPagination({
      first: 0,
      rows: 50,
      page: 0,
      totalRecords: 0,
    });

    // Reload all data unfiltered
    // getAll('', '', '', '', '', '', '', '', dayjs(), 1, 50);
  };
  return (
    <div>
      <h4>Search Labour Detail</h4>
      <div className="my-4 grid grid-cols-1 gap-2 rounded-xl border-[1px] border-primary-500 p-4 shadow-neutral-400 md:grid-cols-4">
        <div className="z-10">
          <label className="form-label">Labour</label>
          <ReactSelect
            className="react-select"
            classNamePrefix="select"
            options={labInfos}
            value={filterLabour}
            onChange={setFilterLabour}
          />
        </div>
        <div className="z-10">
          <label className="form-label">Depot</label>
          <ReactSelect
            className="react-select"
            classNamePrefix="select"
            options={depots}
            value={filterDepot}
            onChange={setFilterDepot}
          />
        </div>
        <Textinput
          label="Transaction"
          type="text"
          placeholder={"Transaction Id"}
          value={filterTransaction}
          onChange={(e) => setFilterTransaction(e.target.value)}
        />
        <Select
          label="Worker Type"
          value={filterWorkType}
          onChange={(e) => setFilterWorkType(e.target.value)}
          options={[
            {
              label: "Feed Transfer",
              value: "Feed Transfer",
            },
            { label: "Feed Receive", value: "Feed Receive" },
            {
              label: "Feed Order",
              value: "Feed Order",
            },
          ]}
        />
        <Select
          label="Transaction Type"
          value={filterTransactionType}
          onChange={(e) => setFilterTransactionType(e.target.value)}
          options={[
            {
              label: "Advance Payment",
              value: "Advance Payment",
            },
            { label: "Daily Wage Payment", value: "Daily Wage Payment" },
            {
              label: "Monthly Salary Payment",
              value: "Monthly Salary Payment",
            },

            {
              label: "Overtime Payment",
              value: "Overtime Payment",
            },
            {
              label: "Bonus Payment",
              value: "Bonus Payment",
            },
            {
              label: "Deduction",
              value: "Deduction",
            },
            {
              label: "Other",
              value: "Other",
            },
          ]}
        />
        <Select
          label={"Status"}
          value={filterStatus}
          onChange={(e) => setFilterStatus(e.target.value)}
          options={[
            { label: "Approved", value: "approved" },
            { label: "Declined", value: "declined" },
            { label: "Pending", value: "pending" },
          ]}
          className="my-2"
        />
        <div className="">
          <label className="form-label">Start date</label>
          <Flatpickr
            value={start}
            className="form-control py-2"
            onChange={(date) => setStart(date)}
          />
        </div>
        <div className="">
          <label className="form-label">End date</label>
          <Flatpickr
            value={end}
            className="form-control py-2"
            onChange={(date) => setEnd(date)}
          />
        </div>
        <div className="mt-2 flex flex-wrap items-end gap-2">
          <Button
            className="btn-sm flex items-center justify-center gap-2 rounded-lg bg-gradient-to-br from-purple-600 to-blue-500 px-5 py-2 text-sm font-medium text-white transition-all duration-150 hover:bg-gradient-to-bl focus:outline-none focus:ring-4 focus:ring-blue-300 dark:focus:ring-blue-800"
            isLoading={getLoading}
            disabled={getLoading}
            onClick={() =>
              getAll(
                filterLabour?.value,
                filterDepot?.value,
                filterTransaction,
                filterWorkType,
                filterTransactionType,
                filterStatus,
                start,
                end,
              )
            }
          >
            Search
          </Button>
          {/* Reset Button */}
          <Button
            className="btn-sm flex items-center justify-center gap-2 rounded-lg bg-gradient-to-r from-purple-500 via-purple-600 to-purple-700 px-5 py-2 text-sm font-medium text-white transition-all duration-150 hover:bg-gradient-to-br focus:outline-none focus:ring-4 focus:ring-purple-300 dark:focus:ring-purple-800"
            onClick={handleResetFilters}
          >
            <FiRotateCw className="text-base" />
            Reset
          </Button>
        </div>
      </div>

      <div className="my-2 flex justify-end gap-4">
        <Renderer permissions={[permissions.labDetail.print]}>
          <Link
            to={new QSURL("/_print/lab-detail-print")
              .append("filterLabour", filterLabour?.value)
              .append("filterDepot", filterDepot?.value)
              .append("filterTransaction", filterTransaction)
              .append("filterWorkType", filterWorkType)
              .append("filterTransactionType", filterTransactionType)
              .append("filterStatus", filterStatus)
              .append("start", start ? dayjs(start).format("YYYY-MM-DD") : "")
              .append("end", end ? dayjs(end).format("YYYY-MM-DD") : "")
              .get()}
          >
            <Button
              text={"print"}
              icon={"heroicons:printer"}
              className="btn-sm bg-success-600"
              textColor="text-black"
            />
          </Link>
        </Renderer>
        {/* <Renderer permissions={[permissions.labDetail.create]}>
          <Link to='/lab-detail-create'>
            <Button
              text={'Add Labour Detail'}
              icon={'heroicons:plus'}
              className='bg-primary-500 btn-sm'
            />
          </Link>
        </Renderer> */}
      </div>
      {getLoading ? (
        <Loading />
      ) : (
        <Card>
          <ExportCSV data={labDetails} />

          <DataTable
            // Must use the name solarzied
            theme={darkMode ? "solarized" : "default"}
            title="Manage Labour Detail"
            columns={columns}
            paginationRowsPerPageOptions={[25, 50, 100]}
            paginationPerPage={25}
            // These two lines for fixed header and scroll size

            fixedHeader
            fixedHeaderScrollHeight="800px"
            data={data}
            // custom styles, imported above
            customStyles={customStyles}
            pagination
          />
        </Card>
      )}
    </div>
  );
};
export default LabourDetailIndex;
