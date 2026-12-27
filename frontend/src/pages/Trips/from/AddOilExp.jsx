import React, { useEffect, useState } from "react";
import ModalTable from "@/pages/Trips/from/ModalTable.jsx";
import {
  DatePickerField,
  InputField,
  LabelField,
  SelectField,
  TextareaField,
} from "@/components/ui/FromField.jsx";
import { PencilSquareIcon, TrashIcon } from "@heroicons/react/16/solid";
import { BTR, TD } from "@/components/ui/newTable/TableUi.jsx";
import { useGlobalData } from "@/context/GlobalDataContext.jsx";
import { toast } from "react-toastify";
import FuelIssueService from "@/services/FuelIssueService.js";
import FuelService from "@/services/FuelService.js";
import TripServices from "@/services/TripServices.js";
import { useTranslation } from "react-i18next";
import dayjs from "dayjs";

const fuelIssueService = new FuelIssueService();
const fuelService = new FuelService();
const tripService = new TripServices();

const createEmptyForm = () => ({
  vehicle_id: "",
  driver_id: "",
  fuel_name: "",
  issue_date: dayjs().format("YYYY-MM-DD"),
  quantity: "",
  unit_price: "0",
  odometer: "",
  remarks: "",
});

export default function AddOilExp({ data = [], onClose, handleReload }) {
  const { t } = useTranslation();
  const columns = [
    t("tripInformationPage.fuel"),
    t("tripInformationPage.issue_date"),
    t("tripInformationPage.quantity"),
    t("tripInformationPage.unit_price"),
    t("tripInformationPage.total_price"),
    t("tripInformationPage.odometer"),
    t("tripInformationPage.remarks"),
    "",
  ];
  const { sectorData, employeesData, vehiclesData, fetchData } =
    useGlobalData();
  const [fuelTypes, setFuelTypes] = useState([]);
  const [deleteID, setDeleteID] = useState([]);
  const [editingId, setEditingId] = useState(null);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (sectorData.length === 0) fetchData("sectors");
    if (employeesData.length === 0) fetchData("employees");
    if (vehiclesData.length === 0) fetchData("vehicles");
  }, []);

  useEffect(() => {
    fetchTFuel();
  }, []);

  const fetchTFuel = async () => {
    try {
      const response = await fuelService.getAll();

      const formattedFuel = Array.isArray(response)
        ? response.map((c) => ({
            value: c.id,
            label: c.fuel_name,
          }))
        : [];

      setFuelTypes(formattedFuel);

      // ✅ set default 4th item (index 3)
      if (formattedFuel.length >= 4) {
        const defaultFuel = formattedFuel[3];

        setFormData((prev) => ({
          ...prev,
          fuel_name: prev.fuel_name || defaultFuel.value,
        }));
      }
    } catch (err) {
      console.error(err);
    }
  };

  // ------------------ ROWS ------------------
  const [rows, setRows] = useState(
    data?.tripFuelDetails?.map((item) => ({
      id: item.id,
      _status: "existing", // "existing" | "create" | "update"
      vehicle_id: item.vehicle_id || "",
      vehicle_name: item?.vehicle.numberPlate || "",
      driver_id: item.driver_id || "",
      driver_name: item?.driver.employeeName || "",
      fuel_name: item?.fuel?.id ?? item?.fuel_id ?? item?.fuel?.fuel_name ?? "",
      fuel_label: item?.fuel?.fuel_name || "",
      issue_date: item.fuel_date || "",
      quantity: item.fuel_qty || "",
      unit_price: item.unit_price || "",
      odometer: item.odometer || "",
      remarks: item.remarks || "",
    })) || [],
  );

  // ------------------ FORM ------------------
  const [formData, setFormData] = useState(createEmptyForm);

  const resetForm = () => {
    setEditingId(null);
    setFormData(createEmptyForm());
  };

  // ------------------ HANDLERS ------------------
  // const handleChange = (e) => {
  //   const { name, value } = e.target;
  //   setFormData((prev) => ({ ...prev, [name]: value }));
  // };

  const handleChange = (e) => {
    const { name, value } = e.target;

    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const handleEdit = (row) => {
    const selectedFuel = fuelTypes.find(
      (fuel) => String(fuel.value) === String(row.fuel_name) ||
        fuel.label === row.fuel_name,
    );
    setEditingId(row.id);
    setFormData({
      vehicle_id: row.vehicle_id || "",
      driver_id: row.driver_id || "",
      fuel_name: selectedFuel?.value ?? row.fuel_name ?? "",
      issue_date: row.issue_date || dayjs().format("YYYY-MM-DD"),
      quantity: row.quantity || "",
      unit_price: row.unit_price ?? "0",
      odometer: row.odometer || "",
      remarks: row.remarks || "",
    });
  };

  const handleDelete = (id) => {
    const row = rows.find((r) => r.id === id);
    // Only track server-side deletes for existing/update rows
    if (row && row._status !== "create") {
      setDeleteID((prev) => [...prev, id]);
    }
    setRows((prev) => prev.filter((r) => r.id !== id));
  };

  const handleAdd = () => {
    const { fuel_name, issue_date, quantity, unit_price, odometer } = formData;
    if (!fuel_name || !issue_date || !quantity || !unit_price || !odometer) {
      toast.error(t("tripInformationPage.required_fields"));
      return;
    }

    setRows((prev) => [
      ...prev,
      {
        id: Date.now(),
        _status: "create",
        ...formData,
      },
    ]);

    resetForm();
  };

  const handleUpdate = () => {
    setRows((prev) =>
      prev.map((row) =>
        row.id === editingId
          ? {
              ...row,
              ...formData,
              _status: row._status === "create" ? "create" : "update",
            }
          : row,
      ),
    );
    resetForm();
  };

  const handleSubmit = async () => {
    const newRows = rows.filter((r) => r._status === "create");
    const updateRows = rows.filter((r) => r._status === "update");

    if (!newRows.length && !updateRows.length && !deleteID.length) {
      toast.error(t("tripInformationPage.no_changes"));
      return;
    }

    try {
      setLoading(true);
      // DELETE
      for (const id of deleteID) {
        await tripService.SingleOilExpBill(data.id, {
          id: id,
          action: "delete",
        });
      }
      if (deleteID.length) toast.success(t("tripInformationPage.fuel_deleted"));

      // CREATE
      for (const row of newRows) {
        await tripService.SingleOilExpBill(data.id, {
          action: row._status,
          vehicle_id: data.vehicle?.vehicle.id,
          driver_id: data.vehicle.driver.employeeId,
          fuel_name: row.fuel_name,
          issue_date: row.issue_date,
          quantity: row.quantity,
          unit_price: row.unit_price,
          odometer: row.odometer,
          remarks: row.remarks,
        });
      }

      // UPDATE
      for (const row of updateRows) {
        await tripService.SingleOilExpBill(data.id, {
          id: row.id,
          action: row._status,
          vehicle_id: data.vehicle?.vehicle.id,
          driver_id: data.vehicle.driver.id,
          fuel_name: row.fuel_name,
          issue_date: row.issue_date,
          quantity: row.quantity,
          unit_price: row.unit_price,
          odometer: row.odometer,
          remarks: row.remarks,
        });
      }

      toast.success(t("tripInformationPage.fuel_saved"));
      onClose();
      handleReload();
      setLoading(false);
    } catch (e) {
      console.error(e);
      toast.error(t("tripInformationPage.submission_failed"));
    }
  };

  const totalPrice = rows.reduce(
    (sum, row) => sum + Number(row.quantity || 0) * Number(row.unit_price || 0),
    0,
  );
  const sumColumn = (field) =>
    rows.reduce((sum, row) => sum + Number(row[field] || 0), 0).toFixed(2);

  // ------------------ RENDER ------------------
  return (
    <div>
      <ModalTable
        columns={columns}
        footer={
          <BTR>
            <TD colSpan={2} className="text-left font-semibold">Total</TD>
            <TD className="font-bold">{sumColumn("quantity")}</TD>
            <TD className="font-bold">{sumColumn("unit_price")}</TD>
            <TD className="font-bold">{totalPrice.toFixed(2)}</TD>
            <TD className="font-bold">{sumColumn("odometer")}</TD>
            <TD colSpan={2} />
          </BTR>
        }
      >
        {rows.map((row) => (
          <BTR key={row.id}>
            <TD className="py-2 capitalize">
              {fuelTypes.find((f) => String(f.value) === String(row.fuel_name))?.label ??
                (row.fuel_label || row.fuel_name)}
            </TD>
            <TD className="py-2">{row.issue_date}</TD>
            <TD className="py-2">{row.quantity}</TD>
            <TD className="py-2">{row.unit_price}</TD>
            <TD className="py-2">
              {(Number(row.quantity || 0) * Number(row.unit_price || 0)).toFixed(2)}
            </TD>
            <TD className="py-2">{row.odometer}</TD>
            <TD className="py-2">{row.remarks}</TD>
            <TD className="py-2">
              <div className="flex gap-1">
                <button onClick={() => handleEdit(row)}>
                  <PencilSquareIcon className="h-5 w-5 text-green-500" />
                </button>
                <button onClick={() => handleDelete(row.id)}>
                  <TrashIcon className="h-5 w-5 text-rose-500 hover:text-rose-600" />
                </button>
              </div>
            </TD>
          </BTR>
        ))}
      </ModalTable>

      {/* FORM */}
      <div className="mt-10 grid grid-cols-1 gap-4 rounded border border-gray-500 p-4 sm:grid-cols-2 md:grid-cols-3">
        <div className="w-full">
          <LabelField>{t("tripInformationPage.fuel")}</LabelField>
          <SelectField
            name="fuel_name"
            options={fuelTypes}
            value={formData.fuel_name}
            onChange={handleChange}
            className="w-full"
          />
        </div>

        <div className="w-full">
          <LabelField>{t("tripInformationPage.issue_date")}</LabelField>
          <DatePickerField
            value={formData.issue_date}
            onChange={(date) =>
              handleChange({ target: { name: "issue_date", value: date } })
            }
            className="w-full"
          />
        </div>

        <div className="w-full">
          <LabelField htmlFor="quantity">
            {t("tripInformationPage.quantity")}
          </LabelField>
          <InputField
            placeholder={t("tripInformationPage.quantity")}
            name="quantity"
            type="number"
            value={formData.quantity ?? ""}
            onChange={handleChange}
            className="w-full"
          />
        </div>

        <div className="w-full">
          <LabelField htmlFor="unit_price">
            {t("tripInformationPage.unit_price")}
          </LabelField>
          <InputField
            placeholder={t("tripInformationPage.unit_price")}
            name="unit_price"
            type="number"
            value={formData.unit_price ?? ""}
            onChange={handleChange}
            className="w-full"
          />
        </div>

        {/* <div className="w-full">
          <LabelField htmlFor="total_price">total Price</LabelField>
          <InputField
            placeholder="total Price"
            name="total_price"
            type="number"
            value={(formData.unit_price * formData.quantity) ?? ""}
            onChange={handleChange}
            className="w-full"
            isDisabled
          />
        </div> */}
        <div className="w-full">
          <LabelField htmlFor="total_price">
            {t("tripInformationPage.total_price")}
          </LabelField>
          <InputField
            placeholder={t("tripInformationPage.total_price")}
            name="total_price"
            type="number"
            value={
              formData.unit_price !== "" && formData.quantity !== ""
                ? Number(formData.unit_price) * Number(formData.quantity)
                : ""
            }
            className="w-full"
            isDisabled
          />
        </div>
        <div className="w-full">
          <LabelField htmlFor="odometer">
            {t("tripInformationPage.odometer")}
          </LabelField>
          <InputField
            placeholder={t("tripInformationPage.odometer")}
            name="odometer"
            type="number"
            value={formData.odometer ?? ""}
            onChange={handleChange}
            className="w-full"
          />
        </div>

        {/* Make textarea full width always */}
        <div className="w-full sm:col-span-2 md:col-span-3">
          <LabelField htmlFor="remarks">
            {t("tripInformationPage.remarks")}
          </LabelField>
          <TextareaField
            placeholder={t("tripInformationPage.remarks")}
            name="remarks"
            value={formData.remarks}
            onChange={handleChange}
            className="w-full"
          />
        </div>

        {/* Buttons */}
        <div className="col-span-1 flex flex-col justify-end gap-2 sm:col-span-2 sm:flex-row md:col-span-3">
          {editingId ? (
            <>
              <button
                onClick={resetForm}
                className="w-full bg-rose-600 px-3 py-2 text-white hover:bg-rose-700 sm:w-auto"
              >
                {t("tripInformationPage.cancel")}
              </button>
              <button
                onClick={handleUpdate}
                className="w-full bg-yellow-600 px-3 py-2 text-white sm:w-auto"
              >
                {t("tripInformationPage.update")}
              </button>
            </>
          ) : (
            <button
              onClick={handleAdd}
              className="w-full bg-info-600 px-4 py-2 text-white sm:w-auto"
            >
              {t("tripInformationPage.add")}
            </button>
          )}
        </div>
      </div>

      <button
        className="mx-auto mt-6 flex items-center justify-center gap-2 rounded bg-green-500 px-4 py-2 text-white hover:bg-green-600 disabled:opacity-70"
        onClick={handleSubmit}
        disabled={loading}
      >
        {loading && (
          <span className="h-4 w-4 animate-spin rounded-full border-2 border-white border-t-transparent"></span>
        )}
        {loading
          ? t("tripInformationPage.submitting")
          : t("tripInformationPage.submit")}
      </button>
    </div>
  );
}
