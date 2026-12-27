import { useState, useEffect } from "react";
import VehicleInfoFrom from "@/pages/tp-vehicle/from/VehicleInfoFrom.jsx";
import OtherInfoForm from "@/pages/tp-vehicle/from/OtherInfoFrom.jsx";
import { useNavigate } from "react-router-dom";
import { toast } from "react-toastify";

import TpVehiclesService from "@/services/TpVehiclesService";
import CompanyService from "@/services/CompanyService";
import BackButton from "@/components/ui/BackButton.jsx";
import VehicleProducts from "@/pages/tp-vehicle/VehicleProducts.jsx";
import { useTranslation } from "react-i18next";

export default function CreateVehicle({ vehicle, type }) {
  const { t } = useTranslation("translation", {
    keyPrefix: "vehicleCreatePage",
  });
  const navigate = useNavigate();
  const [removeDoc, setRemoveDoc] = useState([]);

  const [vehicleInfo, setVehicleInfo] = useState({
    company_id: "",
    vehicle_no: "",
    driverId: "",
    helperId: "",
    rent: "0",
    vehicle_type_id: "",
    vehicle_model_id: "",
    vehicle_size_id: "",
    vehicle_cc_id: "",
    purchase_date: "",
    reg_no: "",
    number_plate: "",
    chassis_number: "",
    engine_no: "",
    color: "",
    tyre_size: "",
    ownership: "",
    status: "active",
    gps_device_id: "",
    sim_number: "",
    body_type: "",
    capacity: "",
    capacity_unit: "",
    fuel_tank_capacity: "",
    odometer_unit: "",
    current_odometer: "",
    fuelType: [],
    notes: "",
  });

  const [otherForms, setOtherForms] = useState([
    {
      id: "",
      vehicleId: "",
      type: "",
      docNo: "",
      issueDate: "",
      expiryDate: "",
      reminderDaysBefore: "",
      reference: "",
      notes: "",
      filePath: "",
      multipleFile: [],
    },
  ]);

  const [companies, setCompanies] = useState([]);
  const companyService = new CompanyService();

  // ------------------------------------------
  // 🔹 Fetch Companies
  // ------------------------------------------
  useEffect(() => {
    (async () => {
      const [cData] = await Promise.all([companyService.getAll()]);
      setCompanies(
        cData.map((item) => ({ label: item.nameEn, value: item.id })),
      );
    })();
  }, []);

  // ------------------------------------------
  // 🔹 Format Date Function
  // ------------------------------------------
  const formatDate = (dateString) => {
    if (!dateString) return "";
    return dateString.split("T")[0];
  };

  // ------------------------------------------
  // 🔹 Auto-fill vehicle info on update
  // ------------------------------------------
  useEffect(() => {
    if (type !== "update" || !vehicle) return;

    setVehicleInfo({
      company_id: vehicle.companyId || "",
      vehicle_no: vehicle.tVehicleNo || "",
      // vehicle_type_id: vehicle.vehicleTypeId || "",
      vehicle_type_id: Number(vehicle.vehicleTypeId),
      vehicle_model_id: vehicle.vehicleModelId || "",
      vehicle_size_id: vehicle.vehicleSize || "",
      vehicle_cc_id: vehicle.vehicleCc || "",
      purchase_date: formatDate(vehicle.purchaseDate),
      reg_no: vehicle.regNo || "",
      number_plate: vehicle.numberPlate || "",
      chassis_number: vehicle.chassisNumber || "",
      engine_no: vehicle.engineNo || "",
      color: vehicle.color || "",
      tyre_size: vehicle.tyreSize || "",
      ownership: vehicle.ownership || "",
      status: vehicle.status || "active",
      gps_device_id: vehicle.gpsDeviceId || "",
      sim_number: vehicle.simNumber || "",
      body_type: vehicle.bodyType || "",
      capacity: vehicle.capacity || "",
      capacity_unit: vehicle.capacityUnit || "",
      fuel_tank_capacity: Number(vehicle.fuelTankCapacity) || "",
      odometer_unit: vehicle.odometerUnit || "",
      current_odometer: vehicle.currentOdometer || "",
      fuelType: vehicle.fuelType || [],
      notes: vehicle.notes || "",
      driverId: vehicle.driverId || "",
      helperId: vehicle.helperId || "",
      rent: vehicle.rent || "",
    });

    if (vehicle.documents?.length > 0) {
      setOtherForms(
        vehicle.documents.map((doc) => ({
          id: doc.id,
          vehicleId: doc.vehicleId,
          type: doc.type,
          docNo: doc.docNo,
          issueDate: formatDate(doc.issueDate),
          expiryDate: formatDate(doc.expiryDate),
          reminderDaysBefore: doc.reminderDaysBefore || "",
          reference: doc.reference || "",
          notes: doc.notes || "",
          filePath: doc.filePath,
          multipleFile: [],
        })),
      );
    }
  }, [vehicle, type]);

  // ------------------------------------------
  // 🔹 Add New Document
  // ------------------------------------------
  const handleAddForm = () => {
    const last = otherForms[otherForms.length - 1];
    if (!last.type || !last.docNo) {
      toast.error(t("fill_before_add"));
      return;
    }

    setOtherForms([
      ...otherForms,
      {
        type: "",
        docNo: "",
        issueDate: "",
        expiryDate: "",
        reminderDaysBefore: "",
        reference: "",
        notes: "",
        filePath: "",
        multipleFile: [],
      },
    ]);
  };

  // ------------------------------------------
  // 🔹 Delete Form
  // ------------------------------------------
  const handleDeleteForm = (index, id) => {
    if (otherForms.length === 1) {
      toast.error(t("one_document_required"));
      return;
    }
    // ✅ If editing & document exists in DB, store its ID
    if (type === "update" && id) {
      setRemoveDoc((prev) => {
        const safePrev = Array.isArray(prev) ? prev : [];
        return safePrev.includes(id) ? safePrev : [...safePrev, id];
      });
    }

    setOtherForms(otherForms.filter((_, i) => i !== index));
  };

  // ------------------------------------------
  // 🔹 Reset Form
  // ------------------------------------------
  const handleReset = () => {
    setVehicleInfo({
      company_id: "",
      driverId: "",
      helperId: "",
      rent: "0",
      vehicle_no: "",
      vehicle_type_id: "",
      vehicle_model_id: "",
      vehicle_size_id: "",
      vehicle_cc_id: "",
      purchase_date: "",
      reg_no: "",
      number_plate: "",
      chassis_number: "",
      engine_no: "",
      color: "",
      tyre_size: "",
      ownership: "",
      status: "active",
      gps_device_id: "",
      sim_number: "",
      body_type: "",
      capacity: "",
      capacity_unit: "",
      fuel_tank_capacity: "",
      odometer_unit: "",
      current_odometer: "",
      fuelType: [],
      notes: "",
    });

    setOtherForms([
      {
        type: "",
        docNo: "",
        issueDate: "",
        expiryDate: "",
        reminderDaysBefore: "",
        reference: "",
        notes: "",
        filePath: "",
        multipleFile: [],
      },
    ]);
  };

  // ------------------------------------------
  // 🔹 Submit Form
  // ------------------------------------------
  const handleSubmit = async () => {
    const tpVehiclesService = new TpVehiclesService();

    const documents = otherForms.map((form) => ({
      id: form.id,
      vehicleId: form.vehicleId,
      type: form.type,
      docNo: form.docNo,
      issueDate: form.issueDate,
      expiryDate: form.expiryDate,
      reminderDaysBefore: form.reminderDaysBefore,
      reference: form.reference,
      notes: form.notes,
      file: form.filePath,
    }));

    const payload = {
      tVehicleNo: vehicleInfo.vehicle_no,
      companyId: vehicleInfo.company_id,
      driverId: vehicleInfo.driverId,
      helperId: vehicleInfo.helperId,
      rent: vehicleInfo.rent,
      vehicleTypeId: vehicleInfo.vehicle_type_id,
      gpsDeviceId: vehicleInfo.gps_device_id,
      vehicleModelId: vehicleInfo.vehicle_model_id,
      vehicleSize: vehicleInfo.vehicle_size_id,
      vehicleCc: vehicleInfo.vehicle_cc_id,
      purchaseDate: vehicleInfo.purchase_date,
      regNo: vehicleInfo.reg_no,
      numberPlate: vehicleInfo.number_plate,
      chassisNumber: vehicleInfo.chassis_number,
      engineNo: vehicleInfo.engine_no,
      color: vehicleInfo.color,
      tyreSize: vehicleInfo.tyre_size,
      ownership: vehicleInfo.ownership,
      simNumber: vehicleInfo.sim_number,
      bodyType: vehicleInfo.body_type,
      capacity: vehicleInfo.capacity,
      capacityUnit: vehicleInfo.capacity_unit,
      fuelType: vehicleInfo.fuelType,
      fuelTankCapacity: vehicleInfo.fuel_tank_capacity,
      odometerUnit: vehicleInfo.odometer_unit,
      currentOdometer: vehicleInfo.current_odometer,
      fuelTypeDetails: vehicleInfo.fuelTypeDetails,
      notes: vehicleInfo.notes,
      status: vehicleInfo.status,
      removeDoc: removeDoc,
      documents,
      ...(type === "update" && { _method: "PUT" }),
    };

    try {
      if (type === "update") {
        await tpVehiclesService.update(vehicle.id, payload);
        toast.success(t("updated"));
        navigate("/vehicles-info");
        return;
      }

      await tpVehiclesService.create(payload);
      toast.success(t("created"));
      navigate("/vehicles-info");
      handleReset();
    } catch (error) {
      if (error?.response?.status === 422 && error.response.data.errors) {
        Object.values(error.response.data.errors).forEach((msg) =>
          toast.error(msg[0]),
        );
      } else {
        toast.error(t("submit_failed"));
      }
      console.error("Error submitting:", error);
    }
  };

  return (
    <div>
      <div className="my-4 flex justify-end gap-4">
        <BackButton link="/vehicles-info" />
      </div>

      {/* Vehicle Info */}
      <VehicleInfoFrom
        companies={companies}
        vehicleInfo={vehicleInfo}
        setVehicleInfo={setVehicleInfo}
      />

      {/* Document Forms */}
      {otherForms.map((form, index) => (
        <OtherInfoForm
          key={index}
          formData={form}
          setFormData={(updatedForm) => {
            const newForms = [...otherForms];
            newForms[index] = updatedForm;
            setOtherForms(newForms);
          }}
          onAdd={handleAddForm}
          onDelete={() => handleDeleteForm(index, form?.id)}
          showDelete={otherForms.length > 1}
          showAdd={index === otherForms.length - 1 && otherForms.length < 10}
          index={index + 1}
        />
      ))}

      {/* Buttons */}
      <div className="mt-6 flex justify-end gap-2">
        <button
          className="rounded bg-red-500 px-4 py-2 text-white hover:bg-red-600"
          onClick={handleReset}
        >
          {t("reset")}
        </button>

        <button
          className="rounded bg-green-600 px-8 py-2 text-white hover:bg-green-700"
          onClick={handleSubmit}
        >
          {type === "update" ? t("update") : t("submit")}
        </button>
      </div>

      {/* Vehicle Products list */}
      <VehicleProducts searchFromData={vehicleInfo} />
    </div>
  );
}
