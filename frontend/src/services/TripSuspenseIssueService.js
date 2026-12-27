import ServiceBase from "./ServiceBase";

class TripSuspenseIssueService extends ServiceBase {
  // async getAll(
  //   trip_id = "",
  //   vehicle_id = "",
  //   paymentHead_id = "",
  //   driver_id = "",
  //   status = "",
  //   start_date = "",
  //   end_date = "",
  //   page = 1,
  //   limit = 50,
  // ) {
  //   try {
  //     const url = `${this.baseURL}/api/v2/trip-suspense-issues?trip_id=${
  //       trip_id || ""
  //     }&vehicle_id=${vehicle_id}&paymentHead_id=${paymentHead_id}&driver_id=${driver_id}&status=${status}&start_date=${start_date}&end_date=${end_date}&page=${page}&limit=${limit}`;

  //     const res = await this.axios.get(url);

  //     return {
  //       data: res?.data?.data || [],
  //       total: res?.data?.meta?.total || 0,
  //       totalAdvanceAmount: res?.data?.meta?.totalAdvanceAmount || 0,
  //       current_page: res?.data?.meta?.current_page || 1,
  //       last_page: res?.data?.meta?.last_page || 1,
  //       totalStatus: res?.data?.meta?.totalStatus || {
  //         all: 0,
  //       },
  //     };
  //     // return res?.data?.data || [];
  //   } catch (err) {
  //     throw err;
  //   }
  // }

  async getAll(
    trip_id = "",
    vehicle_id = "",
    paymentHead_id = "",
    driver_id = "",
    status = "",
    start_date = "",
    end_date = "",
    page = 1,
    limit = 50,
  ) {
    try {
      const driverIds = Array.isArray(driver_id)
        ? driver_id.join(",")
        : driver_id;
      const vehicleIds = Array.isArray(vehicle_id)
        ? vehicle_id.join(",")
        : vehicle_id;

      const url = `${this.baseURL}/api/v2/trip-suspense-issues?trip_id=${
        trip_id || ""
      }&vehicle_id=${vehicleIds || ""}&paymentHead_id=${
        paymentHead_id || ""
      }&driverId=${driverIds || ""}&status=${status || ""}&start_date=${
        start_date || ""
      }&end_date=${end_date || ""}&page=${page}&limit=${limit}`;

      console.log("Trip Suspense Issue URL:", url);

      const res = await this.axios.get(url);

      return {
        data: res?.data?.data || [],
        total: res?.data?.meta?.total || 0,
        totalAdvanceAmount: res?.data?.meta?.totalAdvanceAmount || 0,
        current_page: res?.data?.meta?.current_page || 1,
        last_page: res?.data?.meta?.last_page || 1,
        per_page: res?.data?.meta?.per_page || limit,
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
      const url = `${this.baseURL}/api/v2/trip-suspense-issues/${id}`;
      const res = await this.axios.get(url);

      return res?.data?.data;
    } catch (err) {
      throw err;
    }
  }

  async create(payload) {
    try {
      const url = `${this.baseURL}/api/v2/trip-suspense-issues`;
      const res = await this.axios.post(url, payload, this.multipartConfig);
      console.log(res);
      return res?.data?.data;
    } catch (err) {
      throw err;
    }
  }

  async update(id, payload) {
    try {
      const url = `${this.baseURL}/api/v2/trip-suspense-issues/${id}`;
      const res = await this.axios.post(url, payload, this.multipartConfig);

      return res?.data;
    } catch (err) {
      throw err;
    }
  }

  async delete(id) {
    try {
      const url = `${this.baseURL}/api/v2/trip-suspense-issues/${id}`;
      const res = await this.axios.delete(url);
      return res?.data;
    } catch (err) {
      throw err;
    }
  }

  async updateStatus00(id, status) {
    try {
      const payload = { status };
      const url = `${this.baseURL}/api/v2/trip-suspense-issues/${id}/status`;
      const res = await this.axios.post(url, payload);
      return res?.data;
    } catch (err) {
      throw err;
    }
  }

  async updateStatus(
    id,
    {
      status,
      advance_amount,
      payment_method,
      paymentHead_id = "",
      account_head,
    },
  ) {
    try {
      const payload = {
        status,
        advance_amount,
        payment_method,
        paymentHead_id,
        account_head,
      };

      const url = `${this.baseURL}/api/v2/trip-suspense-issues/${id}/status`;
      const res = await this.axios.post(url, payload);
      return res?.data || {};
    } catch (err) {
      throw err;
    }
  }

  async approvedTrips() {
    try {
      const url = `${this.baseURL}/api/v2/approved-trips`;
      const res = await this.axios.get(url);
      return res?.data || [];
    } catch (err) {
      throw err;
    }
  }

  async approvedDrivers() {
    try {
      const url = `${this.baseURL}/api/v2/approved-drivers`;
      const res = await this.axios.get(url);
      return res?.data || [];
    } catch (err) {
      throw err;
    }
  }

  async approvedVehicles() {
    try {
      const url = `${this.baseURL}/api/v2/approved-vehicles`;
      const res = await this.axios.get(url);
      return res?.data || [];
    } catch (err) {
      throw err;
    }
  }

  async searchSuspenses(filters = {}) {
    try {
      const { trip_id, driver_id, vehicle_id } = filters;
      const params = new URLSearchParams();

      if (trip_id) params.append("trip_id", trip_id);
      if (driver_id) params.append("driver_id", driver_id);
      if (vehicle_id) params.append("vehicle_id", vehicle_id);

      const url = `${this.baseURL}/api/v2/trip-suspense-issues/search?${params.toString()}`;
      const res = await this.axios.get(url);
      return res.data?.data || res.data;
    } catch (err) {
      console.error("❌ searchSuspenses failed:", err);
      throw err;
    }
  }

  // sync-driver-helper-ledgers
  async syncDriverHelperLedgers(params = {}) {
    try {
      const url = `${this.baseURL}/api/v2/accounts/sync-driver-helper-ledgers`;
      const res = await this.axios.get(url, { params });
      return res?.data || {};
    } catch (err) {
      throw err;
    }
  }

  // sales-employees-flat
  async salesEmployeesFlat(params = {}) {
    try {
      const url = `${this.baseURL}/api/v2/sales-employees-flat`;
      const res = await this.axios.get(url, { params });
      return res?.data || {};
    } catch (err) {
      throw err;
    }
  }

  async getPaymentHeadOptions({
    payment_method = "",
    driver_id = "",
    company_id = "",
  } = {}) {
    try {
      const params = new URLSearchParams();

      if (payment_method) params.append("payment_method", payment_method);
      if (driver_id) params.append("driver_id", driver_id);
      if (company_id) params.append("company_id", company_id);

      const url = `${this.baseURL}/api/v2/payment-head-options?${params.toString()}`;
      const res = await this.axios.get(url);

      return res?.data || {};
    } catch (err) {
      throw err;
    }
  }
}

export default TripSuspenseIssueService;
