import ServiceBase from "./ServiceBase";

class TripExpenseService extends ServiceBase {
  // async getAll(
  //   trip_id = "",
  //   expense_head_id = "",
  //   driver_id = "",
  //   vehicle_id = "",
  //   status = "",
  //   start_date = "",
  //   end_date = "",
  //   page = 1,
  //   limit = 200,
  // ) {
  //   try {
  //     const url = `${this.baseURL}/api/v2/trip-expenses?trip_id=${
  //       trip_id || ""
  //     }&expense_head_id=${expense_head_id}&driver_id=${driver_id}&vehicle_id=${vehicle_id}&status=${status}&start_date=${start_date}&end_date=${end_date}&page=${page}&limit=${limit}`;

  //     const res = await this.axios.get(url);

  //     return {
  //       data: res?.data?.data || [],
  //       total: res?.data?.meta?.total || 0,
  //       totalAmount: res?.data?.summary?.totalAmount || 0,
  //       current_page: res?.data?.meta?.current_page || 1,
  //       last_page: res?.data?.meta?.last_page || 1,
  //     };
  //     // return res?.data?.data || [];
  //   } catch (err) {
  //     throw err;
  //   }
  // }

  async getAll(
    trip_id = "",
    expense_head_id = "",
    driver_id = "",
    vehicle_id = "",
    status = "",
    start_date = "",
    end_date = "",
    page = 1,
    limit = 200,
  ) {
    try {
      const driverIds = Array.isArray(driver_id)
        ? driver_id.join(",")
        : driver_id;
      const vehicleIds = Array.isArray(vehicle_id)
        ? vehicle_id.join(",")
        : vehicle_id;

      const url = `${this.baseURL}/api/v2/trip-expenses?trip_id=${
        trip_id || ""
      }&expense_head_id=${expense_head_id || ""}&driver_id=${driverIds || ""}&vehicle_id=${
        vehicleIds || ""
      }&status=${status || ""}&start_date=${start_date || ""}&end_date=${
        end_date || ""
      }&page=${page}&limit=${limit}`;

      console.log("Trip Expense URL:", url);

      const res = await this.axios.get(url);

      return {
        data: res?.data?.data || [],
        total: res?.data?.meta?.total || 0,
        totalAmount: res?.data?.summary?.totalAmount || 0,
        current_page: res?.data?.meta?.current_page || 1,
        last_page: res?.data?.meta?.last_page || 1,
        statusData: res?.data?.summary?.totalStatus || [],
      };
    } catch (err) {
      throw err;
    }
  }

  async getOne(id) {
    try {
      const url = `${this.baseURL}/api/v2/trip-expenses/${id}`;
      const res = await this.axios.get(url);

      return res?.data?.data;
    } catch (err) {
      throw err;
    }
  }

  async create(payload) {
    try {
      const url = `${this.baseURL}/api/v2/trip-expenses`;
      const res = await this.axios.post(url, payload, this.multipartConfig);
      console.log(res);
      return res?.data?.data;
    } catch (err) {
      throw err;
    }
  }

  async update(id, payload) {
    try {
      const url = `${this.baseURL}/api/v2/trip-expenses/${id}`;
      const res = await this.axios.post(url, payload, this.multipartConfig);

      return res?.data;
    } catch (err) {
      throw err;
    }
  }

  async delete(id) {
    try {
      const url = `${this.baseURL}/api/v2/trip-expenses/${id}`;
      const res = await this.axios.delete(url);
      return res?.data;
    } catch (err) {
      throw err;
    }
  }

  async updateStatus(id, status) {
    try {
      const payload = { status };
      const url = `${this.baseURL}/api/v2/trip-expenses/${id}/status`;
      const res = await this.axios.post(url, payload);
      return res?.data;
    } catch (err) {
      throw err;
    }
  }
}

export default TripExpenseService;
