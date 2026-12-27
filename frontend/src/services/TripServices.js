import ServiceBase from "./ServiceBase";

class TripServices extends ServiceBase {
  async getAll() {
    try {
      const url = `${this.baseURL}/api/v2/tp-vehicles`;
      const res = await this.axios.get(url);

      return res?.data?.data || [];
    } catch (err) {
      throw err;
    }
  }

  // async getAll2P0000(params) {
  //   try {
  //     const res = await this.axios.get(`${this.baseURL}/api/v2/t-trips`, {
  //       params,
  //     });

  //     return {
  //       data: res?.data?.data || [],
  //       total: res?.data?.meta?.total || 0,
  //       current_page: res?.data?.meta?.current_page || 1,
  //       last_page: res?.data?.meta?.last_page || 1,
  //       totalStatus: res?.data?.meta?.totalStatus || {
  //         all: 0,
  //       },
  //     };
  //   } catch (err) {
  //     throw err;
  //   }
  // }

  async getAll2(params) {
    try {
      const safeParams = { ...params };

      if (Array.isArray(safeParams.driverId)) {
        safeParams.driverId = safeParams.driverId.join(",");
      }

      if (Array.isArray(safeParams.vehicleId)) {
        safeParams.vehicleId = safeParams.vehicleId.join(",");
      }

      const res = await this.axios.get(`${this.baseURL}/api/v2/t-trips`, {
        params: safeParams,
      });

      return {
        data: res?.data?.data || [],
        total: res?.data?.meta?.total || 0,
        current_page: res?.data?.meta?.current_page || 1,
        last_page: res?.data?.meta?.last_page || 1,
        totalStatus: res?.data?.meta?.totalStatus || {
          all: 0,
        },
      };
    } catch (err) {
      throw err;
    }
  }

  async getOne(id) {
    try {
      const url = `${this.baseURL}/api/v2/t-trips/${id}`;
      const res = await this.axios.get(url);

      return res?.data?.data;
    } catch (err) {
      throw err;
    }
  }

  async create(payload) {
    try {
      const url = `${this.baseURL}/api/v2/t-trips`;
      const res = await this.axios.post(url, payload, this.multipartConfig);

      return res?.data?.data;
    } catch (err) {
      throw err;
    }
  }

  async SingleCustomerBillCreate(id, payload) {
    try {
      const url = `${this.baseURL}/api/v2/t-trips/${id}/customer-bills/add`;
      const res = await this.axios.post(url, payload, this.multipartConfig);

      return res?.data?.data;
    } catch (err) {
      throw err;
    }
  }

  async SingleCustomerUpdate(id, payload) {
    try {
      const url = `${this.baseURL}/api/v2/t-trips/${id}/customer-bills/update`;
      const res = await this.axios.post(url, payload, this.multipartConfig);

      return res?.data;
    } catch (err) {
      throw err;
    }
  }

  async SingleVehicleUpdate(id, payload) {
    try {
      const url = `${this.baseURL}/api/v2/t-trips/${id}/vehicle-update`;
      const res = await this.axios.post(url, payload, this.multipartConfig);

      return res?.data;
    } catch (err) {
      throw err;
    }
  }

  async primaryInfoUpdate(id, payload) {
    try {
      const url = `${this.baseURL}/api/v2/t-trips/${id}/primary-update`;
      const res = await this.axios.post(url, payload, this.multipartConfig);

      return res?.data;
    } catch (err) {
      throw err;
    }
  }

  async SingleSupplierBillcreate(id, payload) {
    try {
      const url = `${this.baseURL}/api/v2/t-trips/${id}/supplier-bills/add`;
      const res = await this.axios.post(url, payload, this.multipartConfig);

      return res?.data?.data;
    } catch (err) {
      throw err;
    }
  }

  async SingleSupplierBillUpdate(payload) {
    try {
      const url = `${this.baseURL}/api/v2/t-trips/supplier-bills/update`;
      const res = await this.axios.post(url, payload, this.multipartConfig);

      return res?.data;
    } catch (err) {
      throw err;
    }
  }

  async SingleExpBillcreate(id, payload) {
    try {
      const url = `${this.baseURL}/api/v2/trips/${id}/expenses`;
      const res = await this.axios.post(url, payload, this.multipartConfig);

      return res?.data?.data;
    } catch (err) {
      throw err;
    }
  }
  // oil-expense-action
  async SingleOilExpBill(id, payload) {
    try {
      const url = `${this.baseURL}/api/v2/trips/${id}/oil-expense-action`;
      const res = await this.axios.post(url, payload, this.multipartConfig);

      return res?.data?.data;
    } catch (err) {
      throw err;
    }
  }

  async StatusUpdate(id, payload) {
    try {
      const url = `${this.baseURL}/api/v2/t-trips/${id}/status-update`;
      const res = await this.axios.post(url, payload, this.multipartConfig);

      return res?.data;
    } catch (err) {
      throw err;
    }
  }

  async SingleCusmoterBillDelete(tripId, customerId) {
    try {
      const url = `${this.baseURL}/api/v2/customer-bills/delete-by-trip-customer`;

      const formData = new FormData();
      formData.append("tripId", tripId);
      formData.append("customerId", customerId);

      const res = await this.axios.post(url, formData, this.multipartConfig);
      return res?.data;
    } catch (err) {
      throw err;
    }
  }

  // async getGroupsAndSubGroupsBy(id) {
  //   try {
  //     const url = `${this.baseURL}/api/v2/groups-subgroups?id=${id}`;
  //     const res = await this.axios.get(url);
  //     //console.log(res);
  //     return res?.data?.data || [];
  //   } catch (err) {
  //     throw err;
  //   }
  // }

  // async getGroupsAndSubGroupsBy(id) {
  //   try {
  //     const url = id
  //       ? `${this.baseURL}/api/v2/groups-subgroups?id=${id}` // Fetch specific class if ID provided
  //       : `${this.baseURL}/api/v2/groups-subgroups`; // Fetch all classes if ID not provided

  //     const res = await this.axios.get(url);
  //     console.log(res);
  //     return res?.data?.data || [];
  //   } catch (err) {
  //     throw err;
  //   }
  // }

  // get TripFuelDetails data
  async getTripFuelDetailsOnly(
    filterTrip = "",
    filterHead = "",
    filterDriver = [],
    filterVehicle = [],
    filterStatus = "",
    start = "",
    end = "",
    page = 1,
    limit = 100,
  ) {
    try {
      const res = await this.axios.get(
        `${this.baseURL}/api/v2/trip-fuel-details-only`,
        {
          params: {
            trip_id: filterTrip,
            head_id: filterHead,
            driver_id: Array.isArray(filterDriver)
              ? filterDriver.join(",")
              : filterDriver,
            vehicle_id: Array.isArray(filterVehicle)
              ? filterVehicle.join(",")
              : filterVehicle,
            status: filterStatus,
            start_date: start,
            end_date: end,
            page,
            limit,
          },
        },
      );

      return {
        data: res?.data?.data || [],
        total: res?.data?.meta?.total || 0,
        current_page: res?.data?.meta?.current_page || 1,
        last_page: res?.data?.meta?.last_page || 1,
        per_page: res?.data?.meta?.per_page || limit,

        tripFuelTotalStatus: res?.data?.tripFuelTotalStatus || {
          all: 0,
          pending: 0,
          approved: 0,
          declined: 0,
          valid: 0,
        },

        totalFuelQty: res?.data?.totalFuelQty || 0,
        totalAmount: res?.data?.totalAmount || 0,
      };
    } catch (err) {
      throw err;
    }
  }

  async getRawTrips() {
    try {
      const url = `${this.baseURL}/api/v2/trips/raw-list`;
      const res = await this.axios.get(url);

      return Array.isArray(res?.data?.data) ? res.data.data : [];
    } catch (err) {
      throw err;
    }
  }
}

export default TripServices;
