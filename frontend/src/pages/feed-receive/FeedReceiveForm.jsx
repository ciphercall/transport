import React, { useEffect, useState, useRef } from "react";
import Select from "@/components/ui/Select";
import Textinput from "@/components/ui/Textinput";
import Textarea from "@/components/ui/Textarea";
import Button from "@/components/ui/Button";
import dayjs from "dayjs";
// For alert
import { toast } from "react-toastify";
import Select2 from "react-select";
import Alert from "@/components/ui/Alert";
import Checkbox from "@/components/ui/Checkbox";

// Services
import { Link, useNavigate } from "react-router-dom";
import ProductService from "@/services/ProductService";
import SectorService, { sectorLabel } from "@/services/SectorService";
// Redux
import { handleSidebarCollapsed } from "@/store/layout";
import { useDispatch } from "react-redux";
import FeedTransferService from "@/services/FeedTransferService";
import FeedReceiveService from "@/services/FeedReceiveService";
import LabourInfoService from "@/services/LabourInfoService";
import UnitService from "@/services/UnitService";

import Renderer from "@/components/ui/authorization/Renderer";
import permissions from "@/constant/permissions";
import { useTranslation } from "react-i18next";

// 🔹 SN Tag Input

const TagInput = ({ value = [], onChange, placeholder = "SN" }) => {
  const [input, setInput] = useState("");

  const parseTokens = (raw) =>
    raw
      .split(/[,\s]+/)
      .map((t) => t.trim())
      .filter(Boolean);

  const commitInput = () => {
    const tokens = parseTokens(input);
    if (!tokens.length) return;

    const next = [...(value || []), ...tokens].filter(
      (v, i, arr) => v && arr.indexOf(v) === i,
    );

    onChange(next);
    setInput("");
  };

  const handleKeyDown = (e) => {
    if (e.key === "Enter" || e.key === "," || e.key === "Tab") {
      e.preventDefault();
      commitInput();
    } else if (e.key === "Backspace" && !input && (value || []).length) {
      onChange(value.slice(0, -1));
    }
  };

  const removeTag = (idx) => onChange(value.filter((_, i) => i !== idx));

  return (
    <div className="w-full rounded border border-slate-300 bg-slate-50 p-2 text-xs dark:border-slate-600 dark:bg-slate-800">
      {/* serial list - one per line */}
      <div className="max-h-24 overflow-y-auto pr-1">
        {(value || []).map((tag, idx) => (
          <div
            key={idx}
            className="mb-1 flex items-center justify-between rounded bg-primary-100 px-2 py-1 text-[12px] font-medium text-primary-700 dark:bg-primary-900/40 dark:text-primary-200"
          >
            <span className="break-all">{tag}</span>
            <button
              type="button"
              onClick={() => removeTag(idx)}
              className="ml-2 text-[12px] text-red-500 hover:text-red-700"
            >
              ✕
            </button>
          </div>
        ))}
      </div>

      {/* input bigger */}
      <input
        className="mt-1 w-full rounded border border-slate-300 bg-white px-2 py-1 text-xs outline-none dark:border-slate-600 dark:bg-slate-900 dark:text-slate-100"
        placeholder={placeholder}
        value={input}
        onChange={(e) => setInput(e.target.value)}
        onKeyDown={handleKeyDown}
        onBlur={commitInput}
      />
    </div>
  );
};

const FeedReceiveForm = () => {
  const { t } = useTranslation("translation", {
    keyPrefix: "feedReceivePage",
  });
  const year = dayjs().format("YY"); // e.g. '25'
  const todayDate = dayjs().format("MMDD"); // e.g. '1025'
  // Supplementary states
  const [totalTransferData, setTotalTransferData] = useState(null);
  const [feedtransfers, setFeedTransfers] = useState([]);
  const [feedtransfer, setFeedTransfer] = useState(null);

  console.log("transfer", feedtransfer);
  const [selectedTransfer, setSelectedTransfer] = useState(null);

  //transferDetails
  const [products, setProducts] = useState([]);
  const [allProduct, setAllProduct] = useState(null);

  console.log("allProduct", allProduct);

  //
  const [sectors, setSectors] = useState([]);
  const [toStores, setToStores] = useState([]);
  const [labInfos, setLabInfos] = useState([]);

  // UX state, for alerts and others
  const [success, setSuccess] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const [supLoading, setSupLoading] = useState(false);
  const [valMsgs, setValMsgs] = useState({});

  const [showPopup, setShowPopup] = useState(false);
  const [trId, setTrId] = useState("");

  const [isDarkMode, setIsDarkMode] = useState(false);
  const dispatch = useDispatch();

  // Form States
  const [transferId, setTransferId] = useState("");
  const [oldTransferId, setOldTransferId] = useState("");
  const [transferFrom, setTransferFrom] = useState("");
  const [recHead, setRecHead] = useState("Farm");
  const [recStore, setRecStore] = useState("");
  const [chalanNo, setChalanNo] = useState("");
  //const [date, setDate] = useState('');
  const [date, setDate] = useState(dayjs().format("YYYY-MM-DD"));

  const [transferDate, setTransferDate] = useState("");
  // const [unLoadBy, setUnLoadBy] = useState("");
  // const [labourGroupId, setLabourGroupId] = useState("");
  // const [labourBill, setLabourBill] = useState("");
  // const [isLabourBill, setIsLabourBill] = useState(false);
  const [remarks, setRemarks] = useState("");
  const [crBy, setCrBy] = useState("");
  const [appBy, setAppBy] = useState("");
  const [status, setStatus] = useState("");
  const [units, setUnits] = useState([]);
  const [feedReceiveList, setFeedReceiveList] = useState([
    {
      productId: "",
      oldProductId: "",
      unitId: "",
      sn: [],
      trQty: "",
      rQty: "",
      unitCost: "",
      deviationQty: "",
      // numOfBag: "",
      batchNo: "",
      note: "",
      categoryId: "",
      subCategoryId: "",
      childCategoryId: "",
    },
  ]);

  console.log("feedReceiveList", feedReceiveList);

  const navigate = useNavigate();

  //Auto sn start

  // per prefix next serial counter store
  const [snCounters, setSnCounters] = useState({});
  // snCounters example: { "104-260128": 7 } => next will be 7
  const feedReceiveListRef = useRef(feedReceiveList);
  useEffect(() => {
    feedReceiveListRef.current = feedReceiveList;
  }, [feedReceiveList]);

  const snCountersRef = useRef(snCounters);
  useEffect(() => {
    snCountersRef.current = snCounters;
  }, [snCounters]);

  const pad3 = (n) => String(n).padStart(3, "0");

  const buildSnList = (prefix, start, qty) => {
    const list = [];
    let cur = start;

    for (let k = 0; k < qty; k++) {
      if (cur > 999) cur = 1;
      list.push(`${prefix}-${pad3(cur)}`);
      cur++;
    }

    const nextCounter = cur > 999 ? 1 : cur;
    return { list, nextCounter };
  };

  //  SN prefix: productId-YYMMDD (batchNo like, but suffix=001..999)
  const getSnPrefix = (productId) => `${productId}-${year}${todayDate}`;

  //  qty wise auto sn list generate + counter update
  const generateAutoSnForRow = (row) => {
    const productId = row?.productId;
    const qty = Number(row?.rQty) || 0;

    if (!productId || qty <= 0) return { snList: [], nextCounters: null };

    // SN match qty integer
    if (!Number.isInteger(qty)) return { snList: null, nextCounters: null };

    const prefix = getSnPrefix(productId);

    // current start
    const start = Number(snCounters[prefix] || 1);

    const list = [];
    let cur = start;

    for (let k = 0; k < qty; k++) {
      // wrap 1..999
      if (cur > 999) cur = 1;
      list.push(`${prefix}-${pad3(cur)}`);
      cur++;
    }

    const next = { ...snCounters, [prefix]: cur > 999 ? 1 : cur };
    return { snList: list, nextCounters: next };
  };

  // checkbox toggle handler (SN cell checkbox)
  const toggleAutoSn = async (index, checked) => {
    const row = feedReceiveListRef.current[index];

    //  Always update checkbox flag first
    setFeedReceiveList((prev) =>
      prev.map((item, i) =>
        i === index ? { ...item, autoSn: checked } : item,
      ),
    );

    //  If unchecked -> clear SN + remove counter (so it won't grow)
    if (!checked) {
      const productId = row?.productId;
      if (productId) {
        const prefix = getSnPrefix(productId);

        setSnCounters((prev) => {
          const next = { ...prev };
          delete next[prefix];
          return next;
        });
      }

      setFeedReceiveList((prev) =>
        prev.map((item, i) => (i === index ? { ...item, sn: [] } : item)),
      );
      return;
    }

    // checked -> validate
    const productId = row?.productId;
    const qty = Number(row?.rQty) || 0;

    if (!productId || qty <= 0) {
      toast.error(`Row ${index + 1}: Product/Receive Qty ঠিক নেই।`);
      setFeedReceiveList((prev) =>
        prev.map((item, i) =>
          i === index ? { ...item, autoSn: false } : item,
        ),
      );
      return;
    }

    // if (!Number.isInteger(qty)) {
    //   toast.error(
    //     `Row ${index + 1}: Auto SN এর জন্য Receive Qty integer হতে হবে।`,
    //   );
    //   setFeedReceiveList((prev) =>
    //     prev.map((item, i) =>
    //       i === index ? { ...item, autoSn: false } : item,
    //     ),
    //   );
    //   return;
    // }

    if (!Number.isInteger(qty)) {
      toast.error(
        `Row ${index + 1}: Qty decimal হলে Auto SN হবে না। Serial No field-এ manual SN দিন।`,
      );

      setFeedReceiveList((prev) =>
        prev.map((item, i) =>
          i === index ? { ...item, autoSn: false } : item,
        ),
      );

      return;
    }

    // prefix
    const prefix = getSnPrefix(productId);

    try {
      //  IMPORTANT: always ask backend nextStart
      const nextStart =
        (await new FeedReceiveService().getNextSnStart(productId, prefix)) || 1;

      const start = Number(nextStart) || 1;

      const { list, nextCounter } = buildSnList(prefix, start, qty);

      //  set counter based on backend start (NOT previous UI counter)
      setSnCounters((prev) => ({ ...prev, [prefix]: nextCounter }));

      //  set sn list
      setFeedReceiveList((prev) =>
        prev.map((item, i) =>
          i === index ? { ...item, sn: list, autoSn: true } : item,
        ),
      );
    } catch (err) {
      toast.error(err?.response?.data?.message || "Next SN fetch failed");
      setFeedReceiveList((prev) =>
        prev.map((item, i) =>
          i === index ? { ...item, autoSn: false } : item,
        ),
      );
    }
  };

  //Auto sn end

  const getUnitName = (unitId, fallback = "") => {
    const u = units.find((x) => Number(x.value) === Number(unitId));
    return u?.label || fallback || "";
  };

  async function getSupplements() {
    try {
      // const transData =
      //   await new FeedTransferService().getFeedTransferSecList();
      const transData = await new FeedTransferService().getOldTransferData();
      //approved oldTransferId marked
      const approvedOldTransferIds =
        await new FeedReceiveService().getApprovedOldTransferIds();

      const approvedSet = new Set(
        approvedOldTransferIds.map((id) => String(id)),
      );
      //approved oldTransferId marked
      const proData = await new ProductService().getApproveProList();
      //const secData = await new SectorService().getSecList();
      const secData = await new SectorService().getSectorFilterList();
      const secFData = await new SectorService().getSecList();
      const labData = await new LabourInfoService().getLabInfoList();
      const unitData = await new UnitService().getAll();

      setTotalTransferData(transData);

      console.log("transData", transData);
      console.log("proData[0] =", proData?.[0]);
      console.log("keys =", Object.keys(proData?.[0] || {}));

      // const trans = transData?.map((etr) => ({
      //   label: `(${etr?.transferID}-${etr?.transferDate})From-${etr?.transferFrom} To-${etr?.transferTo}`,
      //   // value: etr?.id,
      //   value: etr.transferID,
      // }));

      const trans = transData?.map((etr) => {
        const alreadyApproved = approvedSet.has(String(etr?.transferID));

        return {
          label: `(${etr?.transferID}-${etr?.transferDate})From-${etr?.transferFrom} To-${etr?.transferTo}${
            alreadyApproved ? " - Already Received" : ""
          }`,
          value: etr.transferID,
          isDisabled: alreadyApproved,
        };
      });

      const optProducts = proData?.map((item, i) => ({
        // label: item?.productName,
        label: item?.shortName,
        value: item?.id || i,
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

      const unt = unitData?.map((u) => ({
        label: u?.name,
        value: u?.id,
      }));

      setFeedTransfers(trans);
      setProducts(optProducts);
      setAllProduct(proData);
      setToStores(secs);
      setSectors(secsF);
      setLabInfos(lbs);
      setUnits(unt);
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
  }, [dispatch]);

  const hasPreviousUnreceivedTransfers = (selectedDate) => {
    return totalTransferData.some((transfer) => {
      const transferDate = dayjs(transfer.date);
      const selectedTransferDate = dayjs(selectedDate);
      return transferDate.isBefore(selectedTransferDate) && !transfer.received;
    });
  };

  //unLoadBy selected
  // useEffect(() => {
  //   const fetchLabInfos = async () => {
  //     try {
  //       const labData = await new LabourInfoService().getLabInfoList();

  //       // Filter labInfos based on recStore (depotId)
  //       const filteredLabInfos = labData?.filter((lab) => {
  //         return String(lab?.depotId) === String(recStore);
  //       });

  //       const lbs = filteredLabInfos?.map((lab) => ({
  //         label: ` ${lab?.labourName}-${lab?.name}`,
  //         value: lab?.id,
  //       }));

  //       setLabInfos(lbs);

  //       if (filteredLabInfos && filteredLabInfos.length > 0) {
  //         setUnLoadBy(filteredLabInfos[0].id);
  //       } else {
  //         setUnLoadBy("");
  //       }
  //     } catch (error) {
  //       console.error("Error fetching labour info:", error);
  //     }
  //   };

  //   if (recStore) {
  //     fetchLabInfos();
  //   } else {
  //     setLabInfos([]);
  //     setUnLoadBy(""); // Clear unLoadBy when recStore is cleared
  //   }
  // }, [recStore]);

  //unLoadBy to checkbox
  // useEffect(() => {
  //   if (unLoadBy) {
  //     // If a labourName is selected, auto-check the checkbox
  //     setIsLabourBill(true);
  //   }
  // }, [unLoadBy]);

  async function handleCreate(e) {
    e.preventDefault();

    // Check if there are any previous unreceived transfers
    if (hasPreviousUnreceivedTransfers(transferDate)) {
      toast.error("Need to create previous receivable first");
      return;
    }

    // SN flag only — MUST be before use
    const isSnRequired = (product) => {
      return (
        product?.sn === true ||
        product?.sn === "true" ||
        Number(product?.sn) === 1
      );
    };

    //  SN NEW VALIDATION START
    const proList = Array.isArray(allProduct) ? allProduct : [];

    for (let i = 0; i < feedReceiveList.length; i++) {
      const row = feedReceiveList[i];
      if (!row?.productId) continue;

      const p = proList.find((x) => Number(x?.id) === Number(row.productId));
      if (!p) continue;

      const snRequired = isSnRequired(p);
      const qty = Number(row?.rQty) || 0;
      const isQtyInteger = Number.isInteger(qty);

      const snArr = Array.isArray(row?.sn) ? row.sn.filter(Boolean) : [];
      const hasAnySn = snArr.length > 0;

      // duplicate SN check
      const uniqueSn = new Set(snArr);
      if (uniqueSn.size !== snArr.length) {
        toast.error(`Row ${i + 1}: Duplicate Serial No পাওয়া গেছে।`);
        return;
      }

      // SN required product হলে at least 1 SN
      if (snRequired && !hasAnySn) {
        toast.error(`Row ${i + 1}: এই Product এ SN required. Serial No দিন।`);
        return;
      }

      if (isQtyInteger) {
        if (snRequired && snArr.length !== qty) {
          toast.error(
            `Row ${i + 1}: এই Product এ SN required. Receive Qty = ${qty} হলে SN ঠিক ${qty} টা দিতে হবে। (আপনি দিয়েছেন ${snArr.length} টা)`,
          );
          return;
        }

        if (!snRequired && hasAnySn && snArr.length !== qty) {
          toast.error(
            `Row ${i + 1}: এই Product এ SN optional. কিন্তু আপনি SN দিয়েছেন, তাই Receive Qty = ${qty} হলে SN ঠিক ${qty} টা দিতে হবে। (আপনি দিয়েছেন ${snArr.length} টা)`,
          );
          return;
        }
      }
    }
    // SN NEW VALIDATION END

    setLoading(true);
    try {
      const normalizedDetails = feedReceiveList.map((row) => ({
        ...row,
        sn: Array.isArray(row.sn) ? row.sn.join(",") : row.sn,
      }));

      const payload = {
        transferId,
        oldTransferId,
        transferFrom,
        recHead,
        recStore,
        chalanNo,
        // date: dayjs(date).format('YYYY-MM-DD'),
        date,
        // unLoadBy,
        // isLabourBill,
        remarks,
        // details: feedReceiveList,
        details: normalizedDetails,
      };

      //console.log('ReceiveList:', feedReceiveList);
      console.log("Payload:", payload);
      console.log("normalizedDetails:", normalizedDetails);
      console.log("payload details[0].sn:", normalizedDetails[0]?.sn);

      await new FeedReceiveService().create(payload);
      const msg = "Transport Receive created!";
      setSuccess(msg);
      toast.success(msg);
      navigate("/transport-receives");
    } catch (err) {
      toast.error(
        err?.response?.data?.message || err?.message || "Something went wrong!",
      );
      console.log(err);
    }
    setLoading(false);
  }

  //old
  const TRANSFER_SOURCE_MAP = {
    Farm: 9, // Central Office(Farm)
    Transport: 28, // Transport Unit
  };

  //

  const handleTransferSelect = async (e) => {
    const selectedTransferId = e.target.value;
    setOldTransferId(selectedTransferId);

    const found = totalTransferData.find(
      (tr) => tr.transferID === selectedTransferId,
    );

    if (found) {
      setSelectedTransfer(found);
    }

    if (!selectedTransferId) {
      toast.error("Please select a valid Feed Transfer.");
      return;
    }

    try {
      const selected = totalTransferData.find(
        (tr) => tr.transferID === selectedTransferId,
      );

      if (!selected) {
        toast.error("Transfer data not found!");
        return;
      }

      console.log("Selected Transfer:", selected);

      // Convert API text → sectorId
      const fromId = TRANSFER_SOURCE_MAP[selected.transferFrom] || "";
      const toId = TRANSFER_SOURCE_MAP[selected.transferTo] || "";

      //  Set Correct ID in selects
      setTransferFrom(fromId); // Always 9 for "Farm"
      setRecStore(toId); // Always 28 for "Transport"

      // === ITEMS ===
      const detailList = selected.items.map((itm) => {
        const product = allProduct?.find(
          (p) => p.oldProductId?.toLowerCase() === itm.itemID?.toLowerCase(),
        );

        const qtyKG = parseFloat(itm.transferQuantity) || 0;
        // const sizeOrWeight = product?.sizeOrWeight || 1;

        //  unitId
        const resolvedUnitId =
          product?.unitId ?? product?.unit_id ?? product?.unit?.id ?? "";

        return {
          productId: product?.id || "", // ← AUTO SET MATCHED PRODUCT
          oldProductId: itm.itemID,
          trQty: qtyKG,
          rQty: qtyKG,
          // numOfBag: qtyKG / sizeOrWeight,
          deviationQty: 0,
          unitCost: itm.itemAvgPrice,
          batchNo: "",
          sn: [],
          autoSn: false,
          // unitId: "",
          unitId: resolvedUnitId,
          unitName: itm.itemUnit || "",
          note: itm.quality,
          // note: "",
          notFound: product ? false : true, // ← NOT FOUND FLAG
          categoryId: product?.category?.id || "",
          subCategoryId: product?.subCategory?.id || "",
          childCategoryId: product?.childCategory?.id || "",
        };
      });

      setFeedReceiveList(detailList);
      // Then generate batch safely
      setTimeout(async () => {
        for (let i = 0; i < detailList.length; i++) {
          const row = detailList[i];

          if (!row.productId) continue;

          try {
            const batchNo = await new FeedReceiveService().getNextBatch(
              row.productId,
            );

            setFeedReceiveList((prev) =>
              prev.map((item, index) =>
                index === i ? { ...item, batchNo: batchNo } : item,
              ),
            );
          } catch (err) {
            console.error("Batch Error:", err);
            toast.error(`Batch generate failed (Product ${row.productId})`);
          }
        }
      }, 100);
    } catch (err) {
      toast.error("Failed to load transfer!");
      console.log(err);
    }
  };

  //
  const handleFieldChange = (e, index) => {
    const { name, value } = e.target;

    const newList = feedReceiveList.map((item, i) => {
      if (i === index) {
        const updatedItem = { ...item, [name]: value || "" };

        if (name === "rQty") {
          const rQty = parseFloat(value) || 0;
          const trQty = parseFloat(item.trQty) || 0;
          const deviationQty = trQty - rQty;

          updatedItem.deviationQty =
            deviationQty > 0 ? deviationQty.toFixed(2) : "0.00";
        }

        return updatedItem;
      }
      return item;
    });

    setFeedReceiveList(newList);
  };

  const handleSnChange = (index, snArray) => {
    setFeedReceiveList((prev) =>
      prev.map((item, i) => (i === index ? { ...item, sn: snArray } : item)),
    );
  };

  // Calculate total quantity
  const totalQty = feedReceiveList.reduce((sum, item) => {
    return sum + (parseFloat(item.rQty) || 0);
    // return sum + (parseFloat(item.numOfBag) || 0);
  }, 0);

  //Declined
  // const handleDecline = () => {
  //   setShowPopup(true);
  // };

  // const confirmDecline = async () => {
  //   console.log("Declining Transfer with id:", transferId);

  //   try {
  //     // Calling service function to update status
  //     await new FeedTransferService().updateDeclined(transferId, "declined");

  //     toast.success("Transfer declined successfully.");

  //     // Close popup and navigate
  //     setShowPopup(false);
  //     navigate("/transport-receives");
  //   } catch (err) {
  //     toast.error(
  //       "Failed to decline transfer. " +
  //         (err?.message || "Unknown error occurred."),
  //     );
  //   }
  // };

  // const cancelDecline = () => {
  //   setShowPopup(false);
  // };

  return (
    <div className="content-box">
      {/* decline popup */}
      {/* {showPopup && (
        <div className="bg-black fixed left-1/2 top-20 z-50 w-full -translate-x-1/2 transform bg-opacity-50">
          <div className="mx-auto w-full max-w-sm rounded-lg bg-white p-6 shadow-lg">
            <div className="mb-4 text-xl font-semibold text-black-500">
              Confirm Decline
            </div>
            <p className="mb-6 text-black-500">
              Are you sure you want to decline this transfer?
            </p>
            <div className="flex justify-end gap-4">
              <Button
                text="Yes"
                className="btn-sm bg-success-500 text-white hover:bg-success-700"
                onClick={confirmDecline}
              />
              <Button
                text="No"
                className="btn-sm bg-red-500 text-white hover:bg-red-600"
                onClick={cancelDecline}
              />
            </div>
          </div>
        </div>
      )} */}

      <form
        className="text-base text-slate-600 dark:text-slate-300"
        onSubmit={handleCreate}
      >
        {/* <div className="flex justify-end"> */}
        <div className="my-2 flex justify-end gap-4">
          <Link to="/transport-receives">
            <Button
              // text="Back"
              icon="heroicons:arrow-left"
              className="btn-sm bg-primary-500"
            />
          </Link>
          {/* <Renderer permissions={[permissions.product.create]}>
            <Link to="/product-create-form">
              <Button
                text={"Product"}
                icon={"heroicons:plus"}
                className="btn-sm bg-success-500"
              />
            </Link>
          </Renderer> */}
        </div>
        <h5 className="">{t("create_title")}</h5>
        <div className="flex min-h-screen flex-col">
          <div className="flex items-center justify-between bg-white p-4 shadow dark:bg-[#0F172A]">
            <div className="flex w-full flex-col gap-x-6 gap-y-4 md:flex-row">
              <div className="flex flex-col gap-2 rounded border-[1px] border-primary-500 p-4 md:w-[100%]">
                <div className="mt-2 grid grid-cols-1 gap-4 md:grid-cols-3">
                  <div className="">
                    <label className="form-label">
                      {t("select_transfer_id")}
                    </label>
                    <Select2
                      className="react-select"
                      classNamePrefix="select"
                      placeholder={t("select_transfer_id")}
                      options={feedtransfers}
                      value={
                        feedtransfers.find(
                          (item) => item.value === oldTransferId,
                        ) || null
                      }
                      onChange={(selectedOption) => {
                        setFeedTransfer(selectedOption);
                        handleTransferSelect({
                          target: { value: selectedOption?.value },
                        });
                      }}
                      isSearchable={true}
                      isOptionDisabled={(option) => option.isDisabled} //approved oldTransferId marked
                    />
                  </div>

                  {/* ===================== Transfer Summary Box =================== */}
                  {selectedTransfer && (
                    <div className="mt-3 rounded-lg border border-primary-500 bg-white p-3 shadow-sm dark:bg-slate-900 md:col-span-2">
                      {/* <h6 className="mb-3 text-base font-semibold text-primary-500">
                        {t("transfer_summary")}
                      </h6> */}
                      <p className="mb-3 text-xs font-semibold text-primary-500">
                        Transfer Summary
                      </p>

                      {/* SUMMARY GRID */}
                      <div className="grid grid-cols-8 gap-2 text-xs">
                        <div>
                          <p className="font-semibold text-primary-600">
                            {t("transfer_id")}
                          </p>
                          <p className="mt-0.5">
                            {selectedTransfer.transferID}
                          </p>
                        </div>

                        <div>
                          <p className="font-semibold text-primary-600">
                            {t("date")}
                          </p>
                          <p className="mt-0.5">
                            {selectedTransfer.transferDate}
                          </p>
                        </div>

                        <div>
                          <p className="font-semibold text-primary-600">
                            {t("from")}
                          </p>
                          <p className="mt-0.5">
                            {selectedTransfer.transferFrom}
                          </p>
                        </div>

                        <div>
                          <p className="font-semibold text-primary-600">
                            {t("to")}
                          </p>
                          <p className="mt-0.5">
                            {selectedTransfer.transferTo}
                          </p>
                        </div>

                        <div>
                          <p className="font-semibold text-primary-600">
                            {t("transfer_for")}
                          </p>
                          <p className="mt-0.5">
                            {selectedTransfer.transferFor}
                          </p>
                        </div>

                        <div>
                          <p className="font-semibold text-primary-600">
                            {t("done_by")}
                          </p>
                          <p className="mt-0.5">{selectedTransfer.doneBy}</p>
                        </div>
                        <div>
                          <p className="font-semibold text-primary-600">
                            {t("request_id")}
                          </p>
                          <p className="mt-0.5">
                            {selectedTransfer.requestID || "-"}
                          </p>
                        </div>
                        <div className="">
                          <p className="font-semibold text-primary-600">
                            {t("note")}
                          </p>
                          <p className="mt-0.5">
                            {selectedTransfer.transferNote || "-"}
                          </p>
                        </div>
                      </div>

                      {/* ITEMS TABLE */}
                      {/* <h6 className="mt-4 text-base font-semibold text-primary-500">
                        {t("item_details")}
                      </h6> */}
                      <h6 className="mt-4 text-xs font-semibold text-primary-500">
                        Item Details
                      </h6>

                      <table className="mt-1 w-full border text-xs">
                        <thead className="bg-primary-500 text-white">
                          <tr>
                            <th className="border p-1">{t("item_id")}</th>
                            <th className="border p-1">{t("item_name")}</th>
                            <th className="border p-1">{t("category")}</th>
                            <th className="border p-1">{t("quantity")}</th>
                            <th className="border p-1">{t("batch")}</th>
                            <th className="border p-1">{t("quality")}</th>
                            <th className="border p-1">{t("unit")}</th>
                            <th className="border p-1">{t("average_price")}</th>
                          </tr>
                        </thead>

                        <tbody>
                          {selectedTransfer.items.map((it, index) => (
                            <tr
                              key={index}
                              className={
                                feedReceiveList[index]?.notFound
                                  ? "bg-red-100 font-semibold text-red-700"
                                  : ""
                              }
                            >
                              <td className="border p-1">{it.itemID}</td>
                              <td className="border p-1">
                                {it.itemName}
                                {feedReceiveList[index]?.notFound && (
                                  <span className="ml-1 text-xs text-red-600">
                                    ({t("not_found")})
                                  </span>
                                )}
                              </td>
                              <td className="border p-1">{it.itemCategory}</td>
                              <td className="border p-1">
                                {it.transferQuantity}
                              </td>
                              <td className="border p-1">{it.batchNo}</td>
                              <td className="border p-1">{it.quality}</td>
                              <td className="border p-1">{it.itemUnit}</td>
                              <td className="border p-1">{it.itemAvgPrice}</td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  )}
                </div>
              </div>
            </div>
          </div>

          {/*  */}
          <div className="flex items-center justify-between bg-white p-4 shadow dark:bg-[#0F172A]">
            <div className="flex w-full flex-col gap-x-2 gap-y-4 md:flex-row">
              <div className="flex flex-col gap-2 rounded border-[1px] border-primary-500 p-4 md:w-[20%]">
                <div className="mt-2 grid grid-cols-1 gap-2 md:grid-cols-2">
                  <Select
                    label={t("receive_store")}
                    options={toStores}
                    value={recStore}
                    onChange={(e) => setRecStore(e.target.value)}
                    required
                    disabled={true}
                  />
                  <Select
                    label={t("transfer_from")}
                    options={sectors}
                    value={transferFrom}
                    onChange={(e) => setTransferFrom(e.target.value)}
                    required
                    disabled={true}
                  />
                </div>
                <div className="mt-2 grid grid-cols-1 gap-4 md:grid-cols-1">
                  {/* <Select
                    label="Receive Head"
                    placeholder="Receive Head"
                    options={[
                      { label: "Sales Point", value: "Sales Point" },
                      {
                        label: "Farm",
                        value: "Farm",
                      },
                    ]}
                    value={recHead}
                    onChange={(e) => setRecHead(e.target.value)}
                    required
                    // disabled={true}
                  /> */}

                  <Textinput
                    label={t("challan_no")}
                    placeholder={t("challan_no")}
                    type="text"
                    value={chalanNo}
                    onChange={(e) => setChalanNo(e.target.value)}
                    required
                  />
                  <Textinput
                    label={t("receive_date")}
                    placeholder={t("receive_date")}
                    type="date"
                    value={date}
                    required
                    //onChange={(e) => setDate(e.target.value)}
                  />

                  {/* Is Labour Bill checkbox with note */}
                  {/* <div className="flex flex-col justify-center">
                    <div className="flex h-full items-center">
                      <Checkbox
                        label="Is Labour Bill"
                        type="checkbox"
                        value={isLabourBill}
                        onChange={() => {
                          const newVal = !isLabourBill;
                          setIsLabourBill(newVal);
                          if (!newVal) {
                            setUnLoadBy("");
                          }
                        }}
                        activeClass="outline-1 outline-primary-500 bg-primary-500"
                      />
                    </div>
                    <p className="ml-2 mt-1 text-xs text-red-500">
                      * যদি লেবার বিল না থাকে, তবে এই চেকবক্সটি আনচেক করুন।
                    </p>
                  </div> */}
                  {/* <Select
                    label="UnLoad By"
                    placeholder="UnLoad By"
                    options={labInfos}
                    // value={unLoadBy}
                    value={
                      labInfos.find((lab) => lab.value === unLoadBy) || null
                    }
                    onChange={(e) => setUnLoadBy(e.target.value)}
                  /> */}
                  <Textarea
                    label={t("remarks")}
                    placeholder={t("remarks_placeholder")}
                    value={remarks}
                    onChange={(e) => setRemarks(e.target.value)}
                  />
                </div>
              </div>
              <div className="flex w-full flex-col gap-1 rounded border border-primary-500 p-3 md:w-[80%]">
                {/* <h5 className="my-2">Add Items</h5> */}
                <div className="my-2 flex items-center justify-between">
                  <h5>{t("add_items")}</h5>

                  <Renderer permissions={[permissions.product.create]}>
                    <Link to="/product-create-form">
                      <Button
                        text={t("product")}
                        icon={"heroicons:plus"}
                        className="btn-sm bg-success-500"
                      />
                    </Link>
                  </Renderer>
                </div>

                {/* Scrollable wrapper */}
                <div
                  className="w-full overflow-x-auto"
                  style={{ scrollbarWidth: "none", msOverflowStyle: "none" }}
                >
                  {/* Hide scrollbar for Chrome, Safari and Opera */}
                  <style>
                    {`
                      div::-webkit-scrollbar {
                        display: none;
                      }
                    `}
                  </style>

                  {/* Header */}
                  <div className="grid min-w-[1000px] grid-cols-12 gap-1 border border-primary-500 bg-primary-500 p-2 text-center text-white">
                    <div className="col-span-2">{t("product")}</div>
                    <div>{t("old_product_id")}</div>
                    <div>{t("transfer_quantity_short")}</div>
                    {/* <div>T Qty(Bag)</div> */}
                    <div>{t("receive_quantity_short")}</div>
                    {/* <div>R Qty(Bag)</div> */}
                    <div>{t("deviation_quantity_short")}</div>
                    <div>{t("unit_cost")}</div>
                    <div className="col-span-2">{t("batch_no")}</div>
                    <div className="col-span-2">{t("serial_no")}</div>
                    <div>{t("note")}</div>
                  </div>

                  {/* Rows */}
                  {feedReceiveList.map((item, i) => (
                    <div
                      key={i}
                      className="grid min-w-[1000px] grid-cols-12 gap-1 border-b border-primary-500 p-2"
                    >
                      <div
                        className={`col-span-2 ${item.notFound ? "rounded border border-red-500" : ""}`}
                      >
                        <Select2
                          className="react-select"
                          classNamePrefix="select"
                          options={products}
                          name="productId"
                          value={
                            products.find((p) => p.value === item.productId) ||
                            null
                          }
                          isDisabled={true}
                        />
                      </div>
                      <div className="">
                        <div>
                          <Textinput
                            placeholder={t("old_product_id")}
                            name="oldProductId"
                            register={() => {}}
                            value={item.oldProductId}
                            dataIndex={i}
                            onChange={(e) => handleFieldChange(e, i)}
                            disabled={true}
                          />
                        </div>
                      </div>

                      <div className="text-center text-sm">
                        {/* <p>{item.trQty ? `${item.trQty} ` : "0 "}</p> */}
                        <p>
                          {item.trQty || 0}{" "}
                          {getUnitName(item.unitId, item.unitName)}
                        </p>
                      </div>

                      <div className="text-center text-sm">
                        {/* <p>{item.rQty ? `${item.rQty} ` : "0 "}</p> */}
                        <p>
                          {item.rQty || 0}{" "}
                          {getUnitName(item.unitId, item.unitName)}
                        </p>
                      </div>

                      {/* <div className="max-w-[70px]"> */}
                      <div>
                        <Textinput
                          placeholder={t("deviation_quantity_short")}
                          type="number"
                          name="deviationQty"
                          register={() => {}}
                          value={item.deviationQty}
                          dataIndex={i}
                          onChange={(e) => handleFieldChange(e, i)}
                        />
                      </div>
                      <div>
                        <Textinput
                          placeholder={t("unit_cost")}
                          type="number"
                          name="unitCost"
                          register={() => {}}
                          value={item.unitCost}
                          dataIndex={i}
                          onChange={(e) => handleFieldChange(e, i)}
                          disabled={true}
                        />
                      </div>
                      <div className="col-span-2">
                        <Textinput
                          placeholder={t("batch_no")}
                          type="text"
                          name="batchNo"
                          register={() => {}}
                          value={item.batchNo}
                          dataIndex={i}
                          onChange={(e) => handleFieldChange(e, i)}
                          disabled={true}
                        />
                      </div>
                      {/* <div>
                        <div>
                          <TagInput
                            value={item.sn} // array of SNs
                            onChange={(snArray) => handleSnChange(i, snArray)}
                            placeholder="Serial No..."
                          />
                        </div>
                      </div> */}
                      <div className="col-span-2 min-w-0 overflow-hidden">
                        <div className="flex min-w-0 items-center gap-2">
                          <input
                            type="checkbox"
                            className="h-4 w-4 shrink-0"
                            checked={!!item.autoSn}
                            onChange={(e) => toggleAutoSn(i, e.target.checked)}
                            title={t("auto_serial")}
                          />

                          <div className="min-w-0 flex-1 overflow-hidden">
                            <TagInput
                              value={item.sn}
                              onChange={(snArray) => handleSnChange(i, snArray)}
                              placeholder={t("serial_no")}
                            />
                          </div>
                        </div>
                      </div>

                      {/* <div>
                        <Textinput
                          placeholder={t("note")}
                          type="text"
                          name="note"
                          register={() => {}}
                          value={item.note}
                          dataIndex={i}
                          onChange={(e) => handleFieldChange(e, i)}
                        />
                      </div> */}
                      <div className="min-w-0 overflow-hidden">
                        <Textinput
                          placeholder={t("note")}
                          type="text"
                          name="note"
                          register={() => {}}
                          value={item.note}
                          dataIndex={i}
                          onChange={(e) => handleFieldChange(e, i)}
                        />
                      </div>
                    </div>
                  ))}
                </div>

                {/* Total Qty */}
                <div className="mt-4 flex justify-end gap-4">
                  <Textinput
                    label={t("total_receive_quantity")}
                    value={totalQty}
                    readOnly
                    className="text-sm font-bold"
                  />
                </div>
              </div>
            </div>
          </div>

          {/*  */}

          {success ? (
            <Alert label={success} className="alert-success my-2" />
          ) : null}
          {error ? <Alert label={error} className="alert-danger my-2" /> : null}

          <div className="flex justify-end gap-2">
            {/* <Button
              className="btn-danger my-2"
              onClick={() => {
                console.log("Handle Decline Clicked"); // Debug log
                handleDecline();
              }}
            >
              Decline
            </Button> */}
            <Button
              className="btn-primary my-2"
              type="submit"
              isLoading={loading}
            >
              {t("create")}
            </Button>
          </div>
        </div>
      </form>
    </div>
  );
};

export default FeedReceiveForm;
