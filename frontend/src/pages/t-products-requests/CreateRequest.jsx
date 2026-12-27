import { useState, useEffect } from "react";
import MovementsDetails from "@/pages/t-products-requests/MovementsDetails.jsx";
import ProductDetails from "@/pages/t-products-requests/ProductDetails.jsx";
import AddProduct from "@/pages/t-products-requests/AddProduct.jsx";
import MaintenanceForm from "@/pages/t-products-requests/from/RequestFrom.jsx"
import OtherCost from "@/pages/t-products-requests/OtherCost.jsx";
import { useGlobalStore } from "@/store/globalStore";
import VehicleItemMovementsService from "@/services/VehicleItemMovementsService.js";
import TVMaintenanceRequestService from "@/services/TVMaintenanceRequestService.js";
import ProductService from "@/services/ProductService.js";
import BackButton from "@/components/ui/BackButton.jsx";
import TStoreRequestService from "@/services/TStoreRequestService.js";

const vehicleItemMovementsService = new VehicleItemMovementsService();
const tvMaintenanceRequestService = new TVMaintenanceRequestService();
const tStoreRequestService = new TStoreRequestService();

export default function CreateRequest() {
  const [typeSelect, setTypeSelect] = useState("");
  const [productList, setProductList] = useState([]);

  const [formData, setFormData] = useState({
    company_id: "",
    sector_id: "",
    department_id: "",
    vehicle_id: "",
    maintenance_job_id: "",
    source_warehouse_id: "",
    destination_warehouse_id: "",
    request_date: new Date().toISOString().split("T")[0],
    needed_by_date: new Date().toISOString().split("T")[0],
    request_type: "",
    destination_type: "",
    priority: "",
    purpose: "",
    remarks: "",
    total_items: "",
    total_requested_qty: "",
    estimated_value: "",
    rejection_reason: "",
    details: [],
  });

  const reqId = useGlobalStore((state) => state.reqId);

  console.log("movementsIds", reqId);

  useEffect(() => {
    if (!reqId) return;

    const fetchJob = async () => {
      try {
        const job = await tStoreRequestService.getOne(reqId);
        if (!job) return;

        console.log("EDIT JOB", job);

        const updatedDetails = (job.details || []).map((d) => {
          return {
            product_id: d.product?.id || "",
            unit_id: d.unit?.id || "",
            request_for_type: d.requestForType || "",

            store_request_id: d.storeRequest?.id || "",

            requested_qty: Number(d.requestedQty) || "",
            approved_qty: Number(d.approvedQty) || "",
            issued_qty: Number(d.issuedQty) || "",
            received_qty: Number(d.receivedQty) || "",
            pending_qty: Number(d.pendingQty) || "",
            reserved_qty: Number(d.reservedQty) || "",

            estimated_unit_cost: Number(d.estimatedUnitCost) || "",

            is_serial_required: d.isSerialRequired || false,
            is_batch_required: d.isBatchRequired || false,
          };
        });

        setFormData({
          company_id: job.company?.id || "",
          sector_id: job.sector?.id || "",
          department_id: job.department?.id || "",
          vehicle_id: job.vehicle?.id || "",
          maintenance_job_id: job.maintenanceJob?.id || "",

          source_warehouse_id: job.srcWarehouse?.id || "",
          destination_warehouse_id: job.desWarehouse?.id || "",

          request_date: job.requestDate || "",
          needed_by_date: job.neededByDate || "",

          request_type: job.requestType || "",
          destination_type: job.destinationType || "",

          priority: job.priority || "",
          purpose: job.purpose || "",
          remarks: job.remarks || "",

          total_items: job.totalItems || "",
          total_requested_qty: job.totalRequestedQty || "",
          estimated_value: job.estimatedValue || "",

          rejection_reason: job.rejectionReason || "",

          details: updatedDetails,
        });
      } catch (err) {
        console.error("Edit mode load error:", err);
      }
    };

    fetchJob();
  }, [reqId]);

  useEffect(() => {
    const fetchProducts = async () => {
      const productService = new ProductService();

      try {
        const results = await Promise.all(
          formData.details.map(async (item) => {
            if (!item.product_id) return null;

            const res = await productService.getByProductHistory(
              item.product_id,
            );

            return {
              product_id: item.product_id,
              data: res,
            };
          }),
        );

        const filtered = results.filter(Boolean);

        setProductList(filtered);

        console.log("products", filtered);
      } catch (err) {
        console.error("Fetch product list error", err);
      }
    };

    if (formData.details?.length) {
      fetchProducts();
    }
  }, [formData.details]);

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
  // UI RENDER
  // ---------------------------
  return (
    <>
      <div className="my-4 flex justify-end gap-4">
        <BackButton link="/product-store-request" />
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
          <ProductDetails productList={productList} data={formData} />
        </div>
      </div>

      <div className="mt-10 rounded-lg bg-white p-4 shadow-lg dark:bg-emerald-800/20">
        <div className="grid gap-4">
          <div>
            <AddProduct
              details={formData.details}
              formData={formData}
              setFormData={setFormData}
            />

            <div className="mt-4 flex justify-end">
              <OtherCost
                setProductType={setTypeSelect}
                formData={formData}
                setFormData={setFormData}
                setProductList={setProductList}
                clickedJobIds={reqId}
              />
            </div>
          </div>
        </div>
      </div>
    </>
  );
}
