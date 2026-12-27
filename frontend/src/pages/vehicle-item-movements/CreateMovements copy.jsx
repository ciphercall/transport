import { useState, useEffect } from "react";
import MovementsDetails from "@/pages/vehicle-item-movements/MovementsDetails.jsx";
import ProductDetails from "@/pages/vehicle-item-movements/ProductDetails.jsx";
import AddProduct from "@/pages/vehicle-item-movements/AddProduct.jsx";
import MaintenanceForm from "@/pages/vehicle-item-movements/from/MovementsFrom.jsx";
import OtherCost from "@/pages/vehicle-item-movements/OtherCost.jsx";
import { useGlobalStore } from "@/store/globalStore";
import VehicleItemMovementsService from "@/services/VehicleItemMovementsService.js";
import TVMaintenanceRequestService from "@/services/TVMaintenanceRequestService.js";
import ProductService from "@/services/ProductService.js";
import BackButton from "@/components/ui/BackButton.jsx";

const vehicleItemMovementsService = new VehicleItemMovementsService();
const tvMaintenanceRequestService = new TVMaintenanceRequestService();

export default function CreateMovements() {
  const [typeSelect, setTypeSelect] = useState("");
  const [productList, setProductList] = useState([]);

  const [formData, setFormData] = useState({
    company_id: "",
    module: "",
    trx_type: "",
    trx_date: new Date().toISOString().split("T")[0],
    sector_id: "",
    from_vehicle_id: "",
    to_vehicle_id: "",
    maintenance_job_id: "",
    note: "",
    other_cost: "",
    discount: "",
    tax: "",
    grand_total: "",
    details: [],
  });

  const movementsIds = useGlobalStore((state) => state.movementId);

  console.log("movementsIds", movementsIds);

  // Normalizing API response product
  const normalizeProduct = (product, selectedType) => {
    const firstSerial = product.serialList?.[0];
    const qty = Number(product.stockList?.[0]?.closing || 0);
    const unitPrice = Number(product.stockList?.[0]?.unitCost || 0);

    return {
      part_id: product.id,
      part_name: product.productName,
      unit: product.unitName,
      quantity: qty,
      unit_price: unitPrice,
      total_price: unitPrice * qty,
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
    if (!movementsIds) return;

    const fetchJob = async () => {
      try {
        const job = await vehicleItemMovementsService.getOne(movementsIds);
        if (!job) return;
        console.log("jobjhhjff", job);

        // Helper: fetch stockList for each detail
        const productService = new ProductService();

        const updatedDetails = await Promise.all(
          (job.details || []).map(async (d) => {
            try {
              // Fetch products for this subCategoryId
              const products =
                await productService.getVehicleSubCateProductApproveList(
                  d.subCategory?.id,
                  job.fromVehicle?.id,
                );

              // Find the matching product by part_id
              const product = products.find((p) => p.id === d.part_id);

              return {
                part_id: d.part_id,
                part_name: d.part_name,
                unit: d.unit,
                quantity: Number(d.qty),
                unit_price: Number(d.unit_price),
                total_price: Number(d.total_price),
                batch_no: d.batch_no || [],
                serial_no: d.serial_id || [],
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

        console.log("job1222", job);

        setFormData({
          company_id: job.company.id || "",
          module: job.module || "",
          trx_type: job.trxType || "",
          trx_date: job.trxDate || "",
          sector_id: job.sectorId || "",
          from_vehicle_id: job.fromVehicle.id || "",
          to_vehicle_id: job.toVehicle.id || "",
          maintenance_job_id: job.maintenanceJob.id || "",
          note: job.note || "",
          labor_cost: job.labor_cost || "",
          parts_cost: job.parts_cost || "",
          other_cost: job.other_cost || "",
          discount: job.discount || "",
          tax: job.tax || "",
          grand_total: job.grand_total || "",
          product_type: job.details[0]?.subCategory?.id || "",
          stockList: job.details[0]?.stockList || [],
          serialList: job.details[0]?.serialList || [],
          details: updatedDetails,
        });
      } catch (err) {
        console.error(err);
      }
    };

    fetchJob();
  }, [movementsIds]);

  useEffect(() => {
    if (!formData.product_type) return;

    const fetchProducts = async () => {
      const productService = new ProductService();

      try {
        // Fetch products based on typeSelect & sector
        const res = await productService.getVehicleSubCateProductApproveList(
          formData.product_type,
          formData?.from_vehicle_id,
        );

        setProductList(res);

        console.log("res", res);
      } catch (err) {
        console.error("Fetch product list error", err);
      }
    };

    fetchProducts();
  }, [formData.product_type, formData.sector_id, movementsIds]);

  // if select for the request then this request id fetch data or auto fill for the data
  useEffect(() => {
    if (!formData.maintenance_request_id) return;

    const fetchRequest = async () => {
      try {
        const request = await tvMaintenanceRequestService.getOne(
          formData.maintenance_request_id,
        );

        if (!request) return;

        console.log("request", request);

        setFormData((prev) => ({
          ...prev,
          vehicle_id: request.vehicle?.id || "",
          issue_type: request.issue_type || "",
          job_description: request.description || "",
        }));
      } catch (err) {
        console.error(err);
      }
    };

    fetchRequest();
  }, [formData.maintenance_request_id]);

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
        <BackButton link="/item-movements" />
      </div>
      <div className="grid grid-cols-1 space-y-4 md:grid-cols-3 md:gap-4 md:space-y-0">
        <div className="col-span-2">
          <MaintenanceForm
            formData={formData}
            setFormData={setFormData}
            selectedType={typeSelect}
            setTypeSelect={setTypeSelect}
          />
        </div>

        <div className="md:col-span-1">
          <MovementsDetails data={formData} />
        </div>
      </div>

      <div className="mt-10 rounded-lg shadow-lg md:bg-white md:p-4 md:dark:bg-emerald-800/20">
        <div className="grid grid-cols-1 gap-4 md:grid-cols-7">
          <div className="md:col-span-2">
            <ProductDetails
              productList={productList}
              selectedProducts={formData.details}
              onRowClick={handleAddRemoveProduct}
            />
          </div>

          <div className="md:col-span-5">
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
                clickedJobIds={movementsIds}
              />
            </div>
          </div>
        </div>
      </div>
    </>
  );
}
