import { useState, useEffect } from "react";
import VehicleDetails from "@/pages/maintenance/VehicleDetails.jsx";
import ProductDetails from "@/pages/maintenance/ProductDetails.jsx";
import AddProduct from "@/pages/maintenance/AddProduct.jsx";
import MaintenanceForm from "@/pages/maintenance/from/MaintenanceFrom.jsx";
import OtherCost from "@/pages/maintenance/OtherCost.jsx";
import { useGlobalStore } from "@/store/globalStore";
import TVMaintenanceJobService from "@/services/TVMaintenanceJobService";
import ProductService from "@/services/ProductService.js";
import BackButton from "@/components/ui/BackButton.jsx";

const tvMaintenanceJobService = new TVMaintenanceJobService();

export default function CreateMaintenance() {
  const [typeSelect, setTypeSelect] = useState("");
  const [productList, setProductList] = useState([]);

  const [formData, setFormData] = useState({
    maintenance_request_id: "",
    workshop_id: "",
    vehicle_id: "",
    job_date: new Date().toISOString().split("T")[0],
    product_type: "",
    job_title: "",
    job_description: "",
    job_type: "",
    labor_cost: "",
    parts_cost: "",
    other_cost: "",
    discount: "",
    tax: "",
    issue_type: "",
    mechanic_id: "",
    performed_by: "",
    grand_total: "",
    sector_id: "",
    details: [],
  });

  const clickedJobIds = useGlobalStore((state) => state.clickedJobId);

  // Normalizing API response product
  const normalizeProduct = (product, selectedType) => {
    const firstSerial = product.serialList?.[0];

    return {
      part_id: product.id,
      part_name: product.productName,
      unit: product.unitName,
      quantity: 1,
      unit_price: 0,
      total_price: 0,
      remarks: "",
      is_warranty: false,

      // ✅ auto batch & serial for 1 qty
      batch_no: product.stockList?.[0] ? [product.stockList[0].batchNo] : [],

      serial_no: firstSerial ? [firstSerial.serial_no] : [],

      source: "stock",
      subCategoryId: selectedType,
      stockList: product.stockList || [],
      serialList: product.serialList || [],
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
        console.log("jobjhhjff", job);

        // Helper: fetch stockList for each detail
        const productService = new ProductService();

        const updatedDetails = await Promise.all(
          (job.details || []).map(async (d) => {
            try {
              // Fetch products for this subCategoryId
              const products =
                await productService.getSubCateProductApproveList(
                  d.subCategory?.id,
                  job.sector?.id,
                );

              // Find the matching product by part_id
              const product = products.find((p) => p.id === d.part_id);

              return {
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
                subCategoryId: d.subCategory?.id,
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

        setFormData({
          maintenance_request_id: job.mRequest?.id || "",
          workshop_id: job.workshop?.id || "",
          vehicle_id: job.vehicle?.id || "",
          job_date: job.job_date || "",
          job_title: job.job_title || "",
          job_description: job.job_description || "",
          job_type: job.job_type || "",
          labor_cost: job.labor_cost || "",
          parts_cost: job.parts_cost || "",
          other_cost: job.other_cost || "",
          discount: job.discount || "",
          tax: job.tax || "",
          issue_type: job.issue_type || "",
          mechanic_id: job.employee?.id || "",
          performed_by: job.vendor?.id || "",
          grand_total: job.grand_total || "",
          product_type: job.details[0]?.subCategory?.id || "",
          stockList: job.details[0]?.stockList || [],
          serialList: job.details[0]?.serialList || [],
          sector_id: job.sector?.id || "",
          details: updatedDetails,
        });
      } catch (err) {
        console.error(err);
      }
    };

    fetchJob();
  }, [clickedJobIds]);

  useEffect(() => {
    if (!formData.product_type) return;

    const fetchProducts = async () => {
      const productService = new ProductService();

      try {
        // Fetch products based on typeSelect & sector
        const res = await productService.getSubCateProductApproveList(
          formData.product_type,
          formData?.sector_id,
        );

        setProductList(res);

        console.log("res", res);
      } catch (err) {
        console.error("Fetch product list error", err);
      }
    };

    fetchProducts();
  }, [formData.product_type, formData.sector_id, clickedJobIds]);

  console.log("pro", productList);

  // ---------------------------
  // ADD REMOVE PRODUCT
  // ---------------------------
  const handleAddRemoveProduct = (product) => {
    const exists = formData.details.some((d) => d.part_id === product.id);

    if (exists) {
      setFormData((prev) => ({
        ...prev,
        details: prev.details.filter((d) => d.part_id !== product.id),
      }));
    } else {
      setFormData((prev) => ({
        ...prev,
        details: [...prev.details, normalizeProduct(product, typeSelect)],
      }));
    }
  };

  const removeProduct = (part_id) => {
    setFormData((prev) => ({
      ...prev,
      details: prev.details.filter((d) => d.part_id !== part_id),
    }));
  };

  // ---------------------------
  // UPDATE QUANTITY & BATCH
  // ---------------------------

  const updateQuantity = (partId, { field, value }) => {
    setFormData((prev) => ({
      ...prev,
      details: prev.details.map((p) => {
        if (p.part_id !== partId) return p;

        const stockList = p.stockList || [];
        const serialList = p.serialList || [];

        let updated = { ...p };

        // ==============================
        // 🔹 MANUAL SERIAL CHANGE
        // ==============================
        if (field === "serial_no") {
          const selectedSerials = value || [];

          updated.serial_no = selectedSerials;
          updated.quantity = selectedSerials.length;

          let remaining = selectedSerials.length;
          let totalCost = 0;
          let batchArr = [];

          for (const stock of stockList) {
            if (remaining <= 0) break;
            const take = Math.min(remaining, Number(stock.closing));
            totalCost += take * Number(stock.unitCost);
            batchArr.push(stock.batchNo);
            remaining -= take;
          }

          updated.batch_no = batchArr;

          const unitPrice =
            updated.quantity > 0
              ? totalCost / updated.quantity
              : Number(stockList[0]?.unitCost || 0);

          updated.unit_price = Number(unitPrice.toFixed(2));
          updated.total_price = Number(
            (updated.unit_price * updated.quantity).toFixed(2),
          );

          return updated;
        }

        // ==============================
        // 🔹 MANUAL QUANTITY CHANGE
        // ==============================
        if (field === "quantity") {
          const qty = Number(value);

          // ✅ ONLY AVAILABLE SERIALS
          const availableSerials = serialList
            .filter(
              (s) =>
                s.status === "in_stock" &&
                s.serial_no !== null &&
                s.serial_no !== undefined,
            )
            .map((s) => s.serial_no);

          updated.quantity = qty;

          // ✅ AUTO SYNC SERIAL
          updated.serial_no = availableSerials.slice(0, qty);

          let remaining = qty;
          let totalCost = 0;
          let batchArr = [];

          for (const stock of stockList) {
            if (remaining <= 0) break;
            const take = Math.min(remaining, Number(stock.closing));
            totalCost += take * Number(stock.unitCost);
            batchArr.push(stock.batchNo);
            remaining -= take;
          }

          updated.batch_no = batchArr;

          const unitPrice =
            qty > 0 ? totalCost / qty : Number(stockList[0]?.unitCost || 0);

          updated.unit_price = Number(unitPrice.toFixed(2));
          updated.total_price = Number((updated.unit_price * qty).toFixed(2));

          return updated;
        }

        // ==============================
        // 🔹 MANUAL BATCH CHANGE
        // ==============================
        if (field === "batch_no") {
          const selected = value;
          updated.batch_no = selected;

          const selectedStocks = stockList.filter((s) =>
            selected.includes(s.batchNo),
          );

          let totalQty = 0;
          let totalCost = 0;

          selectedStocks.forEach((s) => {
            totalQty += Number(s.closing);
            totalCost += Number(s.closing) * Number(s.unitCost);
          });

          if (totalQty > 0) {
            const weightedAvg = Math.floor((totalCost / totalQty) * 100) / 100;

            updated.unit_price = weightedAvg;
            updated.total_price =
              Math.floor(weightedAvg * updated.quantity * 100) / 100;
          }

          return updated;
        }

        return p;
      }),
    }));
  };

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
          />
        </div>

        <div className="col-span-1">
          <VehicleDetails />
        </div>
      </div>

      <div className="mt-10 rounded-lg bg-white p-4 shadow-lg dark:bg-emerald-800/20">
        <div className="grid grid-cols-7 gap-4">
          <div className="col-span-2">
            <ProductDetails
              productList={productList}
              selectedProducts={formData.details}
              onRowClick={handleAddRemoveProduct}
            />
          </div>

          <div className="col-span-5">
            <AddProduct
              details={formData.details}
              removeProduct={removeProduct}
              updateQuantity={updateQuantity}
              // serialNo={demoSrialNo}
            />

            <div className="mt-4 flex justify-end">
              <OtherCost
                setProductType={setTypeSelect}
                formData={formData}
                setFormData={setFormData}
                setProductList={setProductList}
                clickedJobIds={clickedJobIds}
              />
            </div>
          </div>
        </div>
      </div>
    </>
  );
}
