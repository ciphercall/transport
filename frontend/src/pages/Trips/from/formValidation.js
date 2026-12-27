export const validateFormFields = (tripData, vehicleData, clientData, cargoData, t = (key) => key) => {
  const errors = {
    trip: {},
    vehicle: {},
    client: {},
    cargo: {},
  };

  // ─── Trip Validation ───────────────────────────────────────────
  if (!tripData.tripType) {
    errors.trip.trip_type = t("validation.tripType");
  }

  // if (!tripData.challanNumber) {
  //   errors.trip.challan_bill = "Challan / Bill No / Invoice No is required";
  // }

  if (!tripData.startDateTime) {
    errors.trip.start_date = t("validation.loadDate");
  }

  if (!tripData.loadPointIds || tripData.loadPointIds.length === 0) {
    errors.trip.load_point = t("validation.loadPoint");
  }

  // if (!tripData.unloadPointIds || tripData.unloadPointIds.length === 0) {
  //   errors.trip.unload_point = "At least one Unload Point is required";
  // }

  // ─── Cargo Validation ─────────────────────────────────────────
  if (!cargoData.goods) {
    errors.cargo.goods = t("validation.goods");
  }

  if (!cargoData.qty) {
    errors.cargo.qty = t("validation.quantity");
  }

  if (!cargoData.unitId) {
    errors.cargo.unitId = t("validation.unit");
  }

  if (!cargoData.productIds) {
    errors.cargo.productIds = t("validation.product");
  }

  // ─── Vehicle Validation ────────────────────────────────────────
  if (!vehicleData.vehicleArrangement) {
    errors.vehicle.vehicleArrangement = t("validation.vehicleArrangement");
  }

  if (!vehicleData.opening_fuel_qty) {
    errors.vehicle.opening_fuel_qty = t("validation.openingFuel");
  }

  if (!vehicleData.tank_capacity) {
    errors.vehicle.tank_capacity = t("validation.tankCapacity");
  }

  if (!vehicleData.tripSuspensAmount) {
    errors.vehicle.tripSuspensAmount = t("validation.suspenseAmount");
  }

  // ── Own Vehicle ──────────────────────────────────────────────
  if (vehicleData.vehicleArrangement === "ownVehicle") {
    if (!vehicleData.vehicleId) {
      errors.vehicle.vehicleId = t("validation.vehicle");
    }

    if (!vehicleData.driverId) {
      errors.vehicle.driverId = t("validation.driver");
    }
  }

  // ── From Market ──────────────────────────────────────────────
  if (vehicleData.vehicleArrangement === "fromMarket") {
    if (!vehicleData.vehicleNumber) {
      errors.vehicle.vehicleNumber = t("validation.vehicleNumber");
    }

    if (!vehicleData.outsideVehicleType) {
      errors.vehicle.outsideVehicleType = t("validation.outsideVehicleType");
    }

    if (!vehicleData.outsideVehicleSize) {
      errors.vehicle.outsideVehicleSize = t("validation.outsideVehicleSize");
    }

    if (!vehicleData.outsideDriverInfo) {
      errors.vehicle.outsideDriverInfo = t("validation.outsideDriver");
    }
  }

  // ── Odometer ─────────────────────────────────────────────────
  if (!vehicleData.odometerStart) {
    errors.vehicle.odometerStart = t("validation.odometer");
  }

  // ── Supplier Bill ─────────────────────────────────────────────
  const supplierBills = vehicleData.supplierBill;

  if (!supplierBills || supplierBills.length === 0) {
    errors.vehicle.supplierBill = t("validation.supplierBill");
  } else {
    supplierBills.forEach((bill, bIndex) => {
      if (!bill.supplierId)
        errors.vehicle[`bill_${bIndex}_supplierId`] = t("validation.supplier");
      if (!bill.head_id)
        errors.vehicle[`bill_${bIndex}_head_id`] = t("validation.billHead");
      if (!bill.voucher_number)
        errors.vehicle[`bill_${bIndex}_voucher_number`] =
          t("validation.voucherNumber");
    });
  }

  // ─── Client Validation ─────────────────────────────────────────
  const clients = clientData.clients || [];

  if (clients.length === 0) {
    errors.client.clients = t("validation.customer");
  }

  if (!clients || clients.length === 0) {
    errors.client.clients = t("validation.customer");
  } else {
    clients.forEach((client, index) => {
      if (!client.customerId)
        errors.client[`client_${index}_customerId`] = t("validation.customerRequired");

      if (!client.referenceName)
        errors.client[`client_${index}_referenceName`] =
          t("validation.referenceName");

      if (!client.tripType)
        errors.client[`client_${index}_tripType`] = t("validation.tripType");

      if (!client.loadPointIds || client.loadPointIds.length === 0)
        errors.client[`client_${index}_loadPointIds`] =
          t("validation.loadPoint");

      // Bill validation
      if (!client.ClientBill || client.ClientBill.length === 0) {
        errors.client[`client_${index}_bill`] = t("validation.bill");
      } else {
        client.ClientBill.forEach((bill, bIndex) => {
          if (!bill.head_id)
            errors.client[`client_${index}_bill_${bIndex}_head_id`] =
              t("validation.billHead");
          if (!bill.voucher_number)
            errors.client[`client_${index}_bill_${bIndex}_voucher_number`] =
              t("validation.voucherNumber");
          // if (!bill.phone)
          //   errors.client[`client_${index}_bill_${bIndex}_phone`] = "Phone is required.";
          if (!bill.amount)
            errors.client[`client_${index}_bill_${bIndex}_amount`] =
              t("validation.amount");
        });
      }
    });
  }

  return errors;
};
