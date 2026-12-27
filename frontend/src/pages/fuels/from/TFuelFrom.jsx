import { useEffect, useState } from "react";
import FuelService from "@/services/FuelService";
import { toast } from "react-toastify";
import {
  DatePickerField,
  InputField,
  LabelField,
  SelectField,
  TextareaField,
} from "@/components/ui/FromField.jsx";
import { paymentMethodList } from "@/data/selectDemoData.js";
import UnitService from "@/services/UnitService";
import { useTranslation } from "react-i18next";

const fuelService = new FuelService();
const unitService = new UnitService();

export default function TFuelFrom({ setShow, data, poweredBy, handleReload }) {
  const { t } = useTranslation();
  console.log("data", data);

  const [errors, setErrors] = useState({});
  const [formData, setFormData] = useState({
    fuel_name: "",
    unitId: "",
    farm_price: "",
    outside_farm_price: "",
    head_office_price: "",
    outside_head_office_price: "",
    others: "",
  });

  const [fuels, setFuels] = useState([]);
  const [units, setUnits] = useState([]);

  useEffect(() => {
    (async () => {
      try {
        const [uData] = await Promise.all([unitService.getAll()]);

        setUnits(uData.map((i) => ({ label: i.name, value: i.id })));
      } catch (error) {
        console.error("Error loading dropdown data:", error);
      }
    })();
  }, []);

  // ✅ Prefill form when editing
  useEffect(() => {
    if (poweredBy === "edit" && data) {
      setFormData({
        fuel_name: data.fuel_name || "",
        unitId: data.unit?.id || "",
        farm_price: data.farm_price || "",
        outside_farm_price: data.outside_farm_price || "",
        head_office_price: data.head_office_price || "",
        outside_head_office_price: data.outside_head_office_price || "",
        others: data.others || "",
      });
    }
  }, [poweredBy, data]);

  // ✅ Handle input change
  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
    setErrors((prev) => ({ ...prev, [name]: "" }));
  };

  // ✅ Handle date field
  const handleDateChange = (name, value) => {
    setFormData((prev) => ({ ...prev, [name]: value }));
    setErrors((prev) => ({ ...prev, [name]: "" }));
  };

  // ✅ Submit handler
  const handleSubmit = async () => {
    try {
      const payload = { ...formData };

      if (poweredBy === "edit" && data?.id) {
        await fuelService.update(data.id, payload);
        handleReload();
        toast.success(t("fuelPage.updated_successfully"));
      } else {
        await fuelService.create(payload);
        handleReload();
        toast.success(t("fuelPage.added_successfully"));
      }

      setShow(false);
    } catch (err) {
      console.error(err);
      toast.error(t("fuelPage.save_failed"));
    }
  };

  console.log("formData", formData);
  return (
    <div>
      {/* Input Fields */}
      <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-2 xl:grid-cols-3">
        <div>
          <LabelField>{t("fuelPage.fuel_name")}</LabelField>
          <InputField
            type="text"
            name="fuel_name"
            placeholder={t("fuelPage.enter_fuel_name")}
            value={formData.fuel_name}
            onChange={handleChange}
          />
        </div>
        <div>
          <LabelField>{t("fuelPage.unit")}</LabelField>
          <SelectField
            id="unitId"
            name="unitId"
            options={units}
            value={formData.unitId || ""}
            placeholder={t("fuelPage.select_unit")}
            onChange={handleChange}
          />
        </div>
        <div>
          <LabelField>{t("fuelPage.farm_price")}</LabelField>
          <InputField
            type="number"
            name="farm_price"
            placeholder={t("fuelPage.enter_farm_price")}
            value={formData.farm_price}
            onChange={handleChange}
          />
        </div>
        <div>
          <LabelField>{t("fuelPage.outside_farm_price")}</LabelField>
          <InputField
            type="number"
            name="outside_farm_price"
            placeholder={t("fuelPage.enter_outside_farm_price")}
            value={formData.outside_farm_price}
            onChange={handleChange}
          />
        </div>
        <div>
          <LabelField>{t("fuelPage.head_office_price")}</LabelField>
          <InputField
            type="number"
            name="head_office_price"
            placeholder={t("fuelPage.enter_head_office_price")}
            value={formData.head_office_price}
            onChange={handleChange}
          />
        </div>
        <div>
          <LabelField>{t("fuelPage.outside_head_office_price")}</LabelField>
          <InputField
            type="number"
            name="outside_head_office_price"
            placeholder={t("fuelPage.enter_outside_head_office_price")}
            value={formData.outside_head_office_price}
            onChange={handleChange}
          />
        </div>
        <div>
          <LabelField>{t("fuelPage.others")}</LabelField>
          <InputField
            type="number"
            name="others"
            placeholder={t("fuelPage.enter_others")}
            value={formData.others}
            onChange={handleChange}
          />
        </div>
      </div>

      {/* Action Buttons */}
      <div className="mt-8 flex justify-end gap-4">
        <button
          onClick={() => setShow(false)}
          className="rounded bg-red-600 px-4 py-2 text-white hover:bg-red-700"
        >
          {t("fuelPage.cancel")}
        </button>

        <button
          onClick={handleSubmit}
          className="rounded bg-green-600 px-4 py-2 text-white hover:bg-green-700"
        >
          {t(poweredBy === "edit" ? "fuelPage.update" : "fuelPage.submit")}
        </button>
      </div>
    </div>
  );
}
