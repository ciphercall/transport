import React, { useState, useEffect, useRef } from "react";
import VehicleDetails from "@/pages/maintenance/VehicleDetails.jsx";
import ProductDetails from "@/pages/maintenance/ProductDetails.jsx";
import AddProduct from "@/pages/maintenance/AddProduct.jsx";
import MaintenanceForm from "@/pages/maintenance/from/MaintenanceFrom.jsx";
import OtherCost from "@/pages/maintenance/OtherCost.jsx";
import { useGlobalStore } from "@/store/globalStore";
import TVMaintenanceJobService from "@/services/TVMaintenanceJobService";
import TVMaintenanceRequestService from "@/services/TVMaintenanceRequestService.js";
import ProductService from "@/services/ProductService.js";
import BackButton from "@/components/ui/BackButton.jsx";
import Modal from "@/components/ui/Modal.jsx";
import ProductForm from "@/pages/products/ProductForm.jsx";
import Create from "@/pages/tMaintenanceIssueTypes/Create.jsx";
// Redux
import { handleSidebarCollapsed } from "@/store/layout";
import { useDispatch } from "react-redux";
import { useTranslation } from "react-i18next";

const tvMaintenanceJobService = new TVMaintenanceJobService();
const tvMaintenanceRequestService = new TVMaintenanceRequestService();

export default function CreateMaintenance() {
  const { t } = useTranslation("translation", {
    keyPrefix: "createMaintenance",
  });
  const [typeSelect, setTypeSelect] = useState("");
  const [productList, setProductList] = useState([]);
  const [show, setShow] = useState("");
  const [reload, setReload] = useState(false);
  const [pro_id, setPro_id] = useState([]);
  //sidebar collapsed
  const dispatch = useDispatch();

  const [formData, setFormData] = useState({
    maintenance_request_id: "",
    workshop_id: "",
    vehicle_id: "",
    job_date: new Date().toISOString().split("T")[0],
    product_type: [],
    job_title: "",
    maintenanceOdometer: "0",
    job_description: "",
    job_type: "",
    labor_cost: "",
    parts_cost: "",
    other_cost: "",
    discount: "",
    tax: "",
    issue_type: "",
    mechanic_id: "",
    driver_id: "",
    performed_by: "",
    grand_total: "",
    sector_id: "",
    details: [],
  });
  const [activeAuthor, setActiveAuthor] = useState(false);
  const [error, setError] = useState("");

  const clickedJobIds = useGlobalStore((state) => state.clickedJobId);

  // ---------------------------
  // Guard: prevents the "auto-fill from maintenance request" effect
  // from re-running and overwriting the data we just loaded for EDIT MODE.
  // It's set to true right before the edit-load effect sets
  // formData.maintenance_request_id, and consumed (reset) the first time
  // the request-autofill effect sees that change.
  // ---------------------------
  const skipRequestAutoFillRef = useRef(false);

  const normalizeProduct = (product, selectedType) => {
    const stockList = Array.isArray(product.stockList) ? product.stockList : [];
    const serialList = Array.isArray(product.serialList)
      ? product.serialList
      : [];

    const availableSerials = serialList.filter(
      (serial) =>
        serial?.status === "in_stock" &&
        serial?.serial_no !== null &&
        serial?.serial_no !== undefined,
    );

    const initialQty = 1;
    let remainingQty = initialQty;
    let totalCost = 0;
    let allocatedQty = 0;
    const batchNumbers = [];

    for (const stock of stockList) {
      if (remainingQty <= 0) break;

      const closing = Math.max(0, Number(stock.closing || 0));
      const takeQty = Math.min(remainingQty, closing);

      if (takeQty <= 0) continue;

      totalCost += takeQty * Number(stock.unitCost || 0);
      allocatedQty += takeQty;
      remainingQty -= takeQty;

      if (stock.batchNo && !batchNumbers.includes(stock.batchNo)) {
        batchNumbers.push(stock.batchNo);
      }
    }

    const unitPrice =
      allocatedQty > 0
        ? Number((totalCost / allocatedQty).toFixed(2))
        : Number(stockList[0]?.unitCost || product.unitPrice || 0);

    return {
      part_id: Number(product.id),
      part_name: product.productName,
      unit: product.unitName,
      quantity: initialQty,
      unit_price: unitPrice,
      total_price: Number((unitPrice * initialQty).toFixed(2)),
      remarks: "",
      is_warranty: false,
      batch_no: batchNumbers,
      serial_no: availableSerials[0]?.serial_no
        ? [availableSerials[0].serial_no]
        : [],
      source: "stock",
      subCategoryId: Number(selectedType || product.childCategoryId),
      stockList,
      serialList,
      isAuthorized: product.isAuthorized,
    };
  };

  // Available quantity must come from the currently selected sector's
  // fresh stock response. For serial products, only in-stock serials count.
  const getAvailableStockQty = (product) => {
    const stockList = Array.isArray(product?.stockList)
      ? product.stockList
      : [];
    const serialList = Array.isArray(product?.serialList)
      ? product.serialList
      : [];

    const availableSerialQty = serialList.filter(
      (serial) =>
        serial?.status === "in_stock" &&
        serial?.serial_no !== null &&
        serial?.serial_no !== undefined,
    ).length;

    // When serial information exists, it is the safest availability source.
    if (serialList.length > 0) return availableSerialQty;

    const stockQtyFromBatches = stockList.reduce(
      (total, stock) => total + Math.max(0, Number(stock?.closing || 0)),
      0,
    );

    const physicalStock =
      stockQtyFromBatches > 0
        ? stockQtyFromBatches
        : Math.max(0, Number(product?.lastClosingBalance || 0));

    const pendingQty = Math.max(0, Number(product?.pendingQty || 0));

    return Math.max(0, physicalStock - pendingQty);
  };

  const normalizeRequestProduct = (product, requestItem) => {
    const requestedQty = Math.max(0, Number(requestItem?.qty || 0));
    const selectedType = Number(
      requestItem?.childCategoryId || product?.childCategoryId,
    );

    const normalized = normalizeProduct(product, selectedType);
    const stockList = Array.isArray(product?.stockList)
      ? product.stockList
      : [];
    const serialList = Array.isArray(product?.serialList)
      ? product.serialList
      : [];

    let remainingQty = requestedQty;
    let totalCost = 0;
    let allocatedQty = 0;
    const batchNumbers = [];

    for (const stock of stockList) {
      if (remainingQty <= 0) break;

      const closing = Math.max(0, Number(stock?.closing || 0));
      const takeQty = Math.min(remainingQty, closing);
      if (takeQty <= 0) continue;

      totalCost += takeQty * Number(stock?.unitCost || 0);
      allocatedQty += takeQty;
      remainingQty -= takeQty;

      if (stock?.batchNo && !batchNumbers.includes(stock.batchNo)) {
        batchNumbers.push(stock.batchNo);
      }
    }

    const unitPrice =
      allocatedQty > 0
        ? Number((totalCost / allocatedQty).toFixed(2))
        : Number(normalized.unit_price || requestItem?.unit_price || 0);

    const availableSerials = serialList
      .filter(
        (serial) =>
          serial?.status === "in_stock" &&
          serial?.serial_no !== null &&
          serial?.serial_no !== undefined,
      )
      .slice(0, requestedQty)
      .map((serial) => serial.serial_no);

    return {
      ...normalized,
      part_name: requestItem?.name || normalized.part_name,
      unit: requestItem?.unit || normalized.unit,
      quantity: requestedQty,
      unit_price: unitPrice,
      total_price: Number((unitPrice * requestedQty).toFixed(2)),
      batch_no: batchNumbers,
      serial_no: availableSerials,
      is_warranty: Boolean(requestItem?.is_warranty),
      remarks: requestItem?.remarks || "",
      source: requestItem?.source || "stock",
      subCategoryId: selectedType,
    };
  };

  // ---------------------------
  // Load job for EDIT MODE
  // ---------------------------
  useEffect(() => {
    if (!clickedJobIds) return;

    const fetchJob = async () => {
      try {
        const job = await tvMaintenanceJobService.getOne(clickedJobIds);
        if (!job) return;

        const productService = new ProductService();

        const updatedDetails = await Promise.all(
          (job.details || []).map(async (d) => {
            try {
              const products = clickedJobIds
                ? await productService.getSubCateProductApproveListUpdateM(
                    d.childCategory?.id ?? d.subCategory?.id,
                    job.sector?.id,
                    job.vehicle?.id,
                  )
                : await productService.getSubCateProductApproveList(
                    d.childCategory?.id ?? d.subCategory?.id,
                    job.sector?.id,
                  );

              const product = products.find(
                (item) => Number(item.id) === Number(d.part_id),
              );

              return {
                id: d.id,
                part_id: d.part_id,
                part_name: d.part_name,
                unit: d.unit,
                quantity: Number(d.quantity),
                unit_price: Number(d.unit_price),
                total_price: Number(d.total_price),
                batch_no: d.batch_no || [],
                serial_no: d.serial_no || [],
                is_warranty: d.is_warranty,
                remarks: d.remarks,
                source: d.source,
                subCategoryId: d.childCategory?.id ?? d.subCategory?.id,
                stockList: product?.stockList || [],
                serialList: product?.serialList || [],
              };
            } catch (err) {
              console.error(
                "Error fetching product for detail:",
                d.part_id,
                err,
              );
              return {
                ...d,
                stockList: [],
                serialList: [],
              };
            }
          }),
        );

        const editProductTypeIds = [
          ...new Set(
            updatedDetails
              .map((detail) => Number(detail.subCategoryId))
              .filter(Number.isFinite),
          ),
        ];

        // Product filter is optional. Keep it empty so all products from the
        // selected product types remain visible in edit mode.
        setPro_id([]);
        setTypeSelect(editProductTypeIds);

        // 🔒 Mark that the upcoming maintenance_request_id change (set below)
        // should NOT trigger the request-autofill effect.
        skipRequestAutoFillRef.current = Boolean(job.mRequest?.id);

        setFormData({
          maintenance_request_id: job.mRequest?.id || "",
          workshop_id: job.workshop?.id || "",
          vehicle_id: job.vehicle?.id || "",
          job_date: job.job_date || "",
          job_title: job.job_title || "",
          maintenanceOdometer: job.maintenanceOdometer || "0",
          job_description: job.job_description || "",
          job_type: job.job_type || "",
          labor_cost: job.labor_cost || "",
          parts_cost: job.parts_cost || "",
          other_cost: job.other_cost || "",
          discount: job.discount || "",
          tax: job.tax || "",
          issue_type: job.issueType?.map((e) => e.id) || "",
          mechanic_id: job.employee?.employeeId || "",
          driver_id: job.driver?.employeeId || "",
          performed_by: job.vendor?.id || "",
          grand_total: job.grand_total || "",
          product_type: editProductTypeIds,
          sector_id: job.sector?.id || "",
          details: updatedDetails,
        });
      } catch (err) {
        console.error(err);
      }
    };

    fetchJob();
  }, [clickedJobIds]);

  // ---------------------------
  // Fetch every product under every selected product type.
  // Works for manual type selection, request auto-fill and edit mode.
  // ---------------------------
  useEffect(() => {
    const productTypeIds = [
      ...new Set(
        (Array.isArray(formData.product_type)
          ? formData.product_type
          : formData.product_type
            ? [formData.product_type]
            : []
        )
          .map(Number)
          .filter((id) => Number.isFinite(id) && id > 0),
      ),
    ];

    if (!formData.sector_id || productTypeIds.length === 0) {
      setProductList([]);
      return;
    }

    let cancelled = false;

    const fetchProducts = async () => {
      const productService = new ProductService();

      try {
        const resultsPerType = await Promise.all(
          productTypeIds.map((productTypeId) =>
            clickedJobIds
              ? productService.getSubCateProductApproveListUpdateM(
                  productTypeId,
                  formData.sector_id,
                  formData.vehicle_id,
                )
              : productService.getSubCateProductApproveList(
                  productTypeId,
                  formData.sector_id,
                ),
          ),
        );

        const allProducts = resultsPerType.flatMap((response) => {
          if (Array.isArray(response?.data)) return response.data;
          return Array.isArray(response) ? response : [];
        });

        const uniqueProducts = Array.from(
          new Map(
            allProducts
              .filter(
                (product) =>
                  product &&
                  Number.isFinite(Number(product.id)) &&
                  Number(product.id) > 0,
              )
              .map((product) => [Number(product.id), product]),
          ).values(),
        );

        if (!cancelled) {
          setProductList(uniqueProducts);
          setError("");
        }
      } catch (error) {
        console.error("Fetch product list error:", error);

        if (!cancelled) {
          setProductList([]);
          setError(t("load_products_failed"));
        }
      }
    };

    fetchProducts();

    return () => {
      cancelled = true;
    };
  }, [
    formData.product_type,
    formData.sector_id,
    formData.vehicle_id,
    clickedJobIds,
    reload,
  ]);

  // ---------------------------
  // Auto-fill from maintenance request.
  // Sector must be selected first so request products can be checked against
  // that sector's fresh stock/serial response. Low or zero stock only shows a
  // warning; it never prevents a requested product from being added.
  // ---------------------------
  useEffect(() => {
    if (!formData.maintenance_request_id) return;

    if (skipRequestAutoFillRef.current) {
      skipRequestAutoFillRef.current = false;
      return;
    }

    if (!formData.sector_id) {
      setError(t("select_sector_first"));
      setProductList([]);
      setFormData((prev) => ({
        ...prev,
        details: [],
      }));
      return;
    }

    let cancelled = false;

    const fetchRequest = async () => {
      try {
        const request = await tvMaintenanceRequestService.getOne(
          formData.maintenance_request_id,
        );

        if (!request || cancelled) return;

        const requestedParts = Array.isArray(request.requested_parts)
          ? request.requested_parts
          : [];

        const requestProductTypeIds = [
          ...new Set(
            requestedParts
              .map((item) => Number(item?.childCategoryId))
              .filter((id) => Number.isFinite(id) && id > 0),
          ),
        ];

        const productService = new ProductService();
        const responses = await Promise.all(
          requestProductTypeIds.map((productTypeId) =>
            productService.getSubCateProductApproveList(
              productTypeId,
              formData.sector_id,
            ),
          ),
        );

        if (cancelled) return;

        const freshSectorProducts = responses.flatMap((response) => {
          if (Array.isArray(response?.data)) return response.data;
          return Array.isArray(response) ? response : [];
        });

        const productById = new Map(
          freshSectorProducts
            .filter((product) => Number(product?.id) > 0)
            .map((product) => [Number(product.id), product]),
        );

        const stockWarnings = [];
        const requestDetails = requestedParts
          .map((item) => {
            const productId = Number(item?.partId);
            const sectorProduct = productById.get(productId);
            const requestedQty = Math.max(0, Number(item?.qty || 0));

            if (
              !Number.isFinite(productId) ||
              productId <= 0 ||
              requestedQty <= 0
            ) {
              return null;
            }

            const availableQty = sectorProduct
              ? getAvailableStockQty(sectorProduct)
              : 0;

            if (!sectorProduct || availableQty < requestedQty) {
              stockWarnings.push(
                `${item?.name || `${t("product")} #${productId}`} (${t("need")} ${requestedQty}, ${t("available")} ${availableQty})`,
              );
            }

            // Always add the request product. When the sector API does not
            // return it (for example, zero stock), use request data as a
            // fallback while keeping stock/serial lists empty.
            const productForDetails = sectorProduct || {
              id: productId,
              productName: item?.name || `${t("product")} #${productId}`,
              unitName: item?.unit || "",
              childCategoryId: Number(item?.childCategoryId),
              stockList: [],
              serialList: [],
              unitPrice: Number(item?.unit_price || 0),
              lastClosingBalance: 0,
              pendingQty: 0,
            };

            return normalizeRequestProduct(productForDetails, item);
          })
          .filter(Boolean);

        setPro_id(requestDetails.map((detail) => detail.part_id));
        setTypeSelect(requestProductTypeIds);

        setFormData((prev) => ({
          ...prev,
          vehicle_id: request.vehicle?.id || "",
          issue_type: request.issue_type || [],
          workshop_id: request.workshop?.id || "",
          driver_id: request.employee?.employeeId || "",
          maintenanceOdometer: request.maintenanceOdometer || "0",
          job_description: request.description || "",
          product_type: requestProductTypeIds,
          request_produt_type: requestProductTypeIds,
          details: requestDetails,
        }));

        setError(
          stockWarnings.length > 0
            ? `${t("stock_warning")}: ${stockWarnings.join(", ")}`
            : "",
        );
      } catch (error) {
        console.error("Failed to load maintenance request:", error);
        if (!cancelled) setError(t("load_request_failed"));
      }
    };

    fetchRequest();

    return () => {
      cancelled = true;
    };
  }, [formData.maintenance_request_id, formData.sector_id]);

  // ---------------------------
  // Add/remove a product detail by clicking the product row.
  // ---------------------------
  const handleAddRemoveProduct = (product) => {
    const productId = Number(product.id);

    setFormData((prev) => {
      const exists = (prev.details || []).some(
        (detail) => Number(detail.part_id) === productId,
      );

      return {
        ...prev,
        details: exists
          ? prev.details.filter(
              (detail) => Number(detail.part_id) !== productId,
            )
          : [
              ...prev.details,
              normalizeProduct(product, product.childCategoryId),
            ],
      };
    });
  };

  const removeProduct = (partId) => {
    const productId = Number(partId);

    setFormData((prev) => ({
      ...prev,
      details: (prev.details || []).filter(
        (detail) => Number(detail.part_id) !== productId,
      ),
    }));
  };

  // ---------------------------
  // UPDATE QUANTITY & BATCH
  // ---------------------------
  const updateQuantity = (partId, { field, value }) => {
    const targetPartId = Number(partId);

    setFormData((prev) => ({
      ...prev,
      details: (prev.details || []).map((product) => {
        if (Number(product.part_id) !== targetPartId) return product;

        const stockList = Array.isArray(product.stockList)
          ? product.stockList
          : [];
        const serialList = Array.isArray(product.serialList)
          ? product.serialList
          : [];
        const updated = { ...product };

        const calculateStockCost = (qty, allowedBatchNumbers = null) => {
          let remainingQty = Math.max(0, Number(qty || 0));
          let totalCost = 0;
          let allocatedQty = 0;
          const usedBatches = [];

          const usableStocks = allowedBatchNumbers
            ? stockList.filter((stock) =>
                allowedBatchNumbers.includes(stock.batchNo),
              )
            : stockList;

          for (const stock of usableStocks) {
            if (remainingQty <= 0) break;

            const closing = Math.max(0, Number(stock.closing || 0));
            const takeQty = Math.min(remainingQty, closing);
            if (takeQty <= 0) continue;

            totalCost += takeQty * Number(stock.unitCost || 0);
            allocatedQty += takeQty;
            remainingQty -= takeQty;

            if (stock.batchNo && !usedBatches.includes(stock.batchNo)) {
              usedBatches.push(stock.batchNo);
            }
          }

          return {
            unitPrice:
              allocatedQty > 0
                ? Number((totalCost / allocatedQty).toFixed(2))
                : Number(product.unit_price || stockList[0]?.unitCost || 0),
            usedBatches,
          };
        };

        if (field === "serial_no") {
          const selectedSerials = Array.isArray(value) ? value : [];
          const { unitPrice, usedBatches } = calculateStockCost(
            selectedSerials.length,
          );

          updated.serial_no = selectedSerials;
          updated.quantity = selectedSerials.length;
          updated.batch_no = usedBatches;
          updated.unit_price = unitPrice;
          updated.total_price = Number(
            (unitPrice * selectedSerials.length).toFixed(2),
          );

          return updated;
        }

        if (field === "quantity") {
          let quantity = Math.max(0, Number(value || 0));

          const availableSerials = serialList
            .filter(
              (serial) =>
                serial?.status === "in_stock" &&
                serial?.serial_no !== null &&
                serial?.serial_no !== undefined,
            )
            .map((serial) => serial.serial_no);

          if (availableSerials.length > 0) {
            quantity = Math.floor(quantity);
            updated.serial_no = availableSerials.slice(0, quantity);
          }

          const { unitPrice, usedBatches } = calculateStockCost(quantity);

          updated.quantity = quantity;
          updated.batch_no = usedBatches;
          updated.unit_price = unitPrice;
          updated.total_price = Number((unitPrice * quantity).toFixed(2));

          return updated;
        }

        if (field === "batch_no") {
          const selectedBatches = Array.isArray(value) ? value : [];
          const { unitPrice } = calculateStockCost(
            updated.quantity,
            selectedBatches,
          );

          updated.batch_no = selectedBatches;
          updated.unit_price = unitPrice;
          updated.total_price = Number(
            (unitPrice * Number(updated.quantity || 0)).toFixed(2),
          );

          return updated;
        }

        return product;
      }),
    }));
  };

  const upDatePrice = (part_id, value) => {
    setFormData((prev) => ({
      ...prev,
      details: prev.details.map((product) =>
        Number(product.part_id) === Number(part_id)
          ? {
              ...product,
              unit_price: Number(value || 0),
              total_price: Number(
                (Number(value || 0) * Number(product.quantity || 0)).toFixed(2),
              ),
            }
          : product,
      ),
    }));
  };

  // ---------------------------
  // sidebar collapsed
  // ---------------------------
  useEffect(() => {
    dispatch(handleSidebarCollapsed(true));
    return () => {
      dispatch(handleSidebarCollapsed(false));
    };
  }, [dispatch]);

  // ---------------------------
  // UI RENDER
  // ---------------------------
  return (
    <>
      <div className="my-4 flex justify-end gap-4">
        <BackButton link="/maintenance-types" />
      </div>
      <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
        <div className="col-span-2">
          <MaintenanceForm
            formData={formData}
            setFormData={setFormData}
            selectedType={typeSelect}
            setTypeSelect={setTypeSelect}
            setPro_id={setPro_id}
            setShow={setShow}
            show={show}
            reload={reload}
            setReload={setReload}
            setError={setError}
            error={error}
          />
        </div>

        <div className="col-span-1">
          <VehicleDetails data={formData} />
        </div>
      </div>

      <div className="mt-10 rounded-lg bg-white p-4 shadow-lg dark:bg-emerald-800/20">
        <div className="grid-cols-7 gap-4 space-y-6 md:space-y-0 xl:grid">
          <div className="col-span-2">
            <ProductDetails
              productList={productList}
              selectedProducts={formData.details}
              onRowClick={handleAddRemoveProduct}
              clickedJobIds={clickedJobIds}
              formData={formData}
              setError={setError}
              setFormData={setFormData}
              setShow={setShow}
              pro_id={pro_id}
              setPro_id={setPro_id}
              reload={reload}
            />
          </div>

          <div className="col-span-5">
            <AddProduct
              details={formData.details}
              removeProduct={removeProduct}
              updateQuantity={updateQuantity}
              upDatePrice={upDatePrice}
              setActiveAuthor={setActiveAuthor}
              activeAuthor={activeAuthor}
            />

            <div className="mt-4 flex justify-end">
              <OtherCost
                setProductType={setTypeSelect}
                formData={formData}
                setFormData={setFormData}
                setProductList={setProductList}
                clickedJobIds={clickedJobIds}
                activeAuthor={activeAuthor}
                setActiveAuthor={setActiveAuthor}
              />
            </div>
          </div>
        </div>
      </div>

      <Modal
        activeModal={show === "product" || show === "issueType"}
        onClose={() => setShow("")}
        title={
          show === "product" ? t("add_new_product") : t("add_new_issue_type")
        }
        centered
        className="max-w-2xl rounded-xl md:max-w-4xl xl:max-w-6xl"
        labelClass="hidden"
      >
        {show === "product" && (
          <ProductForm
            poweredBy="maintenance"
            setReload={setReload}
            setShow={setShow}
          />
        )}
        {show === "issueType" && (
          <Create setShow={setShow} handleReload={() => setReload(true)} />
        )}
      </Modal>
    </>
  );
}
