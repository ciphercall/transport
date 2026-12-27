import { useEffect } from "react";
import { TrashIcon, PlusIcon } from "@heroicons/react/24/solid";
import {
  InputField,
  SelectField,
  UiSwitch,
} from "@/components/ui/FromField.jsx";
import { moduleType, RequestForType } from "@/data/selectDemoData.js";
import { useGlobalData } from "@/context/GlobalDataContext.jsx";
import { useTranslation } from "react-i18next";

export default function AddProduct({ formData, setFormData }) {
  const { t } = useTranslation("translation", { keyPrefix: "productStoreRequestPage.create" });
  const {
    employeesData,
    vehiclesData,
    vehicleProductsData,
    companiesData,
    unitData,
    fetchData,
  } = useGlobalData();

  useEffect(() => {
    if (employeesData.length === 0) fetchData("employees");
    if (companiesData.length === 0) fetchData("companies");
    if (vehiclesData.length === 0) fetchData("vehicles");
    if (vehicleProductsData.length === 0) fetchData("products");
    if (unitData.length === 0) fetchData("units");
  }, []);

  useEffect(() => {
    if (!formData.details || formData.details.length === 0) {
      setFormData((prev) => ({
        ...prev,
        details: [
          {
            product_id: "",
            unit_id: "",
            request_for_type: "",
            store_request_id: "",
            requested_qty: "",
            approved_qty: "",
            issued_qty: "",
            received_qty: "",
            pending_qty: "",
            reserved_qty: "",
            estimated_unit_cost: "",
            is_serial_required: false,
            is_batch_required: false,
          },
        ],
      }));
    }
  }, []);

  const handleChange = (index, e) => {
    const { name, value } = e.target || e;

    const updated = [...formData.details];
    updated[index][name] = value;

    setFormData((prev) => ({
      ...prev,
      details: updated,
    }));
  };

  const addRow = () => {
    const newRow = {
      product_id: "",
      unit_id: "",
      request_for_type: "",
      store_request_id: "",
      requested_qty: "",
      approved_qty: "",
      issued_qty: "",
      received_qty: "",
      pending_qty: "",
      reserved_qty: "",
      estimated_unit_cost: "",
    };

    setFormData((prev) => ({
      ...prev,
      details: [...prev.details, newRow],
    }));
  };

  const removeRow = (index) => {
    const updated = [...formData.details];
    updated.splice(index, 1);

    setFormData((prev) => ({
      ...prev,
      details: updated,
    }));
  };

  const handleSwitch = (index, field, value) => {
    const updated = [...formData.details];
    updated[index][field] = value;

    setFormData((prev) => ({
      ...prev,
      details: updated,
    }));
  };

  return (
    <div className="rounded-lg border border-emerald-600 p-5 shadow-sm dark:bg-emerald-950/30">
      <h2 className="mb-4 text-lg font-semibold">{t("productDetails")}</h2>

      <div className="space-y-5">
        {formData.details.map((item, index) => {
          const isLast = index === formData.details.length - 1;

          return (
            <div key={index} className="rounded border border-gray-400 p-4">
              {/* Header */}
              <div className="mb-3 flex items-center justify-between">
                <h3 className="text-sm font-semibold text-gray-600">
                  {t("detailNumber", { number: index + 1 })}
                </h3>

                {isLast ? (
                  <button
                    type="button"
                    onClick={addRow}
                    className="flex items-center gap-1 rounded-md bg-emerald-500 px-3 py-1 text-white hover:bg-emerald-600"
                  >
                    <PlusIcon className="h-4 w-4" />
                    {t("buttons.add")}
                  </button>
                ) : (
                  <button
                    type="button"
                    onClick={() => removeRow(index)}
                    className="flex items-center gap-1 rounded-md bg-red-500 px-3 py-1 text-white hover:bg-red-600"
                  >
                    <TrashIcon className="h-4 w-4" />
                    {t("buttons.delete")}
                  </button>
                )}
              </div>

              {/* Form Grid */}
              <div className="grid grid-cols-1 gap-3 md:grid-cols-3 lg:grid-cols-4">
                <div className="col-span-4 grid grid-cols-1 gap-3 sm:grid-cols-3 lg:grid-cols-4">
                  <SelectField
                    name="product_id"
                    value={item.product_id}
                    options={vehicleProductsData}
                    onChange={(e) => handleChange(index, e)}
                    placeholder={t("placeholders.selectProduct")}
                  />

                  <SelectField
                    name="unit_id"
                    value={item.unit_id}
                    options={unitData}
                    onChange={(e) => handleChange(index, e)}
                    placeholder={t("placeholders.selectUnit")}
                  />

                  {/*<SelectField*/}
                  {/*  name="store_request_id"*/}
                  {/*  value={item.store_request_id}*/}
                  {/*  options={moduleType}*/}
                  {/*  onChange={(e) => handleChange(index, e)}*/}
                  {/*  placeholder="Store Request"*/}
                  {/*/>*/}

                  <SelectField
                    name="request_for_type"
                    value={item.request_for_type}
                    options={RequestForType.map((option) => ({ ...option, label: t(`options.requestForType.${option.value}`) }))}
                    onChange={(e) => handleChange(index, e)}
                    placeholder={t("placeholders.selectRequestFor")}
                  />

                  <div className="flex items-center gap-8">
                    <div className="flex items-center gap-2">
                      <UiSwitch
                        enabled={item.is_serial_required}
                        setEnabled={(val) => handleSwitch(index, "is_serial_required", val)}
                      />
                      <span>{t("fields.serial")}</span>
                    </div>

                    <div className="flex items-center gap-2">
                      <UiSwitch
                        enabled={item.is_batch_required}
                        setEnabled={(val) => handleSwitch(index, "is_batch_required", val)}
                      />
                      <span>{t("fields.batch")}</span>
                    </div>
                  </div>
                </div>
                <div className="col-span-4 grid grid-cols-2 gap-3 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-7">
                  <InputField
                    name="requested_qty"
                    value={item.requested_qty}
                    type="text"
                    onChange={(e) => handleChange(index, e)}
                    placeholder={t("placeholders.requestedQty")}
                  />

                  <InputField
                    name="approved_qty"
                    value={item.approved_qty}
                    type="text"
                    onChange={(e) => handleChange(index, e)}
                    placeholder={t("placeholders.approvedQty")}
                  />

                  <InputField
                    name="issued_qty"
                    value={item.issued_qty}
                    type="text"
                    onChange={(e) => handleChange(index, e)}
                    placeholder={t("placeholders.issuedQty")}
                  />

                  <InputField
                    name="received_qty"
                    value={item.received_qty}
                    type="text"
                    onChange={(e) => handleChange(index, e)}
                    placeholder={t("placeholders.receivedQty")}
                  />

                  <InputField
                    name="pending_qty"
                    value={item.pending_qty}
                    type="text"
                    onChange={(e) => handleChange(index, e)}
                    placeholder={t("placeholders.pendingQty")}
                  />

                  <InputField
                    name="reserved_qty"
                    value={item.reserved_qty}
                    type="text"
                    onChange={(e) => handleChange(index, e)}
                    placeholder={t("placeholders.reservedQty")}
                  />

                  <InputField
                    name="estimated_unit_cost"
                    value={item.estimated_unit_cost}
                    type="text"
                    onChange={(e) => handleChange(index, e)}
                    placeholder={t("placeholders.unitCost")}
                  />
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
