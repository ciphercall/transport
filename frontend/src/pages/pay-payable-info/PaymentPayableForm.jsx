import React, { useEffect, useMemo, useState } from "react";
import Select from "@/components/ui/Select";
import Textinput from "@/components/ui/Textinput";
import Textarea from "@/components/ui/Textarea";
import Button from "@/components/ui/Button";
import Card from "@/components/ui/Card";
import { toast } from "react-toastify";
import { Link, useNavigate } from "react-router-dom";
import { IoStopwatchOutline } from "react-icons/io5";
import { DataTable } from "primereact/datatable";
import { Column } from "primereact/column";
import { v4 as uuidv4 } from "uuid"; // Import UUID
import CompanyService from "@/services/CompanyService";
import DealerService from "@/services/DealerService";
import BankListService from "@/services/BankListService";
import EmployeeService from "@/services/EmployeeService";
// Redux
import { handleSidebarCollapsed } from "@/store/layout";
import { useDispatch } from "react-redux";
import PaymentTypeService from "@/services/PaymentTypeService";
import PaymentPayableInfoService from "@/services/PaymentPayableInfoService";
import Select2 from "react-select";
import { useTranslation } from "react-i18next";

const PaymentPayableForm = () => {
  const { t } = useTranslation("translation", {
    keyPrefix: "paymentPayablePage",
  });
  // Supplementary form states
  const [companies, setCompanies] = useState([]);
  const [dealers, setDealers] = useState([]);
  const [banks, setBanks] = useState([]);
  const [employees, setEmployees] = useState([]);
  const [receiverOptions, setReceiverOptions] = useState([]);
  const [receiverOption, setReceiverOption] = useState([]);
  const [feedDealers, setFeedDealers] = useState([]);
  const [eggDealears, setEggDealears] = useState([]);

  // UX States
  const [success, setSuccess] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const [valMsgs, setValMsgs] = useState({});

  const [isDarkMode, setIsDarkMode] = useState(false);
  const dispatch = useDispatch();

  // Form Flow States
  const [flow, setFlow] = useState("");

  const [companyId, setCompanyId] = useState("");
  const [chartOfHeadId, setChartOfHeadId] = useState(1);
  const [paidDate, setPaidDate] = useState("");
  const [paidType, setPaidType] = useState("");
  const [paymentTypeOptions, setPaymentTypeOptions] = useState([]);
  const [paymentForOptions, setPaymentForOptions] = useState([]);
  const [paymentType, setPaymentType] = useState("");
  const [paymentMode, setPaymentMode] = useState("");
  const [paymentFor, setPaymentFor] = useState("");
  const [createdBy, setCrBy] = useState("");
  const [modifiedBy, setModifiedBy] = useState("");
  const [deletedBy, setDeleteBy] = useState("");
  const [appBy, setAppBy] = useState("");
  const [trxId, setTransactionId] = useState("");
  const [status, setStatus] = useState("");
  const [voucherNo, setVoucher] = useState("");
  const [receiver, setReceiver] = useState("");
  const [receiverType, setReceiverType] = useState("");
  const [invoiceType, setInvoiceType] = useState("");
  const [receivedTo, setReceivedTo] = useState("");
  const [checkNo, setCheckNo] = useState("");
  const [checkDate, setCheckDate] = useState("");
  const [ref, setRef] = useState("");
  const [amount, setAmount] = useState("");
  const [note, setNote] = useState("");
  const [invoices, setInvoices] = useState([]);
  const [payloadData, setPayloadData] = useState([]);
  const [bankLists, setBankLists] = useState([]);
  const [receiverBalance, setReceiverBalance] = useState(0);

  const navigate = useNavigate();

  console.log("payloadData", payloadData);
  console.log("paymentTypeOptions", paymentTypeOptions);
  // console.log('companyId', companyId);
  // console.log('paymentMode', paymentMode);

  // Helper data fetching
  async function getSupplements() {
    try {
      const comData = await new CompanyService().getAll();
      const dealerData = await new DealerService().getDealList();
      const eggDealerData = await new DealerService().getEggDealList();
      const feedDealerData = await new DealerService().getFeedDealList();
      const salesPersonData = await new EmployeeService().getSalesEmpList();
      const data = await new BankListService().getAll();
      const paymentType = await new PaymentTypeService().getAll();

      console.log("eggDealerData", eggDealerData);

      console.log("feedDealerData", feedDealerData);
      // console.log('Dealer Data:', dealerData);
      // console.log('Sales Person Data:', salesPersonData);
      // setPaymentType(data);
      const paymentForOptions = paymentType?.map((item) => ({
        label: item?.name,
        value: item?.id,
      }));

      setPaymentForOptions(paymentForOptions);

      setBankLists(data);
      console.log("banklists", data);

      const coms = comData?.map((com) => ({
        label: com?.nameEn,
        value: com?.id,
      }));

      const deals = dealerData?.map((del) => ({
        label: `${del?.tradeName} (${del?.dealerCode})`,
        value: del?.id,
      }));

      const eggDeals = eggDealerData?.map((del) => ({
        label: `${del?.tradeName} (${del?.dealerCode})`,
        value: del?.id,
      }));

      const feedDeals = feedDealerData?.map((del) => ({
        label: `${del?.tradeName} (${del?.dealerCode})`,
        value: del?.id,
      }));

      const salesPersons = salesPersonData?.map((ban) => ({
        label: ban?.employeeName,
        value: ban?.employeeId,
      }));

      setCompanies(coms);
      setEmployees(salesPersons);
      setDealers(deals);
      setEggDealears(eggDeals);
      setFeedDealers(feedDeals);
      // setBanks(bans);
    } catch (err) {
      console.log(err);
    }
  }

  // console.log('Receiver Type:', paidType);
  // console.log('Dealers:', dealers);
  // console.log('Employees:', employees);

  const cashPaymentMethod = useMemo(
    () => [
      { label: t("form.paymentTypes.headOfficeCash"), value: "Head Office Cash" },
      { label: t("form.paymentTypes.farmCash"), value: "Farm Cash" },
    ],
    [t],
  );

  console.log("paymentTypeOptions", paymentTypeOptions);

  // //get payment type
  // useEffect(() => {
  //   if (!companyId) return;

  //   let lists = bankLists.filter(
  //     (list) => parseInt(list.company?.id) === parseInt(companyId)
  //   );

  //   console.log('lists', lists);

  //   if (paymentMode === 'Mobile Banking') {
  //     lists = lists.filter((list) => list.isMobileBanking === 'Yes');
  //     console.log('mobile banking hit');
  //   } else if (paymentMode === 'Cash') {
  //     lists = lists.filter((list) => list?.isCash === 'Yes');
  //     console.log('cash hit');
  //   } else if (paymentMode !== 'Mobile Banking' && paymentMode !== 'Cash') {
  //     lists = lists.filter((list) => list.isMobileBanking === 'No');
  //     console.log('not mobile banking hit');
  //   }

  //   const listOptions = lists?.map((item) => ({
  //     label: item?.bankName,
  //     value: item?.id,
  //   }));

  //   setPaymentTypeOptions(listOptions);
  //   console.log('filtered lists', lists);
  // }, [paymentMode, companyId, bankLists]);

  //without company validation
  useEffect(() => {
    let lists = bankLists;

    // Filter based on payment mode
    if (paymentMode === "Mobile Banking") {
      lists = lists.filter((list) => list.isMobileBanking === "Yes");
      console.log("Mobile Banking hit");
    } else if (paymentMode === "Cash") {
      lists = lists.filter((list) => list?.isCash === "Yes");
      console.log("Cash hit");
    } else if (paymentMode !== "Mobile Banking" && paymentMode !== "Cash") {
      lists = lists.filter((list) => list.isMobileBanking === "No");
      console.log("Not Mobile Banking hit");
    }

    // Map the filtered list to options
    const listOptions = lists.map((item) => ({
      label: item?.shortName,
      value: item?.id,
    }));

    setPaymentTypeOptions(listOptions);
    console.log("Filtered lists:", lists);
  }, [paymentMode, bankLists]);

  useEffect(() => {
    const handleBank = async () => {
      // const bankData = await new BankListService().getAll();
      const bankData = await new BankListService().getBankList();

      const mobileBankingList = bankData.filter(
        (bank) => bank.isMobileBanking === "Yes",
      );

      const normalBankList = bankData.filter(
        (bank) =>
          bank.isMobileBanking === "No" && bank.accountHolder !== "Cash",
      );

      if (paymentMode === "Mobile Banking") {
        const bankLists = mobileBankingList?.map((ban) => ({
          label: ban?.shortName,
          value: ban?.id,
        }));
        setBanks(bankLists);
      } else if (
        paymentMode === "Online Banking" ||
        paymentMode === "Online Transfer" ||
        paymentMode === "Pay Order" ||
        paymentMode === "Check" ||
        paymentMode === "DD" ||
        paymentMode === "TT"
      ) {
        const bankLists = normalBankList?.map((ban) => ({
          label: ban?.shortName,
          value: ban?.id,
        }));
        setBanks(bankLists);
      } else if (paymentMode === "Cash") {
        const bankLists = cashPaymentMethod?.map((ban) => ({
          label: ban?.label,
          value: ban?.value,
        }));
        setBanks(bankLists);
      } else {
        setBanks([]); // Reset banks if no valid payment mode
      }
    };
    handleBank();
  }, [cashPaymentMethod, paymentMode]);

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
  }, [dispatch]);

  //
  useEffect(() => {
    // Fetch the next PRI ID when the component loads
    const fetchNextVouNo = async () => {
      try {
        const nextVouNo =
          await new PaymentPayableInfoService().autoGeneratePayVouNo();
        if (nextVouNo) {
          setVoucher(nextVouNo);
        }
      } catch (error) {
        console.error("Error fetching next BTR ID:", error);
      }
    };

    fetchNextVouNo();
  }, []);
  //

  const handleCreate = async (e) => {
    e.preventDefault();

    if (payloadData.length === 0) {
      toast.error(t("form.messages.addAtLeastOne"));
      return;
    }

    setLoading(true);

    try {
      setSuccess("");
      setError("");
      setValMsgs({});

      // Ensure that chartOfHeadId has a default value for all entries
      const updatedPayloadData = payloadData.map((entry) => ({
        ...entry,
        chartOfHeadId: entry.chartOfHeadId || "default-chart-of-head-id", // Replace with a valid default value
      }));

      // Construct the payload with the array of updated payloadData
      const payload = {
        payments: updatedPayloadData,
      };

      console.log("Payload being sent:", payload);

      const data = await new PaymentPayableInfoService().create(payload);

      const msg = t("form.messages.created");
      setSuccess(msg);
      toast.success(msg);
      navigate("/pp-infos");

      // Reset form fields and payload data
      resetFormFields();
      setPayloadData([]);
    } catch (err) {
      console.log(err);
      setError(t("form.messages.somethingWentWrong"));
      setValMsgs(err?.response?.data?.errors);
      toast.error(t("form.messages.createFailed"));
    }
    setLoading(false);
  };

  const resetFormFields = () => {
    // Reset all input fields
    setCompanyId("");
    setChartOfHeadId(1); // Default value or reset
    setAmount("");
    setPaidDate("");
    setPaidType("");
    setPaymentType("");
    setPaymentMode("");
    setPaymentFor("");
    setNote("");
    setAppBy("");
    setReceiver("");
    setReceiverType("");
    setInvoiceType("");
    setReceivedTo("");
    setCheckNo("");
    setCheckDate("");
    setRef("");
    setTransactionId("");

    // Reset dependent dropdowns and lists
    setPaymentTypeOptions([]); // Clear payment type options
    setReceiverOptions([]); // Clear receiver options

    // Reset other states
    setSelectedInvoices([]); // Clear selected invoices
    setReceiverBalance(0); // Reset receiver balance to zero
    setSuccess(""); // Clear success messages
    setError(""); // Clear error messages
    setValMsgs({}); // Clear validation messages
  };

  const [selectedInvoices, setSelectedInvoices] = useState([]);

  console.log("selectedInvoices", selectedInvoices);

  const employeeOptions = [
    { label: "EM000-Akash Molla", value: "EM000-Akash Molla" },
    { label: "EM100-Bkash Shekh", value: "EM100-Bkash Shekh" },
    { label: "EM200-Ayis Poddar", value: "EM200-Ayis Poddar" },
  ];

  const vendorOptions = [
    { label: "VN001-Jane Doe", value: "VN001-Jane Doe" },
    { label: "VN002-John Smith", value: "VN002-John Smith" },
    { label: "VN003-Alice Brown", value: "VN003-Alice Brown" },
  ];

  useEffect(() => {
    console.log("useEffect triggered, paidType:", paidType);

    //   if (paidType === '1' && dealers.length > 0) {
    //     setReceiverOptions(dealers);
    //   } else if (paidType === '2' && employees.length > 0) {
    //     setReceiverOptions(employees);
    //   } else {
    //     setReceiverOptions([]);
    //   }

    //   console.log('Receiver Options:', receiverOptions);
    // }, [paidType, employees, dealers]);

    if (paidType === "1") {
      if (receivedTo == 5) {
        setReceiverOptions(eggDealears);
      } else if (receivedTo == 1) {
        setReceiverOptions(feedDealers);
      } else {
        setReceiverOptions(dealers);
      }
    } else if (paidType === "2" && employees.length > 0) {
      setReceiverOptions(employees);
    } else {
      setReceiverOptions([]);
    }

  }, [paidType, employees, dealers, receivedTo, eggDealears, feedDealers]);

  const handleReceiverTypeChange = (e) => {
    const selectedType = e.target.value;
    setPaidType(selectedType);
    setReceiver("");
    console.log("Selected Receiver Type:", selectedType);
  };

  // Define payment types for each mode
  const paymentTypeOptionsMap = {
    Cash: [
      { label: "Head Office Cash", value: "Head Office Cash" },
      { label: "Farm Cash", value: "Farm Cash" },
    ],
    "Online Banking": [
      { label: "Janata-004reudj", value: "Janata-004reudj" },
      { label: "Rupali-004reudj", value: "Rupali-004reudj" },
      { label: "Sonali-004reudj", value: "Sonali-004reudj" },
    ],
    "Online Transfer": [
      { label: "Janata-004reudj", value: "Janata-004reudj" },
      { label: "Rupali-004reudj", value: "Rupali-004reudj" },
      { label: "Sonali-004reudj", value: "Sonali-004reudj" },
    ],
    "Mobile Banking": [
      { label: "Bkash", value: "Bkash" },
      { label: "Nagod", value: "Nagod" },
    ],
    "Pay Order": [
      { label: "Pay Order No", value: "Pay Order No" }, // Adjust as needed
    ],
    Check: [
      { label: "Check No", value: "Check No" }, // Adjust as needed
    ],
    DD: [
      { label: "DD No", value: "DD No" }, // Adjust as needed
    ],
    TT: [
      { label: "TT No", value: "TT No" }, // Adjust as needed
    ],
  };

  // Set paymentType options based on selected payment mode
  // const paymentTypeOptions = paymentMode
  //   ? paymentTypeOptionsMap[paymentMode]
  //   : [];

  useEffect(() => {
    const getSalesInvoiceData = async () => {
      if (receiver) {
        const invoiceData = await new BankListService().getSalesInvoiceData(
          receiver,
        );
        setInvoices(invoiceData.data);
        console.log("Invoice Data:", invoiceData);
      }
    };

    if (paidType === "1" || paidType === "2") {
      getSalesInvoiceData();
    }
  }, [receiver, paidType]);

  // SL (Serial Number) column renderer
  const serialNumberBodyTemplate = (rowData, options) => {
    return options.rowIndex + 1; // Generate serial number based on rowIndex
  };

  // Update the total amount whenever selectedInvoices changes
  useEffect(() => {
    const total = selectedInvoices.reduce(
      (sum, invoice) => sum + parseFloat(invoice.totalAmount || 0),
      0,
    );
    setAmount(total);
  }, [selectedInvoices]);

  function calculateUpdatedVouNo(voucherNo) {
    // Extract the prefix (non-numeric part)
    const prefix = voucherNo.match(/[^\d]+/)[0]; // Extract non-numeric part (e.g., "PPI")

    // Extract the numeric part and convert it to a number
    const numberPart = parseInt(voucherNo.match(/\d+$/)[0], 10);

    // Increment the numeric part by 1
    const updatedNumber = numberPart + 1;

    // Return the updated ID
    return prefix + updatedNumber;
  }

  function calculateMinusUpdatedVouNo(voucherNo) {
    // Extract the prefix (non-numeric part)
    const prefix = voucherNo.match(/[^\d]+/)[0]; // Extract non-numeric part (e.g., "PPI")

    // Extract the numeric part and convert it to a number
    const numberPart = parseInt(voucherNo.match(/\d+$/)[0], 10);

    // Increment the numeric part by 1
    const updatedNumber = numberPart - 1;

    // Return the updated ID
    return prefix + updatedNumber;
  }

  const handleAddReceiveData = () => {
    const paymentModeMapping = {
      Cash: 1,
      "Online Banking": 2,
      "Online Transfer": 3,
      "Mobile Banking": 4,
      "Pay Order": 5,
      Check: 6,
      DD: 7,
      TT: 8,
    };

    if (
      !paidType ||
      !receiver ||
      !paymentMode ||
      ([
        "Online Banking",
        "Online Transfer",
        "Mobile Banking",
        "Pay Order",
        "DD",
        "TT",
      ].includes(paymentMode) &&
        !trxId) ||
      (["Check"].includes(paymentMode) && (!checkNo || !checkDate)) ||
      !ref ||
      !amount ||
      !paidDate ||
      !companyId ||
      !invoiceType ||
      !paymentType ||
      !note ||
      !receivedTo
    ) {
      toast.error(t("form.messages.requiredFields"));
      return;
    }

    // const newEntry = {
    //   sl: payloadData.length + 1,
    //   voucherNo: calculateMinusUpdatedVouNo(updatedVoucherNo),
    //   companyId: Number(companyId),
    //   //voucherNo: Number(voucherNo),
    //   paidType: Number(paidType), // Updated
    //   // chartOfHeadId: Number(chartOfHeadId),
    //   payableId: Number(receiver),
    //   amount: parseFloat(amount),
    //   paidDate: paidDate, // Updated
    //   paymentType: Number(paymentType),
    //   paymentMode: paymentModeMapping[paymentMode] || null,
    //   paymentFor: Number(receivedTo),
    //   note,
    //   invoiceType: Number(invoiceType),
    //   checkNo: checkNo || '',
    //   checkDate: checkDate || '',
    //   trxId: trxId || 'NA',
    //   ref: ref || 'NA',
    // };

    //

    // Generate voucher numbers
    const updatedVoucherNo = calculateUpdatedVouNo(voucherNo);
    setVoucher(updatedVoucherNo);

    // Prepare data for adding to the payload
    const newEntry = {
      sl: payloadData.length + 1,
      voucherNo: calculateMinusUpdatedVouNo(updatedVoucherNo),
      paidType: Number(paidType),
      payableId: Number(receiver),
      companyId: Number(companyId),
      chartOfHeadId,
      paidDate,
      invoiceType: Number(invoiceType),
      paymentFor: Number(receivedTo),
      paymentMode: paymentModeMapping[paymentMode] || null, // Map to integer
      paymentType: Number(paymentType) || 1, // Default paymentType to 1 if not selected
      checkNo: ["Pay Order", "Check", "DD", "TT"].includes(paymentMode)
        ? checkNo
        : "",
      checkDate: ["Pay Order", "Check", "DD", "TT"].includes(paymentMode)
        ? checkDate
        : "",
      ref,
      amount,
      totalAmount: amount,
      note,
      sale_order: selectedInvoices.map((data) => ({
        id: data.id,
        saleInvoiceId: data.saleId,
        totalAmount: data.totalAmount,
        dueAmount: data.dueAmount || 0,
      })),
      // paymentTypeName:
      // banks.find((item) => item.value === paymentType)?.label || '',
      trxId: trxId,
      receiverName:
        receiverOptions.find((item) => item.value == Number(receiver))?.label ||
        "", //only for show
      paymentForName:
        paymentForOptions.find((item) => item.value == Number(receivedTo))
          ?.label || "", //only for show
      receiverTypeName:
        paidType == "1"
          ? t("form.receiverTypes.dealer")
          : paidType == "2"
            ? t("form.receiverTypes.employee")
            : paidType == "3"
              ? t("form.receiverTypes.vendor")
              : "", //only for show
      invoiceTypeName:
        Number(invoiceType) == 1
          ? t("form.invoiceTypes.withVoucher")
          : Number(invoiceType) == 2
            ? t("form.invoiceTypes.withoutVoucher")
            : "", //only for show
      paymentModeName: paymentMode,
      paymentTypeName:
        paymentTypeOptions.find((item) => item.value == Number(paymentType))
          ?.label || "",
    };

    //
    setPayloadData([...payloadData, newEntry]);
    toast.success(t("form.messages.entryAdded"));
    resetFormFields();
  };

  console.log("payload datatatatata", payloadData);

  const removePayloadItem = (sl) => {
    setPayloadData(payloadData.filter((item) => item.sl !== sl));
    toast.info(t("form.messages.entryRemoved"));
  };

  useEffect(() => {
    if (paidType == 1 && receiver) {
      const fetchDealerBalance = async () => {
        const balanceData = await new DealerService().getDealerBalance(
          receiver,
        );
        console.log("balanceData", balanceData);
        setReceiverBalance(balanceData?.balance);
      };
      fetchDealerBalance();
    } else {
      setReceiverBalance(0);
    }
  }, [paidType, receiver]);

  return (
    <>
      <div className="my-2 flex justify-end gap-4">
        <Link to="/pp-infos">
          <Button
            text={t("actions.goBack")}
            icon="heroicons:arrow-left"
            className="btn-sm bg-primary-500"
          />
        </Link>
      </div>
      <Card title={t("form.title")}>
        <div className="flex flex-col items-start gap-4 lg:flex-row">
          <div className="flex w-full flex-col gap-1 lg:w-[75%]">
            <div className="flex flex-col gap-4 rounded-lg border border-gray-400 p-5 dark:border-blue-500">
              <div className="flex w-full flex-wrap items-start gap-6">
                <div className="">
                  <label className="form-label mb-0">
                    {t("columns.voucherNo")}
                  </label>
                  <input
                    type="text"
                    value={voucherNo}
                    disabled={true}
                    placeholder={t("columns.voucherNo")}
                    className="w-36 rounded-md border border-gray-300 bg-gray-800 p-2 text-white disabled:cursor-not-allowed disabled:bg-gray-700 disabled:opacity-50"
                  />
                </div>
                <div className="min-w-[150px] flex-1">
                  <Textinput
                    label={t("form.fields.voucherDate")}
                    placeholder={t("form.placeholders.enterDate")}
                    type="date"
                    value={paidDate}
                    onChange={(e) => setPaidDate(e.target.value)}
                    className="w-full"
                  />
                </div>
                <div className="min-w-[200px] flex-1">
                  <Select
                    label={t("columns.company")}
                    placeholder={t("form.placeholders.selectCompany")}
                    options={companies}
                    value={companyId}
                    onChange={(e) => setCompanyId(e.target.value)}
                  />
                </div>
                <div className="min-w-[200px] flex-1">
                  <Select
                    label={t("columns.paymentFor")}
                    placeholder={t("form.placeholders.selectPaymentFor")}
                    options={paymentForOptions}
                    value={receivedTo}
                    onChange={(e) => setReceivedTo(e.target.value)}
                  />
                </div>
                <div className="min-w-[200px] flex-1">
                  <Select
                    label={t("form.fields.receiverType")}
                    placeholder={t("form.placeholders.selectReceiverType")}
                    options={[
                      {
                        label: t("form.receiverTypes.dealer"),
                        value: 1,
                      },
                      {
                        label: t("form.receiverTypes.employee"),
                        value: 2,
                      },
                      {
                        label: t("form.receiverTypes.vendor"),
                        value: 3,
                      },
                    ]}
                    value={paidType}
                    onChange={handleReceiverTypeChange}
                  />
                </div>
                <div className="min-w-[200px] flex-1">
                  {/* <Select
                    label='Select Receiver'
                    placeholder='Select Receiver'
                    options={receiverOptions}
                    value={receiver}
                    onChange={(e) => setReceiver(e.target.value)}
                    disabled={!paidType}
                  /> */}
                  <label className="form-label">
                    {t("form.fields.selectReceiver")}
                  </label>
                  <Select2
                    className="react-select"
                    classNamePrefix="select"
                    options={receiverOptions}
                    value={receiverOption}
                    onChange={(selectedOption) => {
                      console.log("Selected Option:", selectedOption);
                      setReceiverOption(selectedOption);
                      setReceiver(selectedOption?.value || "");
                    }}
                    isClearable
                    placeholder={t("form.placeholders.selectReceiver")}
                    noOptionsMessage={() => t("noOptions")}
                  />
                </div>
                <div className="flex-grow-0">
                  <p className="mb-3 text-sm">{t("form.fields.balance")}</p>
                  <p
                    className={`font-bold ${
                      receiverBalance && receiverBalance.startsWith("-")
                        ? "text-red-500"
                        : "text-green-500"
                    }`}
                  >
                    ৳ {receiverBalance ? receiverBalance : 0}
                  </p>
                </div>
              </div>
              <div className="flex w-full flex-wrap items-start gap-6">
                <div className="min-w-[200px] flex-1">
                  <Select
                    disabled={
                      paidType === "Receive from Employee" ||
                      !paidType ||
                      !receiver
                    }
                    label={t("columns.invoiceType")}
                    placeholder={t("form.placeholders.selectInvoiceType")}
                    options={[
                      {
                        label: t("form.invoiceTypes.withVoucher"),
                        value: 1,
                      },
                      {
                        label: t("form.invoiceTypes.withoutVoucher"),
                        value: 2,
                      },
                    ]}
                    value={invoiceType}
                    onChange={(e) => setInvoiceType(Number(e.target.value))}
                  />
                </div>

                <div className="min-w-[200px] flex-1">
                  <Select
                    label={t("columns.paymentMode")}
                    placeholder={t("form.placeholders.selectPaymentMode")}
                    options={[
                      { label: t("form.paymentModes.cash"), value: "Cash" },
                      { label: t("form.paymentModes.onlineBanking"), value: "Online Banking" },
                      { label: t("form.paymentModes.onlineTransfer"), value: "Online Transfer" },
                      { label: t("form.paymentModes.mobileBanking"), value: "Mobile Banking" },
                      { label: t("form.paymentModes.payOrder"), value: "Pay Order" },
                      { label: t("form.paymentModes.cheque"), value: "Check" },
                      { label: "DD", value: "DD" },
                      { label: "TT", value: "TT" },
                    ]}
                    value={paymentMode}
                    onChange={(e) => {
                      setPaymentMode(e.target.value);
                      // Reset dependent fields based on payment mode
                      if (e.target.value === "Cash") {
                        setCheckNo("");
                        setCheckDate("");
                        setTransactionId("");
                      } else if (
                        e.target.value === "Online Banking" ||
                        e.target.value === "Online Transfer" ||
                        e.target.value === "Mobile Banking"
                      ) {
                        setCheckNo("");
                        setCheckDate("");
                      } else if (
                        e.target.value === "Pay Order" ||
                        e.target.value === "Check" ||
                        e.target.value === "DD" ||
                        e.target.value === "TT"
                      ) {
                        setTransactionId("");
                      }
                      setPaymentType(""); // Reset payment type when mode changes
                    }}
                  />
                </div>
                <div className="min-w-[200px] flex-1">
                  <Select
                    label={t("columns.paymentType")}
                    placeholder={t("form.placeholders.selectPaymentType")}
                    options={paymentTypeOptions}
                    value={paymentType}
                    onChange={(e) => setPaymentType(e.target.value)}
                    disabled={!paymentMode} // Disable until a mode is selected
                  />
                </div>
                <div className="flex-grow-0">
                  <p className="mb-3 text-sm">{t("form.fields.balance")}</p>
                  <p className="text-lg font-semibold">৳ 0</p>
                </div>
              </div>

              {paymentMode && (
                <div className="grid grid-cols-1 gap-6 rounded border border-gray-300 p-3 sm:grid-cols-2 lg:grid-cols-4">
                  {/* Render specific fields based on paymentMode */}
                  {paymentMode === "Cash" && (
                    <>
                      <Textinput
                        label={t("columns.reference")}
                        placeholder={t("columns.reference")}
                        type="text"
                        value={ref}
                        onChange={(e) => setRef(e.target.value)}
                      />
                      <Textinput
                        label={t("columns.amount")}
                        placeholder={t("columns.amount")}
                        type="number"
                        value={amount}
                        onChange={(e) => setAmount(Number(e.target.value))}
                      />
                    </>
                  )}

                  {paymentMode === "Check" && (
                    <>
                      <Textinput
                        label={t("columns.chequeNo")}
                        placeholder={t("columns.chequeNo")}
                        type="text"
                        value={checkNo}
                        onChange={(e) => setCheckNo(e.target.value)}
                      />
                      <Textinput
                        label={t("columns.chequeDate")}
                        placeholder={t("columns.chequeDate")}
                        type="date"
                        value={checkDate}
                        onChange={(e) => setCheckDate(e.target.value)}
                      />
                      <Textinput
                        label={t("columns.reference")}
                        placeholder={t("columns.reference")}
                        type="text"
                        value={ref}
                        onChange={(e) => setRef(e.target.value)}
                      />
                      <Textinput
                        label={t("columns.amount")}
                        placeholder={t("columns.amount")}
                        type="number"
                        value={amount}
                        onChange={(e) => setAmount(Number(e.target.value))}
                      />
                    </>
                  )}

                  {[
                    "Online Banking",
                    "Online Transfer",
                    "Mobile Banking",
                    "Pay Order",
                    "DD",
                    "TT",
                  ].includes(paymentMode) && (
                    <>
                      <Textinput
                        label={t("columns.transactionNo")}
                        placeholder={t("columns.transactionNo")}
                        type="text"
                        value={trxId}
                        onChange={(e) => setTransactionId(e.target.value)}
                      />
                      <Textinput
                        label={t("columns.reference")}
                        placeholder={t("columns.reference")}
                        type="text"
                        value={ref}
                        onChange={(e) => setRef(e.target.value)}
                      />
                      <Textinput
                        label={t("columns.amount")}
                        placeholder={t("columns.amount")}
                        type="number"
                        value={amount}
                        onChange={(e) => setAmount(Number(e.target.value))}
                      />
                    </>
                  )}
                </div>
              )}

              <div className="flex items-center gap-6">
                <div className="!w-full">
                  <Textarea
                    label={t("columns.note")}
                    placeholder={t("form.placeholders.enterNote")}
                    row={2}
                    type="text"
                    value={note}
                    onChange={(e) => setNote(e.target.value)}
                    className="!w-full"
                  />
                </div>
                <div className="flex h-full items-center justify-center">
                  <Button
                    text={t("form.actions.add")}
                    onClick={handleAddReceiveData}
                    className="rounded bg-blue-500 px-6 py-1.5 text-sm font-medium text-white hover:bg-blue-600"
                  />
                </div>
              </div>
            </div>

            <div>
              {invoiceType === 1 && paidType !== 2 && (
                <div>
                  <div className="mb-1 flex items-center justify-center gap-2">
                    <label
                      htmlFor="input-rowclick"
                      className="text-lg font-semibold"
                    >
                      {t("form.selectInvoice")}
                    </label>
                  </div>
                  <DataTable
                    value={invoices}
                    showGridlines
                    tableStyle={{ minWidth: "50rem" }}
                    size="small"
                    selectionMode="checkbox"
                    selection={selectedInvoices}
                    onSelectionChange={(e) => setSelectedInvoices(e.value)}
                    dataKey="id"
                    className="border text-sm dark:border-gray-500"
                  >
                    <Column
                      selectionMode="multiple"
                      headerStyle={{ width: "2.5rem" }}
                      headerClassName="border-r bg-gray-200 dark:bg-transparent"
                      className="border bg-gray-200 dark:border-gray-500 dark:bg-secondary-800 dark:text-white"
                    ></Column>
                    <Column
                      body={serialNumberBodyTemplate}
                      header={t("form.columns.serial")}
                      headerStyle={{ width: "3rem" }}
                      headerClassName="dark:bg-transparent dark:text-white"
                      className="border dark:border-gray-500 dark:bg-secondary-800 dark:text-white"
                    ></Column>
                    <Column
                      field="id"
                      header={t("columns.id")}
                      headerClassName="dark:bg-transparent dark:text-white"
                      className="border dark:border-gray-500 dark:bg-secondary-800 dark:text-white"
                    ></Column>
                    <Column
                      field="invoiceDate"
                      header={t("form.columns.invoiceDate")}
                      headerClassName="dark:bg-transparent dark:text-white"
                      className="border dark:border-gray-500 dark:bg-secondary-800 dark:text-white"
                    ></Column>
                    <Column
                      field="dueDate"
                      header={t("form.columns.dueDate")}
                      headerClassName="dark:bg-transparent dark:text-white"
                      className="border dark:border-gray-500 dark:bg-secondary-800 dark:text-white"
                    ></Column>
                    <Column
                      field="productNames"
                      header={t("form.columns.products")}
                      headerClassName="dark:bg-transparent dark:text-white"
                      className="border dark:border-gray-500 dark:bg-secondary-800 dark:text-white"
                    ></Column>
                    <Column
                      field="saleId"
                      header={t("form.columns.saleId")}
                      headerClassName="dark:bg-transparent dark:text-white"
                      className="border dark:border-gray-500 dark:bg-secondary-800 dark:text-white"
                    ></Column>
                    <Column
                      field="totalAmount"
                      header={t("form.columns.totalAmount")}
                      headerClassName="dark:bg-transparent dark:text-white"
                      className="border dark:border-gray-500 dark:bg-secondary-800 dark:text-white"
                    ></Column>
                  </DataTable>
                </div>
              )}
            </div>

            <DataTable
              value={payloadData}
              showGridlines
              tableStyle={{ minWidth: "50rem" }}
              size="small"
              className="border text-sm dark:border-gray-500"
            >
              <Column
                field="sl"
                header={t("form.columns.serial")}
                headerStyle={{ width: "3rem" }}
                headerClassName="dark:bg-transparent dark:text-white"
                className="border dark:border-gray-500 dark:bg-secondary-800 dark:text-white"
              ></Column>
              <Column
                field="receiverTypeName"
                header={t("form.fields.receiverType")}
                headerClassName="dark:bg-transparent dark:text-white"
                className="border dark:border-gray-500 dark:bg-secondary-800 dark:text-white"
              ></Column>
              <Column
                field="receiverName"
                header={t("form.columns.receiverName")}
                headerClassName="dark:bg-transparent dark:text-white"
                className="border dark:border-gray-500 dark:bg-secondary-800 dark:text-white"
              ></Column>
              {/* <Column
                field='recType' // Updated
                header='Receiver Type'
                headerStyle={{ width: '3rem' }}
                className='border dark:border-gray-500 dark:text-white'
              /> */}
              {/* <Column
                field='companyId' // Updated
                header='Company ID'
                className='border dark:border-gray-500 dark:text-white'
              /> */}

              <Column
                field="paidDate"
                header={t("form.columns.paymentDate")}
                headerClassName="dark:bg-transparent dark:text-white"
                className="border dark:border-gray-500 dark:bg-secondary-800 dark:text-white"
              ></Column>
              {/* <Column
                field='invoiceType' // Updated
                header='Invoice Type'
                className='border dark:border-gray-500 dark:text-white'
              />
              <Column
                field='paymentFor' // Updated
                header='Payment For'
                className='border dark:border-gray-500 dark:text-white'
              />
              <Column
                field='paymentMode' // Updated
                header='Payment Mode'
                className='border dark:border-gray-500 dark:text-white'
              /> */}
              <Column
                field="invoiceTypeName"
                header={t("columns.invoiceType")}
                headerClassName="dark:bg-transparent dark:text-white"
                className="border dark:border-gray-500 dark:bg-secondary-800 dark:text-white"
              ></Column>
              <Column
                field="paymentForName"
                header={t("columns.paymentFor")}
                headerClassName="dark:bg-transparent dark:text-white"
                className="border dark:border-gray-500 dark:bg-secondary-800 dark:text-white"
              ></Column>
              <Column
                field="paymentModeName"
                header={t("columns.paymentMode")}
                headerClassName="dark:bg-transparent dark:text-white"
                className="border dark:border-gray-500 dark:bg-secondary-800 dark:text-white"
              ></Column>
              {/* <Column
                field='paymentType' // Updated
                header='Payment Type'
                className='border dark:border-gray-500 dark:text-white'
              /> */}
              <Column
                // field='paymentTypeName'
                field="paymentTypeName"
                header={t("columns.paymentType")}
                headerClassName="dark:bg-transparent dark:text-white"
                className="border dark:border-gray-500 dark:bg-secondary-800 dark:text-white"
              ></Column>
              <Column
                field="trxId"
                header={t("columns.transactionNo")}
                // className='border dark:border-gray-500 dark:text-white'
                headerClassName="dark:bg-transparent dark:text-white"
                className="border dark:border-gray-500 dark:bg-secondary-800 dark:text-white"
              />
              <Column
                field="checkNo"
                header={t("columns.chequeNo")}
                // className='border dark:border-gray-500 dark:text-white'
                headerClassName="dark:bg-transparent dark:text-white"
                className="border dark:border-gray-500 dark:bg-secondary-800 dark:text-white"
              />
              <Column
                field="checkDate"
                header={t("columns.chequeDate")}
                // className='border dark:border-gray-500 dark:text-white'
                headerClassName="dark:bg-transparent dark:text-white"
                className="border dark:border-gray-500 dark:bg-secondary-800 dark:text-white"
              />
              {/* <Column
                field='amount' // Updated to match new payload
                header='Amount'
                className='border dark:border-gray-500 dark:text-white'
              /> */}
              <Column
                field="totalAmount"
                header={t("form.columns.totalAmount")}
                headerClassName="dark:bg-transparent dark:text-white"
                className="border dark:border-gray-500 dark:bg-secondary-800 dark:text-white"
              ></Column>
              <Column
                header={t("form.actions.remove")}
                body={(rowData) => (
                  <button
                    onClick={() => removePayloadItem(rowData.sl)}
                    className="text-red-500 hover:text-red-700"
                  >
                    X
                  </button>
                )}
                className="w-10 border text-center dark:border-gray-500 dark:text-white"
              />
            </DataTable>

            <div className="flex justify-end">
              <Button
                text={t("form.actions.save")}
                onClick={handleCreate}
                className="rounded bg-blue-500 px-6 py-1.5 text-white hover:bg-blue-600"
                disabled={loading}
              />
            </div>
          </div>
          <div className="w-full rounded-lg border border-gray-400 p-3 py-5 shadow-xl dark:border-blue-500 lg:w-[25%]">
            <h5 className="">{t("form.history")}</h5>
            <ol className="relative mt-6 h-[calc(100vh-100px)] overflow-y-auto border-s border-gray-300 dark:border-gray-700">
              <li className="mb-6 ms-4">
                <div className="absolute -start-1.5 mt-1.5 h-3 w-3 rounded-full border border-white bg-gray-300 dark:border-gray-900 dark:bg-gray-700"></div>
                <div className="flex items-center justify-between gap-3">
                  <div>
                    <time className="mb-1 text-sm font-normal leading-none text-gray-500 dark:text-gray-500">
                      24 oct, 2024
                    </time>
                    <h3 className="text-sm font-semibold text-gray-900 dark:text-white">
                      {t("form.historyItem.journalEntry")}
                    </h3>
                    <h3 className="mt-1 text-sm font-semibold text-blue-900 dark:text-white">
                      {t("form.historyItem.makeJournal")}
                    </h3>
                    <p className="mt-1 text-sm font-normal text-gray-500 dark:text-gray-400">
                      {t("form.historyItem.description")}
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
                      {t("form.historyItem.journalEntry")}
                    </h3>
                    <h3 className="mt-1 text-sm font-semibold text-blue-900 dark:text-white">
                      {t("form.historyItem.makeJournal")}
                    </h3>
                    <p className="mt-1 text-sm font-normal text-gray-500 dark:text-gray-400">
                      {t("form.historyItem.description")}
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
                      {t("form.historyItem.journalEntry")}
                    </h3>
                    <h3 className="mt-1 text-sm font-semibold text-blue-900 dark:text-white">
                      {t("form.historyItem.makeJournal")}
                    </h3>
                    <p className="mt-1 text-sm font-normal text-gray-500 dark:text-gray-400">
                      {t("form.historyItem.description")}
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
                      {t("form.historyItem.journalEntry")}
                    </h3>
                    <h3 className="mt-1 text-sm font-semibold text-blue-900 dark:text-white">
                      {t("form.historyItem.makeJournal")}
                    </h3>
                    <p className="mt-1 text-sm font-normal text-gray-500 dark:text-gray-400">
                      {t("form.historyItem.description")}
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
                      {t("form.historyItem.journalEntry")}
                    </h3>
                    <h3 className="mt-1 text-sm font-semibold text-blue-900 dark:text-white">
                      {t("form.historyItem.makeJournal")}
                    </h3>
                    <p className="mt-1 text-sm font-normal text-gray-500 dark:text-gray-400">
                      {t("form.historyItem.description")}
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
      </Card>
    </>
  );
};

export default PaymentPayableForm;
