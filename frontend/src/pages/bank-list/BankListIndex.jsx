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
import Button from "@/components/ui/Button";
import Loading from "@/components/Loading";
import Alert from "@/components/ui/Alert";
import Select2 from "react-select";
import Checkbox from "@/components/ui/Checkbox";

import { toast } from "react-toastify";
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
import { FiRotateCw } from "react-icons/fi";

// Services
import BankListService from "@/services/BankListService";
import CompanyService from "@/services/CompanyService";

// specific components
import UpdateBankListModal from "@/components/encaps/banklists/UpdateBankListModal";
import DeleteBankListDialog from "@/components/encaps/banklists/DeleteBankListDialog";
import BankListDetails from "@/components/encaps/banklists/BankListDetails";
import UpdateBankListStatus from "@/components/encaps/banklists/UpdateBankListStatus";
import Renderer from "@/components/ui/authorization/Renderer";
import permissions from "@/constant/permissions";
import QSURL from "@/services/QSURL";

// Redux
import { handleSidebarCollapsed } from "@/store/layout";
import { useDispatch } from "react-redux";
import { useTranslation } from "react-i18next";

const BankListIndex = () => {
  const { t, i18n } = useTranslation("translation", { keyPrefix: "bankListPage" });
  const accountTypeOptions = ["Cash", "Mobile Banking", "Current Account", "Savings Account", "Loan Account"].map((value) => ({ value, label: t(`accountTypes.${value}`) }));
  const statusOptions = ["active", "inactive"].map((value) => ({ value, label: t(`statuses.${value}`) }));
  // Columns for showing data
  const COLUMNS = [
    {
      name: t("columns.id"),
      selector: (row) => row?.id,
      sortable: true,
      width: "4.5rem",
    },
    {
      name: t("columns.company"),
      selector: (row) => row?.company,
      sortable: true,
      wrap: true,
      width: "9rem",
    },
    {
      name: t("columns.bankInfo"),
      cell: (row) => (
        <div>
          <span className="font-bold">{row?.shortName || "N/A"}</span>
          <br />
          <span className="">{row?.bankName}</span>
          <br />

          <span className="">({row?.accountNo})</span>
        </div>
      ),
      sortable: true,
      wrap: true,
      width: "9rem",
    },
    // {
    //   name: 'Opening Balance',
    //   selector: (row) => row?.openingBalance,
    //   sortable: true,
    //   wrap: true,
    //   width: '9.5rem',
    // },
    {
      name: t("columns.balance"),
      selector: (row) => row?.partyCurrentBalance,
      sortable: true,
      wrap: true,
      width: "9.5rem",
    },
    {
      name: t("columns.accountType"),
      selector: (row) => row?.bankaAccountType,
      sortable: true,
      wrap: true,
      width: "9.5rem",
    },
    {
      name: t("columns.branch"),
      selector: (row) => row?.bankBranch || "N/A",
      sortable: true,
      wrap: true,
    },
    {
      name: t("columns.accountHolder"),
      selector: (row) => row?.accountHolder,
      sortable: true,
      wrap: true,
      width: "10rem",
    },
    {
      name: t("columns.routingNo"),
      selector: (row) => row?.routingNo || "N/A",
      sortable: true,
      wrap: true,
      width: "8rem",
    },

    {
      name: t("columns.isCash"),
      selector: (row) => row.isCash,
      sortable: true,
      wrap: true,
      width: "9.5rem",
      cell: (row) => (
        <>
          <span>
            {row.isCash?.toLowerCase() === "yes" ? t("cash") : t("notCash")}
          </span>
        </>
      ),
    },
    {
      name: t("columns.isMobileBanking"),
      selector: (row) => row.isMobileBanking,
      sortable: true,
      wrap: true,
      width: "9.5rem",
      cell: (row) => (
        <>
          <span>
            {row.isMobileBanking?.toLowerCase() === "yes"
              ? t("mobileBanking")
              : t("notMobileBanking")}
          </span>
        </>
      ),
    },
    {
      name: t("columns.phone"),
      selector: (row) => row?.contactNo,
      sortable: true,
      wrap: true,
    },
    {
      name: t("columns.address"),
      selector: (row) => row?.bankAddress || "N/A",
      sortable: true,
      wrap: true,
    },
    {
      name: t("columns.note"),
      selector: (row) => row?.note,
      sortable: true,
      wrap: true,
    },
    {
      name: t("columns.createdBy"),
      cell: (row) => (
        <div>
          <span className="text-purple-700 dark:text-purple-400">
            {row?.crBy}
          </span>
        </div>
      ),
      sortable: true,
      wrap: true,
      width: "9rem",
    },
    {
      name: t("columns.status"),
      selector: (row) => row?.status,
      cell: (row) => {
        //  banklist details
        const [details, setDetails] = useState(null);

        // Get details
        async function getOne(id) {
          try {
            const data = await new BankListService().getOne(id);
            setDetails(data);
          } catch (err) {
            console.log(err);
          }
        }

        return (
          <Renderer
            permissions={[permissions.bankList.approved]}
            status={row?.status?.status}
          >
            <UpdateBankListStatus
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
      name: t("columns.action"),
      selector: (row) => row?.action, // Action is id
      cell: (row) => {
        const [details, setDetails] = useState(null);

        const { id } = row;

        async function getOne(id) {
          try {
            const data = await new BankListService().getOne(id);
            setDetails(data);
          } catch (err) {
            console.log(err);
          }
        }

        // EffectModal is for showing details
        return (
          <div className="flex space-x-3 rtl:space-x-reverse">
            <Renderer permissions={[permissions.bankList.read]}>
              <EffectModal
                title={t("details.title")}
                label={t("actions.details")}
                className="max-w-4xl"
                labelClass="btn-success"
                onOpen={() => getOne(id)}
              >
                <BankListDetails details={details} />
              </EffectModal>
            </Renderer>
            <Renderer permissions={[permissions.bankList.update]}>
              <UpdateBankListModal
                onOpen={() => getOne(id)}
                details={details}
                onSuccess={getAll}
              />
            </Renderer>
            <Renderer permissions={[permissions.bankList.delete]}>
              <DeleteBankListDialog id={id} onSuccess={getAll} name={""} />
            </Renderer>
          </div>
        );
      },
    },
  ]?.map((item) => ({ ...item, center: true }));

  const columns = useMemo(() => COLUMNS, [i18n.resolvedLanguage]);

  // banklist list
  const [banklists, setBankLists] = useState([]);

  console.log("banklists", banklists);

  const [getLoading, setGetLoading] = useState(false);

  const { darkMode } = useSelector((state) => state.layout);

  const [isDarkMode, setIsDarkMode] = useState(false);
  const dispatch = useDispatch();

  //  Call init theme like this
  initTheme();

  // Supplementary form states
  const [companies, setCompanies] = useState([]);

  async function getAll(
    filterBankName,
    filterBankBranch,
    filterAccountType,
    filterAccountNo,
    filterStatus,
  ) {
    setGetLoading(true);
    try {
      const data = await new BankListService().getAll(
        filterBankName,
        filterBankBranch,
        filterAccountType,
        filterAccountNo,
        filterStatus,
      );
      setBankLists(data);
    } catch (err) {
      console.log(err);
    }
    setGetLoading(false);
  }

  // Helper data
  async function getSupplements() {
    try {
      const comData = await new CompanyService().getAll();

      const coms = comData?.map((com) => ({
        label: (i18n.resolvedLanguage === "bn" ? com?.nameBn : com?.nameEn) || com?.nameEn,
        value: com?.id,
      }));

      setCompanies(coms);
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
      banklists?.map((bank) => ({
        ...bank,
        company: (i18n.resolvedLanguage === "bn" ? bank?.company?.nameBn : bank?.company?.nameEn) || bank?.company?.nameEn,
        action: bank?.id,
        status: {
          id: bank?.id,
          status: bank?.status,
        },
      })),
    [banklists, i18n.resolvedLanguage],
  );

  // Form state
  const [bankName, setBankName] = useState("");
  const [bankBranch, setBankBranch] = useState("");
  const [accountHolder, setAccountHolder] = useState("");
  const [accountNo, setAccountNo] = useState("");
  const [routingNo, setRoutingNo] = useState("");
  const [isMobileBanking, setIsMobileBanking] = useState(false);
  const [isCash, setIsCash] = useState(false);
  const [contactNo, setContactNo] = useState("");
  const [bankAddress, setBankAddress] = useState("");
  const [openingBalance, setOpeningBalance] = useState("");
  const [bankaAccountType, setBankaAccountType] = useState("");
  const [companyId, setCompanyId] = useState("");
  const [shortName, setShortName] = useState("");
  const [crBy, setCrBy] = useState("");
  const [note, setNote] = useState("");
  const [status, setStatus] = useState("");

  // Filtering state
  const [filterBankName, setFilterBankName] = useState("");
  const [filterBankBranch, setFilterBankBranch] = useState("");
  const [filterAccountType, setFilterAccountType] = useState("");
  const [filterAccountNo, setFilterAccountNo] = useState("");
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
      payload.append("bankName", bankName);
      payload.append("bankBranch", bankBranch);
      payload.append("accountHolder", accountHolder);
      payload.append("accountNo", accountNo);
      payload.append("routingNo", routingNo);
      payload.append("isMobileBanking", isMobileBanking ? "Yes" : "No");
      payload.append("isCash", isCash ? "Yes" : "No");
      payload.append("contactNo", contactNo);
      payload.append("bankAddress", bankAddress);
      payload.append("openingBalance", openingBalance);
      payload.append("bankaAccountType", bankaAccountType);
      payload.append("companyId", companyId);
      payload.append("shortName", shortName);
      payload.append("crBy", crBy);
      payload.append("note", note);
      payload.append("status", status);

      if (!isMobileBanking) {
        payload.append("bankBranch", bankBranch);
        payload.append("routingNo", routingNo);
        payload.append("bankAddress", bankAddress);
        payload.append("shortName", shortName);
      }

      await new BankListService().create(payload);

      const msg = t("messages.added");
      setSuccess(msg);
      await getAll();
      setShowCreateModal(false);
      toast.success(msg);

      setBankName("");
      setBankBranch("");
      setAccountHolder("");
      setAccountNo("");
      setRoutingNo("");
      setIsMobileBanking(false);
      setContactNo("");
      setBankAddress("");
      setOpeningBalance("");
      setBankaAccountType("");
      setCompanyId("");
      setShortName("");
      setCrBy("");
      setNote("");
      setStatus("");
    } catch (err) {
      console.log(err);
      setError(t("messages.error"));
      setValMsgs(err?.response?.data?.errors);
    }
    setLoading(false);
  }

  const handleResetFilters = () => {
    // Clear all filter states
    setFilterBankName("");
    setFilterBankBranch("");
    setFilterAccountType("");
    setFilterAccountNo("");
    setFilterStatus("");
  };

  return (
    <div>
      <h4>{t("searchTitle")}</h4>
      <div className="my-4 grid grid-cols-1 gap-2 rounded-xl border-[1px] border-primary-500 p-4 shadow-neutral-400 md:grid-cols-5">
        <Textinput
          label={t("fields.bankName")}
          type="text"
          placeholder={t("fields.bankName")}
          value={filterBankName}
          onChange={(e) => setFilterBankName(e.target.value)}
        />
        <Textinput
          label={t("fields.bankBranch")}
          type="text"
          placeholder={t("fields.bankBranch")}
          value={filterBankBranch}
          onChange={(e) => setFilterBankBranch(e.target.value)}
        />
        <Select
          label={t("fields.accountType")}
          placeholder={t("actions.selectOption")}
          value={filterAccountType}
          onChange={(e) => setFilterAccountType(e.target.value)}
          options={accountTypeOptions}
        />
        <Textinput
          label={t("fields.accountNumber")}
          type="text"
          placeholder={t("fields.accountNumber")}
          value={filterAccountNo}
          onChange={(e) => setFilterAccountNo(e.target.value)}
        />
        <Select
          label={t("fields.status")}
          placeholder={t("actions.selectOption")}
          value={filterStatus}
          onChange={(e) => setFilterStatus(e.target.value)}
          options={statusOptions}
          className=""
        />

        <div className="mt-2 flex flex-wrap items-end gap-2">
          <Button
            className="btn-sm flex items-center justify-center gap-2 rounded-lg bg-gradient-to-br from-purple-600 to-blue-500 px-5 py-2 text-sm font-medium text-white transition-all duration-150 hover:bg-gradient-to-bl focus:outline-none focus:ring-4 focus:ring-blue-300 dark:focus:ring-blue-800"
            isLoading={getLoading}
            disabled={getLoading}
            onClick={() =>
              getAll(
                filterBankName,
                filterBankBranch,
                filterAccountType,
                filterAccountNo,
                filterStatus,
              )
            }
          >
            {t("actions.search")}
          </Button>
          {/* Reset Button */}
          <Button
            className="btn-sm flex items-center justify-center gap-2 rounded-lg bg-gradient-to-r from-purple-500 via-purple-600 to-purple-700 px-5 py-2 text-sm font-medium text-white transition-all duration-150 hover:bg-gradient-to-br focus:outline-none focus:ring-4 focus:ring-purple-300 dark:focus:ring-purple-800"
            onClick={handleResetFilters}
          >
            <FiRotateCw className="text-base" />
            {t("actions.reset")}
          </Button>
        </div>
      </div>
      <div className="my-2 flex justify-end gap-4">
        <Renderer permissions={[permissions.bankList.print]}>
          <Link
            //to='/_print/banklp'
            to={new QSURL("/_print/banklp")
              .append("filterBankName", filterBankName)
              .append("filterBankBranch", filterBankBranch)
              .append("filterAccountType", filterAccountType)
              .append("filterAccountNo", filterAccountNo)
              .append("filterStatus", filterStatus)
              .get()}
          >
            <Button
              text={t("actions.print")}
              icon={"heroicons:printer"}
              className="btn-sm bg-success-600"
              textColor="text-black"
            />
          </Link>
        </Renderer>
        <Renderer permissions={[permissions.bankList.create]}>
          <Modal
            title={t("addTitle")}
            label={t("addTitle")}
            className="max-w-5xl"
            themeClass="bg-primary-500"
            activeModal={showCreateModal}
            setActiveModal={() => setShowCreateModal(true)}
            onClose={() => setShowCreateModal(false)}
          >
            <form
              className="text-base text-slate-600 dark:text-slate-300"
              onSubmit={handleCreate}
            >
              <div className="grid grid-cols-1 items-center gap-4 sm:grid-cols-2">
                <Select
                  placeholder={t("actions.selectOption")}
                  className="whitespace-nowrap text-xs"
                  classNamePrefix="select"
                  label={t("fields.company")}
                  placeholder={t("fields.company")}
                  options={companies}
                  value={companyId}
                  onChange={(e) => setCompanyId(e.target.value)}
                  required
                />
                <div className="flex flex-col gap-1">
                  <Checkbox
                    label={t("fields.isMobileBanking")}
                    type="checkbox"
                    value={isMobileBanking}
                    onChange={() => setIsMobileBanking(!isMobileBanking)}
                    activeClass="outline-1 outline-primary-500 bg-primary-500"
                  />
                  <Checkbox
                    label={t("fields.isCash")}
                    type="checkbox"
                    value={isCash}
                    onChange={() => setIsCash(!isCash)}
                    activeClass="outline-1 outline-primary-500 bg-primary-500"
                  />
                </div>
              </div>
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div className="">
                  <Textinput
                    label={t("fields.bankMobileName")}
                    placeholder={t("placeholders.bankMobileName")}
                    type="text"
                    value={bankName}
                    onChange={(e) => setBankName(e.target.value)}
                    required
                  />
                <Select
                  placeholder={t("actions.selectOption")}
                    label={t("fields.accountType")}
                    placeholder={t("fields.accountType")}
                    options={accountTypeOptions}
                    value={bankaAccountType}
                    onChange={(e) => setBankaAccountType(e.target.value)}
                  />
                  <Textinput
                    label={t("fields.openingBalance")}
                    placeholder={t("placeholders.openingBalance")}
                    type="text"
                    value={openingBalance}
                    onChange={(e) => setOpeningBalance(e.target.value)}
                  />
                  {!isMobileBanking && (
                    <>
                      <Textinput
                        label={t("fields.shortName")}
                        placeholder={t("placeholders.shortName")}
                        type="text"
                        value={shortName}
                        onChange={(e) => setShortName(e.target.value)}
                        // required
                      />
                      <Textinput
                        label={t("fields.bankBranch")}
                        placeholder={t("placeholders.bankBranch")}
                        type="text"
                        value={bankBranch}
                        onChange={(e) => setBankBranch(e.target.value)}
                        //required
                      />
                      <Textinput
                        label={t("fields.bankAddress")}
                        placeholder={t("placeholders.bankAddress")}
                        type="text"
                        value={bankAddress}
                        onChange={(e) => setBankAddress(e.target.value)}
                        // required
                      />
                      <Textinput
                        label={t("fields.routingNo")}
                        placeholder={t("placeholders.routingNo")}
                        type="text"
                        value={routingNo}
                        onChange={(e) => setRoutingNo(e.target.value)}
                        // required
                      />
                    </>
                  )}
                </div>
                <div className="">
                  <Textinput
                    label={t("fields.accountHolder")}
                    placeholder={t("placeholders.accountHolder")}
                    type="text"
                    value={accountHolder}
                    onChange={(e) => setAccountHolder(e.target.value)}
                    required
                  />
                  <Textinput
                    label={t("fields.accountMobileNo")}
                    placeholder={t("placeholders.accountNo")}
                    type="text"
                    value={accountNo}
                    onChange={(e) => setAccountNo(e.target.value)}
                    required
                  />

                  <Textinput
                    label={t("fields.contactNo")}
                    placeholder={t("placeholders.contactNo")}
                    type="text"
                    value={contactNo}
                    onChange={(e) => setContactNo(e.target.value)}
                    required
                  />
                  <Textarea
                    label={t("fields.note")}
                    placeholder={t("placeholders.note")}
                    value={note}
                    onChange={(e) => setNote(e.target.value)}
                  />
                </div>
              </div>
              {success ? (
                <Alert label={success} className="alert-success my-2" />
              ) : null}
              {error ? (
                <Alert label={error} className="alert-danger my-2" />
              ) : null}

              <div className="flex justify-end">
                <Button
                  className="btn-primary my-2"
                  type="submit"
                  isLoading={loading}
                >
                  {t("actions.create")}
                </Button>
              </div>
            </form>
          </Modal>
        </Renderer>
      </div>
      {getLoading ? (
        <Loading />
      ) : (
        <Card>
          <ExportCSV data={banklists} />

          <DataTable
            // Must use the name solarzied
            theme={darkMode ? "solarized" : "default"}
            title={t("manageTitle")}
            columns={columns}
            // These two lines for fixed header and scroll size

            fixedHeader
            fixedHeaderScrollHeight="800px"
            data={data}
            // custom styles, imported above
            customStyles={customStyles}
            pagination
            paginationRowsPerPageOptions={[25, 50, 75, 100]}
            paginationPerPage={25}
          />
        </Card>
      )}
    </div>
  );
};
export default BankListIndex;
