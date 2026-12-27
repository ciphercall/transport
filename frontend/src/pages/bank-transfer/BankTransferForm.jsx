import React, { useEffect, useState } from "react";
import Select from "@/components/ui/Select";
import Textinput from "@/components/ui/Textinput";
import Fileinput from "@/components/ui/Fileinput";
import Textarea from "@/components/ui/Textarea";
import Button from "@/components/ui/Button";
import Card from "@/components/ui/Card";
import Icon from "@/components/ui/Icon";
import { toast } from "react-toastify";
import { Link, useNavigate } from "react-router-dom";
import Alert from "@/components/ui/Alert";
import Checkbox from "@/components/ui/Checkbox";
import CompanyService from "@/services/CompanyService";
import SectorService, { sectorLabel } from "@/services/SectorService";
import BankListService from "@/services/BankListService";
import Select2 from "react-select";
import { DataTable } from "primereact/datatable";
import { Column } from "primereact/column";
import { IoStopwatchOutline } from "react-icons/io5";
import { InputSwitch } from "primereact/inputswitch";
import BankTransferInfoService from "@/services/BankTransferInfoService";
import AccountLedgerNameService from "@/services/AccountLedgerNameService";

// Redux
import { handleSidebarCollapsed } from "@/store/layout";
import { useDispatch } from "react-redux";
import { useTranslation } from "react-i18next";

const BankTransferForm = () => {
  const { t, i18n } = useTranslation("translation", { keyPrefix: "bankTransferPage" });
  const transferPurposeOptions = ["Salary", "Personal"].map((value) => ({ value, label: t(`purposes.${value}`) }));
  const transferModeOptions = ["Cash", "Online Banking", "Online Transfer", "Mobile Banking", "Pay Order", "Check", "DD", "TT"].map((value) => ({ value, label: t(`transferModes.${value}`) }));
  const transferTypeOptions = ["Salary Transfer", "Fee Payment", "Interbank Transfer"].map((value) => ({ value, label: t(`transferTypes.${value}`) }));
  const [payloadData, setPayloadData] = useState([]);
  // Supplementary form states
  const [companies, setCompanies] = useState([]);
  const [sectors, setSectors] = useState([]);
  const [banks, setBanks] = useState([]);
  const [banklists, setBankLists] = useState([]);
  const [heads, setHeads] = useState([]);

  // Form state
  const [btrId, setBtrId] = useState("");
  const [companyId, setCompanyId] = useState("");
  const [sectorId, setSectorId] = useState("");
  const [headId, setHeadId] = useState("");
  const [transactionId, setTransactionId] = useState("");
  const [bankIdFrom, setBankIdFrom] = useState("");
  const [bankIdTo, setBankIdTo] = useState("");
  const [transactionDate, setTransactionDate] = useState("");
  const [transferType, setTransferType] = useState("");
  const [trPurpose, setTrPurpose] = useState("");
  const [modeOfTransfer, setModeOfTransfer] = useState("");
  const [amount, setAmount] = useState("");
  const [chequeNo, setChequeNo] = useState("");
  const [chequeDate, setChequeDate] = useState("");
  const [note, setNote] = useState("");
  const [entryBy, setEntryBy] = useState("");
  const [appBy, setAppBy] = useState("");
  const [status, setStatus] = useState("");
  const [toBankBalance, setToBankBalance] = useState(0);
  const [fromBankBalance, setFromBankBalance] = useState(0);
  const [bankToOptions, setBankToOptions] = useState("");
  const [transferId, setTransferId] = useState("");

  // UX
  const [success, setSuccess] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const [valMsgs, setValMsgs] = useState({});

  const [isDarkMode, setIsDarkMode] = useState(false);
  const dispatch = useDispatch();

  const navigate = useNavigate();

  useEffect(() => {}, []);

  const handlePrev = () => {
    setStepNumber(stepNumber - 1);
  };

  console.log("from Bank ID:", bankIdFrom);

  // Helper data
  async function getSupplements() {
    try {
      const comData = await new CompanyService().getAll();
      const secData = await new SectorService().getSecList();
      const bankData = await new BankListService().getBankList();
      const bankListData = await new BankListService().getBankList();
      const headData = await new AccountLedgerNameService().getAll();

      console.log("companyId", companyId);
      console.log("comData", comData);
      console.log("secData", secData);
      console.log("Bank Data:", bankData);
      console.log("Bank list", bankListData);

      const coms = comData?.map((com) => ({
        label: (i18n.resolvedLanguage === "bn" ? com?.nameBn : com?.nameEn) || com?.nameEn,
        value: com?.id,
      }));

      const secs = secData?.map((sec) => ({
        // `Name (code)` — sectorCode is read-only (HRM sync).
        label: `${sectorLabel(sec)} (${
          !!Number(sec?.isSalesPoint) ? "SalesPoint" : "Not SalesPoint"
        })`,
        value: sec?.id,
        code: sec?.sectorCode ?? "",
      }));

      const bans = bankData?.map((ban) => ({
        label: ban?.bankName,
        value: ban?.id,
        // comId: ban?.company?.id,
      }));

      const banls = bankListData?.map((banl) => ({
        label: banl?.bankName,
        value: banl?.id,
        // comFId: banl?.company?.id,
      }));

      const ahds = headData?.map((ahd) => ({
        label: ahd?.name,
        value: ahd?.id,
      }));

      setCompanies(coms);
      setSectors(secs);
      setBanks(bans);
      setBankLists(banls);
      setHeads(ahds);
    } catch (err) {
      console.log(err);
    }
  }

  useEffect(() => {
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

  console.log("bankss updateddd", banks);

  //
  useEffect(() => {
    // Fetch the next BTR ID when the component loads
    const fetchNextBtrId = async () => {
      try {
        const nextBtrId =
          await new BankTransferInfoService().autoGenerateNextBtrId();
        if (nextBtrId) {
          setBtrId(nextBtrId);
        }
      } catch (error) {
        console.error("Error fetching next BTR ID:", error);
      }
    };

    fetchNextBtrId();
  }, []); // Runs once on component mount

  //
  const handleCreate = async (e) => {
    e.preventDefault();

    setLoading(true);

    try {
      setSuccess("");
      setError("");
      setValMsgs({});

      const payload = payloadData.map((transfer) => ({
        bankTransferId: transfer.bankTransferId,
        company: transfer.company,
        sector: transfer.sector,
        head: transfer.head,
        transactionId: transfer.transactionId || null,
        fromBankId: transfer.fromBankId,
        toBankId: transfer.toBankId,
        transactionDate: transfer.transactionDate,
        transferType: transfer.transferType || null,
        transferPurpose: transfer.transferPurpose || null,
        transferMode: transfer.transferMode || null,
        amount: transfer.amount,
        chequeNo: transfer.chequeNo || null,
        chequeDate: transfer.chequeDate || null,
        note: transfer.note || null,
      }));

      const response = await new BankTransferInfoService().create(payload);

      console.log("Data after create:", response);

      setSuccess(t("messages.created"));
      toast.success(t("messages.created"));
      navigate("/bt-infos");

      resetFormFields();
    } catch (err) {
      console.error(err);
      setError(t("messages.error"));
      setValMsgs(err?.response?.data?.errors || {});
    }

    setLoading(false);
  };

  const resetFormFields = () => {
    setCompanyId("");
    setSectorId("");
    setHeadId("");
    setTransactionId("");
    setBankIdFrom("");
    setBankIdTo("");
    setTransactionDate("");
    setTransferType("");
    setTrPurpose("");
    setModeOfTransfer("");
    setAmount("");
    setChequeDate("");
    setChequeNo("");
    setNote("");
    setEntryBy("");
    setAppBy("");
    setToBankBalance("");
    setFromBankBalance("");
    setBankToOptions("");
    setTransferId("");
    setStatus("");
  };

  //latest
  // Initialize products state with the array provided
  const [products, setProducts] = useState([
    {
      sl: 1,
      fromBank: "",
      toBank: "",
      transferPurpose: "",
      transferMode: "",
      transferDate: "",
      chequeNo: "",
      chequeDate: "",
      transactionId: "",
      amount: "",
    },
  ]);

  const removeProduct = (productId) => {
    setPayloadData(payloadData.filter((product) => product.sl !== productId));
  };

  //without company validation
  useEffect(() => {
    const filtered = banklists?.filter(
      (c) => c?.value !== parseInt(bankIdFrom),
    );
    setBankToOptions(filtered);

    console.log("Filtered Banks:", filtered);
  }, [banklists, bankIdFrom]);

  function calculateUpdatedBtrId(btrId) {
    // Extract the prefix (non-numeric part)
    const prefix = btrId.match(/[^\d]+/)[0]; // Extract non-numeric part (e.g., "BTR")

    // Extract the numeric part and convert it to a number
    const numberPart = parseInt(btrId.match(/\d+$/)[0], 10);

    // Increment the numeric part by 1
    const updatedNumber = numberPart + 1;

    // Return the updated ID
    return prefix + updatedNumber;
  }

  function calculateMinusUpdatedBtrId(btrId) {
    // Extract the prefix (non-numeric part)
    const prefix = btrId.match(/[^\d]+/)[0]; // Extract non-numeric part (e.g., "BTR")

    // Extract the numeric part and convert it to a number
    const numberPart = parseInt(btrId.match(/\d+$/)[0], 10);

    // Increment the numeric part by 1
    const updatedNumber = numberPart - 1;

    // Return the updated ID
    return prefix + updatedNumber;
  }

  const handleAddTransferData = () => {
    const test = calculateUpdatedBtrId(btrId);
    setBtrId(test);
    const newTransfer = {
      sl: payloadData.length + 1,
      bankTransferId: calculateMinusUpdatedBtrId(test),
      company: companyId,
      sector: sectorId,
      head: headId,
      transferId,
      fromBank: banks.find((bank) => bank.value === parseInt(bankIdFrom))
        ?.label,
      fromBankId: bankIdFrom,
      toBank: banks.find((bank) => bank.value === parseInt(bankIdTo))?.label,
      toBankId: bankIdTo,
      fromBankBalance,
      toBankBalance,
      transferPurpose: trPurpose,
      transferMode: modeOfTransfer,
      transferType: transferType,
      note,
      transactionDate: transactionDate,
      chequeNo: chequeNo,
      chequeDate: chequeDate,
      transactionId: transactionId,
      amount: Number(amount),
    };

    console.log("neew data", newTransfer);

    setPayloadData([...payloadData, newTransfer]);

    // Append the newTransfer object to the existing payloadData array
    resetFormFields();
  };

  console.log("payload", payloadData);

  return (
    <>
      <div className="my-2 flex justify-end gap-4">
        <Link to="/bt-infos">
          <Button
            text={t("actions.goBack")}
            icon="heroicons:arrow-left"
            className="btn-sm bg-primary-500"
          />
        </Link>
      </div>
      <Card title={t("create.title")} >
        <form onSubmit={handleCreate}>
          <div className="flex flex-col items-start gap-4 lg:flex-row">
            <div className="flex w-full flex-col gap-1 lg:w-[75%]">
              <div className="flex flex-col rounded-lg border border-gray-400 p-5 dark:border-blue-500">
                <div className="flex w-full items-start gap-6">
                  <div>
                    <label className="form-label mb-0">{t("create.fields.btrId")}</label>
                    <input
                      type="text"
                      value={btrId}
                      disabled={true}
                      placeholder={t("create.fields.btrId")}
                      className="w-32 rounded-md border border-gray-300 bg-gray-800 p-2 text-white disabled:cursor-not-allowed disabled:bg-gray-700 disabled:opacity-50"
                    />
                  </div>
                  <div>
                    <label className="form-label mb-0">{t("create.fields.transferDate")}</label>
                    <Textinput
                      // label="Transfer Date"
                      placeholder={t("create.fields.transferDate")}
                      type="date"
                      value={transactionDate}
                      onChange={(e) => setTransactionDate(e.target.value)}
                    />
                  </div>
                  <div className="flex-1">
                    <label className="form-label mb-0">{t("create.fields.fromBank")}</label>
                    <Select
                      placeholder={t("create.placeholders.fromBank")}
                      options={banklists}
                      value={bankIdFrom || ""}
                      onChange={(e) => {
                        console.log("Selected Bank:", e.target.value);
                        setBankIdFrom(e.target.value);
                      }}
                    />
                  </div>

                  <div className="max-w-20">
                    <label className="form-label mb-0">{t("create.fields.balance")}</label>
                    <Textinput
                      disabled={true}
                      placeholder={t("create.placeholders.balance")}
                      type="text"
                      value={fromBankBalance}
                      // onChange={(e) => setFromBankBalance(e.target.value)}
                    />
                  </div>
                  {/* <div className='flex-1'>
                    <label className='form-label mb-0'>Company</label>
                    <Select
                      className='whitespace-nowrap text-xs'
                      classNamePrefix='select'
                      placeholder='Company'
                      options={companies}
                      value={companyId}
                      onChange={(e) => setCompanyId(e.target.value)}
                      // required
                    />
                  </div> */}

                  {/* <div className='flex-1'>
                    <label className='form-label mb-0'>Sector</label>

                    <Select
                      placeholder='Select Sector'
                      options={sectors}
                      value={sectorId || ''} // Default to placeholder if no value
                      onChange={(e) => {
                        console.log('Selected Sector:', e.target.value);
                        setSectorId(e.target.value); // Update the sectorId state
                      }}
                    />
                  </div> */}
                </div>
                <div className="flex items-start gap-6">
                  {/* <div className='flex-1'>
                    <label className='form-label mb-0'>Head</label>

                    <Select
                      placeholder='Select Head'
                      options={heads}
                      value={headId || ''} // Default to placeholder if no value
                      onChange={(e) => {
                        console.log('Selected Head:', e.target.value);
                        setHeadId(e.target.value); // Update the headId state
                      }}
                    />
                  </div> */}

                  <div className="flex-1">
                    <label className="form-label mb-0">{t("create.fields.toBank")}</label>

                    <Select
                      placeholder={t("create.placeholders.toBank")}
                      options={bankToOptions} // Ensure this is an array of { label, value }
                      value={bankIdTo || ""} // Use bankIdTo directly or default to an empty string
                      onChange={(e) => {
                        console.log("Selected Bank:", e.target.value);
                        setBankIdTo(e.target.value); // Update the state with the selected value
                      }}
                    />
                  </div>
                  <div className="max-w-20">
                    <label className="form-label mb-0">{t("create.fields.balance")}</label>
                    <Textinput
                      disabled={true}
                      placeholder={t("create.placeholders.balance")}
                      type="text"
                      value={toBankBalance}
                      // onChange={(e) => setToBankBalance(e.target.value)}
                    />
                  </div>
                  <div className="flex-1">
                    <label className="form-label mb-0">{t("create.fields.transferPurpose")}</label>
                    <Select
                      placeholder={t("create.placeholders.transferPurpose")}
                      options={transferPurposeOptions}
                      value={trPurpose}
                      onChange={(e) => setTrPurpose(e.target.value)}
                    />
                  </div>
                </div>
                <div className="flex w-full items-start gap-2">
                  <div className="flex-1">
                    <label className="form-label mb-0">{t("create.fields.transferMode")}</label>
                    <Select
                      // label="Transfer Mode"
                      placeholder={t("create.placeholders.transferMode")}
                      options={transferModeOptions}
                      value={modeOfTransfer}
                      onChange={(e) => {
                        setModeOfTransfer(e.target.value);
                      }}
                    />
                  </div>

                  <div className="flex-1">
                    <label className="form-label mb-0">{t("create.fields.transferType")}</label>
                    <Select
                      // label="Transfer Type"
                      placeholder={t("create.placeholders.transferType")}
                      options={transferTypeOptions}
                      value={transferType}
                      onChange={(e) => setTransferType(e.target.value)}
                    />
                  </div>
                  <div className="flex-1">
                    <label className="form-label mb-0">{t("create.fields.note")}</label>
                    <Textarea
                      // label="Note"
                      placeholder={t("create.placeholders.note")}
                      row={2}
                      type="text"
                      value={note}
                      onChange={(e) => setNote(e.target.value)}
                      className=""
                    />
                  </div>
                </div>

                <div className="flex w-full items-center gap-4">
                  <div className="grid flex-1 grid-cols-2 items-start justify-center gap-6 rounded border border-gray-300 p-3 lg:grid-cols-4">
                    {/* Render specific inputs based on the modeOfTransfer */}
                    {modeOfTransfer !== "Cash" && (
                      <>
                        {modeOfTransfer === "Check" ? (
                          <>
                            {/* Check-specific inputs */}
                            <Textinput
                              label={t("create.fields.chequeNo")}
                              placeholder={t("create.placeholders.chequeNo")}
                              type="text"
                              value={chequeNo}
                              onChange={(e) => setChequeNo(e.target.value)}
                            />
                            <Textinput
                              label={t("create.fields.chequeDate")}
                              placeholder={t("create.placeholders.chequeDate")}
                              type="date"
                              value={chequeDate}
                              onChange={(e) => setChequeDate(e.target.value)}
                            />
                          </>
                        ) : (
                          /* Transaction-specific input */
                          <Textinput
                            label={t("create.fields.transactionId")}
                            placeholder={t("create.placeholders.transactionId")}
                            type="text"
                            value={transactionId}
                            onChange={(e) => setTransactionId(e.target.value)}
                          />
                        )}
                      </>
                    )}
                    {/* Common input for Amount */}
                    <Textinput
                      label={t("create.fields.amount")}
                      placeholder={t("create.placeholders.amount")}
                      type="number"
                      value={amount}
                      onChange={(e) => setAmount(e.target.value)}
                    />
                  </div>
                  {/* <div className="flex justify-center items-center h-full"> */}
                  <button
                    type="button"
                    onClick={handleAddTransferData}
                    className="rounded bg-blue-500 px-6 py-1.5 text-sm font-medium text-white hover:bg-blue-600"
                  >
                    {t("actions.addItem")}
                  </button>
                  {/* </div> */}
                </div>
              </div>
              <DataTable
                value={payloadData}
                showGridlines
                tableStyle={{ minWidth: "50rem" }}
                size="small"
                className="mt-4 border dark:border-gray-500"
              >
                <Column
                  field="sl"
                  header={t("create.columns.sl")}
                  headerClassName="dark:bg-transparent dark:text-white"
                  className="border dark:border-gray-500 dark:bg-secondary-800 dark:text-white"
                ></Column>
                <Column
                  field="fromBank"
                  header={t("create.columns.fromBank")}
                  headerClassName="dark:bg-transparent dark:text-white"
                  className="border dark:border-gray-500 dark:bg-secondary-800 dark:text-white"
                ></Column>
                <Column
                  field="toBank"
                  header={t("create.columns.toBank")}
                  headerClassName="dark:bg-transparent dark:text-white"
                  className="border dark:border-gray-500 dark:bg-secondary-800 dark:text-white"
                ></Column>
                <Column
                  field="transferPurpose"
                  header={t("create.columns.purpose")}
                  headerClassName="dark:bg-transparent dark:text-white"
                  className="border dark:border-gray-500 dark:bg-secondary-800 dark:text-white"
                ></Column>
                <Column
                  field="transferMode"
                  header={t("create.columns.mode")}
                  headerClassName="dark:bg-transparent dark:text-white"
                  className="border dark:border-gray-500 dark:bg-secondary-800 dark:text-white"
                ></Column>
                <Column
                  field="transactionDate"
                  header={t("create.columns.date")}
                  headerClassName="dark:bg-transparent dark:text-white"
                  className="border dark:border-gray-500 dark:bg-secondary-800 dark:text-white"
                ></Column>
                <Column
                  field="checkInfo"
                  header={t("create.columns.chequeInfo")}
                  headerClassName="dark:bg-transparent dark:text-white"
                  className="border dark:border-gray-500 dark:bg-secondary-800 dark:text-white"
                  body={(rowData) => (
                    <span style={{ whiteSpace: "pre-wrap" }}>
                      {rowData.chequeNo}
                      {"\n"}
                      {rowData.chequeDate}
                    </span>
                  )}
                ></Column>

                <Column
                  field="transactionId"
                  header={t("create.columns.transactionId")}
                  headerClassName="dark:bg-transparent dark:text-white"
                  className="border dark:border-gray-500 dark:bg-secondary-800 dark:text-white"
                ></Column>
                <Column
                  field="amount"
                  header={t("create.columns.amount")}
                  headerClassName="dark:bg-transparent dark:text-white"
                  className="border dark:border-gray-500 dark:bg-secondary-800 dark:text-white"
                ></Column>
                <Column
                  header={t("create.columns.remove")}
                  body={(rowData) => (
                    <button
                      type="button"
                      onClick={() => removeProduct(rowData.sl)}
                      className="text-red-500 hover:text-red-700"
                    >
                      X
                    </button>
                  )}
                  headerClassName="dark:bg-transparent dark:text-white"
                  className="w-10 border text-center dark:border-gray-500 dark:bg-secondary-800 dark:text-white"
                />
              </DataTable>
              <div className="mt-1 flex justify-end">
                <Button
                  className="!rounded bg-blue-500 px-6 py-1.5 text-white hover:bg-blue-600"
                  type="submit"
                  isLoading={loading}
                >
                  {t("actions.create")}
                </Button>
              </div>
            </div>
            <div className="w-full rounded-lg border border-gray-400 p-3 py-5 shadow-xl dark:border-blue-500 lg:w-[25%]">
              <h5 className="">{t("create.history.title")}</h5>
              <ol className="relative mt-6 h-[calc(100vh-100px)] overflow-y-auto border-s border-gray-300 dark:border-gray-700">
                <li className="mb-6 ms-4">
                  <div className="absolute -start-1.5 mt-1.5 h-3 w-3 rounded-full border border-white bg-gray-300 dark:border-gray-900 dark:bg-gray-700"></div>
                  <div className="flex items-center justify-between gap-3">
                    <div>
                      <time className="mb-1 text-sm font-normal leading-none text-gray-500 dark:text-gray-500">
                        24 oct, 2024
                      </time>
                      <h3 className="text-sm font-semibold text-gray-900 dark:text-white">
                        {t("create.history.journalEntry")}
                      </h3>
                      <h3 className="mt-1 text-sm font-semibold text-blue-900 dark:text-white">
                        {t("create.history.makeJournal")}
                      </h3>
                      <p className="mt-1 text-sm font-normal text-gray-500 dark:text-gray-400">
                        {t("create.history.description")}
                      </p>
                    </div>
                    <p className="flex items-center gap-1 text-sm">
                      <IoStopwatchOutline /> 03:38:12
                    </p>
                  </div>
                </li>
                <li className="mb-6 ms-4">
                  <div className="absolute -start-1.5 mt-1.5 h-3 w-3 rounded-full border border-white bg-gray-300 dark:border-gray-900 dark:bg-gray-700"></div>
                  <div className="flex items-center justify-between gap-3">
                    <div>
                      <time className="mb-1 text-sm font-normal leading-none text-gray-500 dark:text-gray-500">
                        24 oct, 2024
                      </time>
                      <h3 className="text-sm font-semibold text-gray-900 dark:text-white">
                        {t("create.history.journalEntry")}
                      </h3>
                      <h3 className="mt-1 text-sm font-semibold text-blue-900 dark:text-white">
                        {t("create.history.makeJournal")}
                      </h3>
                      <p className="mt-1 text-sm font-normal text-gray-500 dark:text-gray-400">
                        {t("create.history.description")}
                      </p>
                    </div>
                    <p className="flex items-center gap-1 text-sm">
                      <IoStopwatchOutline /> 03:38:12
                    </p>
                  </div>
                </li>
                <li className="mb-6 ms-4">
                  <div className="absolute -start-1.5 mt-1.5 h-3 w-3 rounded-full border border-white bg-gray-300 dark:border-gray-900 dark:bg-gray-700"></div>
                  <div className="flex items-center justify-between gap-3">
                    <div>
                      <time className="mb-1 text-sm font-normal leading-none text-gray-500 dark:text-gray-500">
                        24 oct, 2024
                      </time>
                      <h3 className="text-sm font-semibold text-gray-900 dark:text-white">
                        {t("create.history.journalEntry")}
                      </h3>
                      <h3 className="mt-1 text-sm font-semibold text-blue-900 dark:text-white">
                        {t("create.history.makeJournal")}
                      </h3>
                      <p className="mt-1 text-sm font-normal text-gray-500 dark:text-gray-400">
                        {t("create.history.description")}
                      </p>
                    </div>
                    <p className="flex items-center gap-1 text-sm">
                      <IoStopwatchOutline /> 03:38:12
                    </p>
                  </div>
                </li>
                <li className="mb-6 ms-4">
                  <div className="absolute -start-1.5 mt-1.5 h-3 w-3 rounded-full border border-white bg-gray-300 dark:border-gray-900 dark:bg-gray-700"></div>
                  <div className="flex items-center justify-between gap-3">
                    <div>
                      <time className="mb-1 text-sm font-normal leading-none text-gray-500 dark:text-gray-500">
                        24 oct, 2024
                      </time>
                      <h3 className="text-sm font-semibold text-gray-900 dark:text-white">
                        {t("create.history.journalEntry")}
                      </h3>
                      <h3 className="mt-1 text-sm font-semibold text-blue-900 dark:text-white">
                        {t("create.history.makeJournal")}
                      </h3>
                      <p className="mt-1 text-sm font-normal text-gray-500 dark:text-gray-400">
                        {t("create.history.description")}
                      </p>
                    </div>
                    <p className="flex items-center gap-1 text-sm">
                      <IoStopwatchOutline /> 03:38:12
                    </p>
                  </div>
                </li>
                <li className="mb-6 ms-4">
                  <div className="absolute -start-1.5 mt-1.5 h-3 w-3 rounded-full border border-white bg-gray-300 dark:border-gray-900 dark:bg-gray-700"></div>
                  <div className="flex items-center justify-between gap-3">
                    <div>
                      <time className="mb-1 text-sm font-normal leading-none text-gray-500 dark:text-gray-500">
                        24 oct, 2024
                      </time>
                      <h3 className="text-sm font-semibold text-gray-900 dark:text-white">
                        {t("create.history.journalEntry")}
                      </h3>
                      <h3 className="mt-1 text-sm font-semibold text-blue-900 dark:text-white">
                        {t("create.history.makeJournal")}
                      </h3>
                      <p className="mt-1 text-sm font-normal text-gray-500 dark:text-gray-400">
                        {t("create.history.description")}
                      </p>
                    </div>
                    <p className="flex items-center gap-1 text-sm">
                      <IoStopwatchOutline /> 03:38:12
                    </p>
                  </div>
                </li>
              </ol>
            </div>
          </div>
        </form>
      </Card>
    </>
  );
};

export default BankTransferForm;
