import React, { useState, useEffect } from "react";
import Card from "@/pages/Trips/Card.jsx";
import {
  InputField,
  LabelField,
  SelectField,
} from "@/components/ui/FromField.jsx";
import BillFrom from "@/pages/Trips/from/BillFrom.jsx";
import { toast } from "react-toastify";
import { PlusIcon, TrashIcon } from "@heroicons/react/16/solid";
import {
  vehicleSources,
  vehicleTypes,
  vehicleSizes,
} from "@/data/selectDemoData";
import { useGlobalData } from "@/context/GlobalDataContext.jsx";
import Error from "@/pages/Trips/from/Error.jsx";
import Checkbox from "@/components/ui/Checkbox.jsx";
import useCreateLedger from "@/hooks/useCreateLedger";
import useDriverLedger from "@/hooks/useDriverLedger";
import { useTranslation } from "react-i18next";

const todayDate = new Date().toISOString().split("T")[0];

export default function VehicleFrom({
  vehicleFromData,
  setVehicleFromData,
  isReset,
  employees,
  vehicles,
  dealers,
  heads,
  validation,
}) {
  const { t } = useTranslation("translation", { keyPrefix: "tripBookingPage" });
  const { employeesData, fetchData } = useGlobalData();
  const [tankError, setTankError] = useState("");

  const { driverLedger, refetch } = useDriverLedger(vehicleFromData.driverId);

  useEffect(() => {
    if (employeesData.length === 0) fetchData("employees");
  }, []);

  const [billForms, setBillForms] = useState(
    vehicleFromData.supplierBill?.length > 0
      ? vehicleFromData.supplierBill
      : [
          {
            supplierId: 507,
            head_id: 565,
            date: todayDate,
            voucher_number: "0",
            amount: 0,
            note: "",
          },
        ],
  );

  // reset billForms
  useEffect(() => {
    const todayDate = new Date().toISOString().split("T")[0];
    if (isReset) {
      setBillForms([
        {
          supplierId: 507,
          head_id: 565,
          date: todayDate,
          voucher_number: "0",
          amount: 0,
          note: "",
        },
      ]);
    }
  }, [isReset]);

  const updateBillForms = (newBills) => {
    setBillForms(newBills);
    setVehicleFromData((prev) => ({
      ...prev,
      supplierBill: newBills,
    }));
  };

  // Auto-sync tank capacity and opening fuel
  useEffect(() => {
    const selectedVehicle = vehicles?.find(
      (v) => v.id === vehicleFromData.vehicleId,
    );

    if (selectedVehicle) {
      const tankCapacity = Number(selectedVehicle.fuelTankCapacity) || 0;

      setVehicleFromData((prev) => {
        const openingFuelQty = prev.opening_fuel_qty || tankCapacity;
        return {
          ...prev,
          tank_capacity: tankCapacity,
          opening_fuel_qty: openingFuelQty,
          opening_fuel_is_full:
            openingFuelQty === tankCapacity && tankCapacity > 0,
        };
      });

      setTankError("");
    }
  }, [vehicleFromData.vehicleId, vehicles]);

  const handleBillChange = (index, updatedData) => {
    const newBills = [...billForms];
    newBills[index] = updatedData;
    updateBillForms(newBills);
  };

  const handleAddBill = () => {
    const lastBill = billForms[billForms.length - 1];
    if (
      !lastBill.supplierId ||
      !lastBill.head_id ||
      !lastBill.voucher_number ||
      !lastBill.amount
    ) {
      toast.error(t("fillRequiredBeforeBill"));
      return;
    }

    updateBillForms([
      ...billForms,
      {
        supplierId: "",
        head_id: "",
        date: todayDate,
        voucher_number: "",
        amount: 0,
        note: "",
      },
    ]);
  };

  const handleDeleteBill = (index) => {
    updateBillForms(billForms.filter((_, i) => i !== index));
  };

  const handleChange = (e) => {
    const { name, value, type } = e.target;
    const numericValue = type === "number" ? Number(value) : value;

    if (name === "opening_fuel_qty") {
      const tankCapacity = Number(vehicleFromData.tank_capacity) || 0;
      const enteredQty = Number(value);

      if (enteredQty > tankCapacity) {
        setTankError(
          t("fuelExceedsCapacity", { capacity: tankCapacity }),
        );
        return;
      }

      setTankError("");

      const isFull = tankCapacity > 0 && enteredQty === tankCapacity;

      setVehicleFromData((prev) => ({
        ...prev,
        opening_fuel_qty: enteredQty,
        opening_fuel_is_full: isFull,
      }));
      return;
    }

    // ✅ FIX: robust id comparison + single state update path + early return
    if (name === "vehicleId") {
      const selectedVehicle = vehicles.find(
        (vehicle) => String(vehicle.id) === String(value),
      );

      const rent = Number(selectedVehicle?.rent) || 0;
      const driverId = Number(selectedVehicle?.driver?.employeeId);
      const helperId = Number(selectedVehicle?.helper?.employeeId);

      const updatedBills = billForms.map((bill, idx) =>
        idx === 0 ? { ...bill, amount: rent } : bill,
      );

      updateBillForms(updatedBills);

      setVehicleFromData((prev) => ({
        ...prev,
        vehicleId: value,
        driverId: driverId,
        helperId: helperId,
      }));
      return;
    }

    setVehicleFromData((prev) => ({
      ...prev,
      [name]: numericValue,
    }));
  };

  const handleCheckboxChange = (e) => {
    const { name, checked } = e.target;
    setVehicleFromData((prev) => ({
      ...prev,
      [name]: checked,
    }));
  };

  const { createLedger } = useCreateLedger(fetchData);

  const handleCreateLedger = async () => {
    await createLedger({
      employeeId: vehicleFromData.driverId,
      onSuccess: async () => {
        await refetch(vehicleFromData.driverId);
      },
    });
  };

  return (
    <div className="mt-10 shadow-lg">
      <Card title={t("vehicleInformation")} className="relative">
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
          <div>
            <LabelField htmlFor="vehicleArrangement">
              {t("vehicleArrangement")}
            </LabelField>
            <SelectField
              name="vehicleArrangement"
              id="vehicleArrangement"
              className="w-full"
              options={vehicleSources}
              value={vehicleFromData.vehicleArrangement || ""}
              onChange={handleChange}
            />
            {validation?.vehicleArrangement && (
              <Error error={validation.vehicleArrangement} />
            )}
          </div>

          {vehicleFromData?.vehicleArrangement === "ownVehicle" && (
            <div>
              <LabelField htmlFor="vehicleId">{t("selectVehicle")}</LabelField>
              <SelectField
                name="vehicleId"
                options={vehicles?.map((vehicle) => ({
                  value: vehicle?.id,
                  label: vehicle?.bodyType + " - " + vehicle?.tVehicleNo,
                  rent: vehicle?.rent,
                }))}
                value={vehicleFromData.vehicleId || ""}
                onChange={handleChange}
              />
              {validation?.vehicleId && <Error error={validation.vehicleId} />}
            </div>
          )}

          <div>
            <LabelField htmlFor="tank_capacity">{t("tankCapacity")}</LabelField>
            <InputField
              type="number"
              placeholder={t("tankCapacity")}
              name="tank_capacity"
              value={vehicleFromData.tank_capacity || ""}
              disabled
              onChange={handleChange}
            />
            {validation?.tank_capacity && (
              <Error error={validation.tank_capacity} />
            )}
          </div>

          <div>
            <LabelField htmlFor="opening_fuel_qty">{t("openingFuelQty")}</LabelField>
            <InputField
              type="number"
              placeholder={t("enterOpeningFuelQty")}
              name="opening_fuel_qty"
              value={vehicleFromData.opening_fuel_qty || ""}
              onChange={handleChange}
            />
            {tankError && <Error error={tankError} />}
            {!tankError && validation?.opening_fuel_qty && (
              <Error error={validation.opening_fuel_qty} />
            )}
          </div>

          {vehicleFromData?.vehicleArrangement === "fromMarket" && (
            <div>
              <LabelField htmlFor="vehicleNumber">{t("vehicleNumber")}</LabelField>
              <InputField
                type="text"
                id="vehicleNumber"
                name="vehicleNumber"
                value={vehicleFromData.vehicleNumber || ""}
                onChange={handleChange}
                placeholder={t("vehicleNumber")}
              />
              {validation?.vehicleNumber && (
                <Error error={validation.vehicleNumber} />
              )}
            </div>
          )}

          <div>
            <LabelField htmlFor="odometerStart">{t("odometerStart")}</LabelField>
            <InputField
              type="number"
              id="odometerStart"
              name="odometerStart"
              value={vehicleFromData.odometerStart || ""}
              onChange={handleChange}
              placeholder={t("odometerStart")}
            />
            {validation?.odometerStart && (
              <Error error={validation.odometerStart} />
            )}
          </div>

          {vehicleFromData?.vehicleArrangement === "ownVehicle" && (
            <>
              <div>
                <LabelField htmlFor="driverId">
                  <div className="flex items-center justify-between">
                    <span>{t("driver")} ({driverLedger?.amount})</span>
                    {vehicleFromData.driverId &&
                      driverLedger?.has_ledger === false && (
                        <button
                          type="button"
                          onClick={handleCreateLedger}
                          className="rounded-md bg-blue-500 px-2 py-1 text-xs text-white hover:bg-blue-600"
                        >
                          + {t("addLedger")}
                        </button>
                      )}
                  </div>
                </LabelField>
                <SelectField
                  name="driverId"
                  options={employeesData.filter(
                    (emp) => emp.value !== vehicleFromData.helperId,
                  )}
                  value={vehicleFromData.driverId || ""}
                  onChange={handleChange}
                />
                {!driverLedger?.has_ledger && vehicleFromData.driverId && (
                  <p className="text-xs text-red-500">
                    {t("addLedgerFirst")}
                  </p>
                )}
              </div>

              <div>
                <LabelField htmlFor="helperId">{t("selectHelper")}</LabelField>
                <SelectField
                  name="helperId"
                  options={employeesData.filter(
                    (emp) => emp.value !== vehicleFromData.driverId,
                  )}
                  value={vehicleFromData.helperId || ""}
                  onChange={handleChange}
                />
                {validation?.helperId && <Error error={validation.helperId} />}
              </div>
            </>
          )}

          {vehicleFromData?.vehicleArrangement === "fromMarket" && (
            <>
              <div>
                <LabelField htmlFor="outsideVehicleType">
                  {t("outsideVehicleType")}
                </LabelField>
                <SelectField
                  name="outsideVehicleType"
                  options={vehicleTypes}
                  value={vehicleFromData.outsideVehicleType || ""}
                  onChange={handleChange}
                />
                {validation?.outsideVehicleType && (
                  <Error error={validation.outsideVehicleType} />
                )}
              </div>

              <div>
                <LabelField htmlFor="outsideVehicleSize">
                  {t("outsideVehicleSize")}
                </LabelField>
                <SelectField
                  name="outsideVehicleSize"
                  options={vehicleSizes}
                  value={vehicleFromData.outsideVehicleSize || ""}
                  onChange={handleChange}
                />
              </div>

              <div>
                <LabelField htmlFor="outsideDriverInfo">
                  {t("outsideDriverInfo")}
                </LabelField>
                <InputField
                  type="text"
                  id="outsideDriverInfo"
                  name="outsideDriverInfo"
                  value={vehicleFromData.outsideDriverInfo || ""}
                  onChange={handleChange}
                  placeholder={t("outsideDriverInfo")}
                />
                {validation?.outsideDriverInfo && (
                  <Error error={validation.outsideDriverInfo} />
                )}
              </div>

              <div>
                <LabelField htmlFor="outsideHelperInfo">
                  {t("outsideHelperInfo")}
                </LabelField>
                <InputField
                  type="text"
                  id="outsideHelperInfo"
                  name="outsideHelperInfo"
                  value={vehicleFromData.outsideHelperInfo || ""}
                  onChange={handleChange}
                  placeholder={t("outsideHelperInfo")}
                />
                {validation?.outsideHelperInfo && (
                  <Error error={validation.outsideHelperInfo} />
                )}
              </div>
            </>
          )}

          <div>
            <LabelField htmlFor="tripSuspensAmount">
              {t("tripSuspensionAmount")}
            </LabelField>
            <InputField
              type="number"
              placeholder={t("enterSuspensionAmount")}
              name="tripSuspensAmount"
              value={vehicleFromData.tripSuspensAmount || ""}
              onChange={handleChange}
            />
            {validation?.tripSuspensAmount && (
              <Error error={validation.tripSuspensAmount} />
            )}
          </div>

          <div>
            <Checkbox
              label={t("openingFuelFull")}
              value={vehicleFromData.opening_fuel_is_full}
              name="opening_fuel_is_full"
              id="opening_fuel_is_full"
              labelClass="text-lg text-gray-800 tracking-wide dark:text-white"
              activeClass="ring-success-500 bg-success-500 text-success-500 "
              onChange={handleCheckboxChange}
              disabled
            />
            {validation?.vehicleNumber && (
              <Error error={validation.vehicleNumber} />
            )}
          </div>
        </div>

        <div className="absolute bottom-10 left-4 text-lg font-bold">{}</div>

        {validation?.supplierBill && <Error error={validation.supplierBill} />}

        {billForms.map((billData, index) => (
          <div key={index} className="relative">
            {index > 0 && (
              <button
                type="button"
                onClick={() => handleDeleteBill(index)}
                className="absolute right-5 top-5 z-10 rounded-full bg-red-500 p-1 text-white hover:bg-red-600"
                title={t("deleteBill")}
              >
                <TrashIcon className="h-5 w-5" />
              </button>
            )}
            <BillFrom
              title={`${index + 1}. ${t("supplierBill")}`}
              billFromData={billData}
              setBillFromData={(data) => handleBillChange(index, data)}
              type="supplier"
              dealers={dealers}
              validation={{
                supplierId: validation?.[`bill_${index}_supplierId`],
                head_id: validation?.[`bill_${index}_head_id`],
                voucher_number: validation?.[`bill_${index}_voucher_number`],
                amount: validation?.[`bill_${index}_amount`],
              }}
              heads={heads}
            />
          </div>
        ))}

        <button
          type="button"
          onClick={handleAddBill}
          className="mx-auto mt-4 block rounded-full border border-green-500 bg-green-500 p-2 text-white hover:bg-green-600"
        >
          <PlusIcon className="h-6 w-6" />
        </button>
      </Card>
    </div>
  );
}
