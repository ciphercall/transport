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
import DealerData from "@/components/encaps/dealers/dealer/DealerData";

// Services
import DealerService from "@/services/DealerService";

// specific components
import DeleteDealerDialog from "@/components/encaps/dealers/DeleteDealerDialog";
import UpdateDealerStatus from "@/components/encaps/dealers/UpdateDealerStatus";
import Renderer from "@/components/ui/authorization/Renderer";
import permissions from "@/constant/permissions";
import dayjs from "dayjs";
import QSURL from "@/services/QSURL";
import LocationService from "@/services/LocationService";
import ZoneService from "@/services/ZoneService";
import { FiRotateCw } from "react-icons/fi";

// Redux
import { handleSidebarCollapsed } from "@/store/layout";
import { useDispatch } from "react-redux";
import EmployeeService from "@/services/EmployeeService";
import { useTranslation } from "react-i18next";

const DealerIndex = () => {
  const { t } = useTranslation("translation", { keyPrefix: "dealerPage" });
  // Columns for showing data
  const COLUMNS = [
    {
      name: t("status"),
      selector: (row) => row?.status,
      cell: (row) => {
        //  Dealer details
        const [details, setDetails] = useState(null);

        // Get details
        async function getOne(id) {
          try {
            const data = await new DealerService().getOne(id);
            setDetails(data);
          } catch (err) {
            console.log(err);
          }
        }
        return (
          <Renderer
            permissions={[permissions.dealer.approved]}
            status={row?.status?.status}
          >
            <UpdateDealerStatus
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
      name: t("id"),
      selector: (row) => row?.id,
      sortable: true,
      width: "4.5rem",
    },
    {
      name: t("partnerCodeShort"),
      selector: (row) => row?.dealerCode,
      sortable: true,
    },
    {
      name: t("partnerGroupShort"),
      selector: (row) => row?.dealerGroup,
      sortable: true,
      width: "7.5rem",
    },
    {
      name: t("tradeLicenseNo"),
      selector: (row) => row?.tradeLicenseNo,
      sortable: true,
      wrap: true,
      width: "9.5rem",
    },
    {
      name: t("tradeName"),
      selector: (row) => row?.tradeName,
      sortable: true,
      wrap: true,
      width: "8.5rem",
    },
    // {
    //   name: "Trade Name Bn",
    //   selector: (row) => row?.tradeNameBn,
    //   sortable: true,
    //   wrap: true,
    // },
    // {
    //   name: "Contact Person",
    //   selector: (row) => row?.contactPerson,
    //   sortable: true,
    //   wrap: true,
    // },
    // {
    //   name: "Address",
    //   selector: (row) => row?.address,
    //   sortable: true,
    //   wrap: true,
    // },
    // {
    //   name: "Address Bn",
    //   selector: (row) => row?.addressBn,
    //   sortable: true,
    // },
    // {
    //   name: "Shipping Address",
    //   selector: (row) => row?.shippingAddress,
    //   sortable: true,
    //   wrap: true,
    //   width: "9rem",
    // },
    // {
    //   name: "Zone",
    //   selector: (row) => row?.zone,
    //   sortable: true,
    //   wrap: true,
    //   width: "9rem",
    // },
    // {
    //   name: "Division",
    //   selector: (row) => row?.division,
    //   sortable: true,
    //   wrap: true,
    // },
    // {
    //   name: "District",
    //   selector: (row) => row?.district,
    //   sortable: true,
    //   wrap: true,
    // },
    // {
    //   name: "Upazila",
    //   selector: (row) => row?.upazila,
    //   sortable: true,
    //   wrap: true,
    // },
    {
      name: t("phone"),
      selector: (row) => row?.phone,
      sortable: true,
      wrap: true,
    },
    {
      name: t("email"),
      selector: (row) => row?.email,
      sortable: true,
      wrap: true,
    },

    {
      name: t("isDueAble"),
      selector: (row) => row?.isDueable,
      sortable: true,
      wrap: true,
      width: "9.5rem",
      cell: (row) => <span>{row?.isDueable ? t("dueAble") : t("notDueAble")}</span>,
    },
    {
      name: t("dueLimit"),
      selector: (row) => row?.dueLimit,
      sortable: true,
      wrap: true,
      width: "8.5rem",
    },
    {
      name: t("openingBalanceShort"),
      selector: (row) => row?.openingBalance,
      sortable: true,
      wrap: true,
      width: "8.5rem",
    },
    {
      name: t("salesPerson"),
      selector: (row) => row?.employeeName,
      sortable: true,
      wrap: true,
      width: "8.5rem",
    },
    // {
    //   name: "ReferenceBy",
    //   selector: (row) => row?.referenceBy,
    //   sortable: true,
    //   wrap: true,
    // },
    // {
    //   name: "Guarantor",
    //   selector: (row) => row?.guarantor,
    //   sortable: true,
    //   wrap: true,
    // },
    // {
    //   name: "Guarantor Person",
    //   selector: (row) => row?.guarantorPerson,
    //   sortable: true,
    //   wrap: true,
    // },
    {
      name: t("guarantorCheck"),
      selector: (row) => row?.guarantorByCheck || "N/A",
      sortable: true,
      wrap: true,
      width: "10.5rem",
    },
    // {
    //   name: "Dealer Group",
    //   selector: (row) => row?.dealerGroup,
    //   sortable: true,
    //   wrap: true,
    // },
    {
      name: t("authorizedBy"),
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
    // {
    //   name: "Status",
    //   selector: (row) => row?.status,
    //   cell: (row) => {
    //     //  Dealer details
    //     const [details, setDetails] = useState(null);

    //     // Get details
    //     async function getOne(id) {
    //       try {
    //         const data = await new DealerService().getOne(id);
    //         setDetails(data);
    //       } catch (err) {
    //         console.log(err);
    //       }
    //     }
    //     return (
    //       <Renderer
    //         permissions={[permissions.dealer.approved]}
    //         status={row?.status?.status}
    //       >
    //         <UpdateDealerStatus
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
      name: t("action"),
      selector: (row) => row?.action, // Action is id
      cell: (row) => {
        const [details, setDetails] = useState(null);

        const { id } = row;

        async function getOne(id) {
          try {
            const data = await new DealerService().getOne(id);
            setDetails(data);
          } catch (err) {
            console.log(err);
          }
        }
        return (
          <div className="flex space-x-3 rtl:space-x-reverse">
            <Renderer permissions={[permissions.dealer.read]}>
              <Link to={`/dealer-details/${row?.action}`}>
                <Tooltip
                  content={t("view")}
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
            <Renderer permissions={[permissions.dealer.update]}>
              <Link to={`/update-dealer/${row?.action}`}>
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
            <Renderer permissions={[permissions.dealer.delete]}>
              <DeleteDealerDialog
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

  // Dealer list
  const [dealers, setDealers] = useState([]);
  const [employees, setEmployees] = useState([]);

  const [getLoading, setGetLoading] = useState(false);

  const { darkMode } = useSelector((state) => state.layout);
  const [isDarkMode, setIsDarkMode] = useState(false);
  const dispatch = useDispatch();

  //  Call init theme like this
  initTheme();

  // Supplementary form states
  const [zones, setZones] = useState([]);
  const [divisions, setDivisions] = useState([]);
  const [districts, setDistricts] = useState([]);
  const [upazilas, setUpazilas] = useState([]);

  async function getAll(
    filterDealerCode,
    filterTradeName,
    filterPhone,
    filterZone,
    filterDistrict,
    filterDealerType,
    filterDealerGroup,
    filterStatus,
  ) {
    setGetLoading(true);
    try {
      // const data = await new DealerService().getAll(
      const response = await new DealerService().getAll(
        filterDealerCode,
        filterTradeName,
        filterPhone,
        filterZone,
        filterDistrict,
        filterDealerType,
        filterDealerGroup,
        filterStatus,
      );
      //setDealers(data);
      setDealers(response.mergedData);
    } catch (err) {
      console.log(err);
    }
    setGetLoading(false);
  }

  // Helper data
  async function getSupplements() {
    try {
      const zonData = await new ZoneService().getAll();
      const divData = await new LocationService().getAllDivisions();
      const disData = await new LocationService().getDistricts();
      const upzData = await new LocationService().getAllUpazilas();
      const empData = await new EmployeeService().getSalesEmpList();

      const zons = zonData?.map((zon) => ({
        label: `${zon?.zoneName}  (${zon?.zonalInCharge})`,
        value: zon?.id,
      }));

      const divs = divData?.map((div) => ({
        label: div?.name,
        value: div?.id,
      }));

      const dis = disData?.map((dis) => ({
        label: dis?.name,
        value: dis?.id,
      }));

      const upzs = upzData?.map((upz) => ({
        label: upz?.name,
        value: upz?.id,
      }));

      const emps = empData?.map((emp) => ({
        label: `${emp?.employeeName}`,
        value: emp?.employeeId,
      }));

      setZones(zons);
      setDivisions(divs);
      setDistricts(dis);
      setUpazilas(upzs);
      setEmployees(emps);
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
      dealers?.map((del) => ({
        ...del,

        zone: del?.zone?.zoneName,
        division: del?.division?.name,
        district: del?.district?.name,
        upazila: del?.upazila?.name,
        employeeName: del?.employeeName || "N/A",
        action: del?.id,
        status: {
          id: del?.id,
          status: del?.status,
        },
        guarantorByCheck: `${del?.guarantorByCheck?.checkNumber || "N/A"}, ${
          del?.guarantorByCheck?.bankName || "N/A"
        }`,
      })),
    [dealers],
  );

  // Form state
  const [tradeName, setTradeName] = useState("");
  const [tradeNameBn, setTradeNameBn] = useState("");
  const [contactPerson, setContactPerson] = useState("");
  const [address, setAddress] = useState("");
  const [addressBn, setAddressBn] = useState("");
  const [shippingAddress, setShippingAddress] = useState("");
  const [zoneId, setZoneId] = useState("");
  const [divisionId, setDivisionId] = useState("");
  const [districtId, setDistrictId] = useState("");
  const [upazilaId, setUpazilaId] = useState("");
  const [phone, setPhone] = useState("");
  const [email, setEmail] = useState("");
  const [tradeLicenseNo, setTradeLicenseNo] = useState("");
  const [dealerType, setDealerType] = useState("");
  const [isDueable, setIsDueAble] = useState(false);
  const [dueLimit, setDueLimit] = useState("");
  const [referenceBy, setReferenceBy] = useState("");
  const [openingBalance, setOpeningBalance] = useState("");
  const [salesPerson, setSalesPerson] = useState("");
  const [guarantor, setGuarantor] = useState("");
  const [guarantorPerson, setGuarantorPerson] = useState("");
  const [guarantorByCheck, setGuarantorByCheck] = useState("");
  const [dealerGroup, setDealerGroup] = useState("");
  const [crBy, setCrBy] = useState("");
  const [appBy, setAppBy] = useState("");
  const [status, setStatus] = useState("");

  // Filtering state
  const [filterDealerCode, setFilterDealerCode] = useState("");
  const [filterTradeName, setFilterTradeName] = useState("");
  const [filterPhone, setFilterPhone] = useState("");
  const [filterZone, setFilterZoneId] = useState(null);
  const [filterDistrict, setFilterDistrictId] = useState(null);
  const [filterDealerType, setFilterDealerType] = useState("");
  const [filterDealerGroup, setFilterDealerGroup] = useState("");
  const [filterStatus, setFilterStatus] = useState("");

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
      payload.append("tradeName", tradeName);
      payload.append("tradeNameBn", tradeNameBn);
      payload.append("contactPerson", contactPerson);
      payload.append("address", address);
      payload.append("addressBn", addressBn);
      payload.append("shippingAddress", shippingAddress);
      payload.append("zoneId", zoneId);
      payload.append("divisionId", divisionId);
      payload.append("districtId", districtId);
      payload.append("upazilaId", upazilaId);
      payload.append("phone", phone);
      payload.append("email", email);
      payload.append("tradeLicenseNo", tradeLicenseNo);
      payload.append("dealerType", dealerType);
      payload.append("isDueable", isDueable ? "Yes" : "No");
      payload.append("dueLimit", dueLimit);
      payload.append("referenceBy", referenceBy);
      payload.append("openingBalance", openingBalance);
      payload.append("salesPerson", salesPerson);
      payload.append("guarantor", guarantor);
      payload.append("guarantorPerson", guarantorPerson);
      payload.append("guarantorByCheck", guarantorByCheck);
      payload.append("dealerGroup", dealerGroup);
      payload.append("crBy", crBy);
      payload.append("appBy", appBy);
      payload.append("status", status);

      const data = await new DealerService().create(payload);

      const msg = t("createdSuccess");
      setSuccess(msg);
      await getAll();
      setShowCreateModal(false);
      toast.success(msg);

      setTradeName("");
      setTradeNameBn("");
      setContactPerson("");
      setAddress("");
      setAddressBn("");
      setShippingAddress("");
      setZoneId("");
      setDivisionId("");
      setDistrictId("");
      setUpazilaId("");
      setPhone("");
      setEmail("");
      setTradeLicenseNo("");
      setDealerType("");
      setIsDueAble(false);
      setDueLimit("");
      setReferenceBy("");
      setOpeningBalance("");
      setSalesPerson("");
      setGuarantor("");
      setGuarantorPerson("");
      setGuarantorByCheck("");
      setDealerGroup("");
      setCrBy("");
      setAppBy("");
      setStatus("");
    } catch (err) {
      console.log(err);
      setError(
        err?.message || err?.response?.data?.message || t("somethingWentWrong"),
      );
      setValMsgs(err?.response?.data?.errors);
    }
    setLoading(false);
  }

  const handleResetFilters = () => {
    // Clear all filter states
    setFilterDealerCode("");
    setFilterTradeName("");
    setFilterPhone("");
    setFilterZoneId(null);
    setFilterDistrictId(null);
    setFilterDealerType("");
    setFilterDealerGroup("");
    setFilterStatus("");
  };
  return (
    <div>
      <h4>{t("searchPartner")}</h4>
      <div className="my-4 grid grid-cols-1 gap-2 rounded-xl border-[1px] border-primary-500 p-4 shadow-neutral-400 md:grid-cols-4">
        <Textinput
          label={t("partnerCode")}
          type="text"
          placeholder={t("partnerCode")}
          value={filterDealerCode}
          onChange={(e) => setFilterDealerCode(e.target.value)}
        />
        <Textinput
          label={t("tradeName")}
          type="text"
          placeholder={t("tradeName")}
          value={filterTradeName}
          onChange={(e) => setFilterTradeName(e.target.value)}
        />
        <Textinput
          label={t("phoneNumber")}
          type="text"
          placeholder={t("phoneNumber")}
          value={filterPhone}
          onChange={(e) => setFilterPhone(e.target.value)}
        />
        <div className="z-10">
          <label className="form-label">{t("zone")}</label>
          <ReactSelect
            className="react-select"
            classNamePrefix="select"
            options={zones}
            value={filterZone}
            onChange={setFilterZoneId}
            placeholder={t("selectZone")}
          />
        </div>
        <div className="z-10">
          <label className="form-label">{t("district")}</label>
          <ReactSelect
            className="react-select"
            classNamePrefix="select"
            options={districts}
            value={filterDistrict}
            onChange={setFilterDistrictId}
            placeholder={t("selectDistrict")}
          />
        </div>
        <Select
          label={t("partnerType")}
          placeholder={t("selectPartnerType")}
          value={filterDealerType}
          onChange={(e) => setFilterDealerType(e.target.value)}
          options={[
            {
              label: t("regular"),
              value: "Regular",
            },
            { label: t("irregular"), value: "Irregular" },
            {
              label: t("others"),
              value: "Others",
            },
          ]}
        />
        <Select
          label={t("partnerGroup")}
          placeholder={t("selectPartnerGroup")}
          value={filterDealerGroup}
          onChange={(e) => setFilterDealerGroup(e.target.value)}
          options={[
            // { label: "Partner", value: "Partner" },
            {
              label: t("supplier"),
              value: "Supplier",
            },
            { label: t("customer"), value: "Customer" },
            {
              label: t("transporter"),
              value: "Transporter",
            },
            // {
            //   label: "Farmer",
            //   value: "Farmer",
            // },
            {
              label: t("service"),
              value: "Service",
            },
          ]}
        />
        <Select
          label={t("status")}
          placeholder={t("selectStatus")}
          value={filterStatus}
          onChange={(e) => setFilterStatus(e.target.value)}
          options={[
            { label: t("active"), value: "active" },
            { label: t("inactive"), value: "inactive" },
            // { label: 'Pending', value: 'pending' }
          ]}
          className="my-2"
        />
        <div className="mt-2 flex flex-wrap items-end gap-2">
          <Button
            className="btn-sm flex items-center justify-center gap-2 rounded-lg bg-gradient-to-br from-purple-600 to-blue-500 px-5 py-2 text-sm font-medium text-white transition-all duration-150 hover:bg-gradient-to-bl focus:outline-none focus:ring-4 focus:ring-blue-300 dark:focus:ring-blue-800"
            isLoading={getLoading}
            disabled={getLoading}
            onClick={() =>
              getAll(
                filterDealerCode,
                filterTradeName,
                filterPhone,
                filterZone?.value,
                filterDistrict?.value,
                filterDealerType,
                filterDealerGroup,
                filterStatus,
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
        <Renderer permissions={[permissions.dealer.print]}>
          <Link
            to={new QSURL("/_print/dealers-print")
              .append("filterDealerCode", filterDealerCode)
              .append("filterTradeName", filterTradeName)
              .append("filterPhone", filterPhone)
              .append("filterZone", filterZone?.value)
              .append("filterDistrict", filterDistrict?.value)
              .append("filterDealerType", filterDealerType)
              .append("filterDealerGroup", filterDealerGroup)
              .append("filterStatus", filterStatus)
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
        <Renderer permissions={[permissions.dealer.create]}>
          <Link to="/dealer-create">
            <Button
              text={t("addPartner")}
              icon={"heroicons:plus"}
              className="btn-sm bg-primary-500"
            />
          </Link>
        </Renderer>
      </div>
      {getLoading ? (
        <Loading />
      ) : (
        <Card>
          <ExportCSV data={dealers} />

          <DataTable
            // Must use the name solarzied
            theme={darkMode ? "solarized" : "default"}
            title={t("managePartner")}
            columns={columns}
            paginationRowsPerPageOptions={[50, 100, 150, 200]}
            paginationPerPage={50}
            // These two lines for fixed header and scroll size

            fixedHeader
            fixedHeaderScrollHeight="800px"
            data={data}
            // custom styles, imported above
            customStyles={customStyles}
            expandableRows
            expandableRowsComponent={DealerData}
            pagination
          />
        </Card>
      )}
    </div>
  );
};
export default DealerIndex;
