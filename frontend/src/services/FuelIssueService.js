import ServiceBase from "./ServiceBase";

class FuelIssueService extends ServiceBase {
  async getAll(
    product_id = "",
    station_id = "",
    trip_id = "",
    vehicle_id = "",
    driver_id = "",
    status = "",
    start = "",
    end = "",
    page = 1,
    limit = 50,
  ) {
    try {
      const url = `${this.baseURL}/api/v2/fuel-issues?product_id=${product_id || ""}&station_id=${station_id}&trip_id=${trip_id}&vehicle_id=${vehicle_id}&driver_id=${driver_id}&status=${status}&startDate=${
        start || ""
      }&endDate=${end || ""}&page=${page}&limit=${limit}`;

      console.log(url);

      const res = await this.axios.get(url);

      console.log("res", res);

      return {
        data: res?.data?.data || [],
        total: res?.data?.meta?.total || 0,
        current_page: res?.data?.meta?.current_page || 1,
        last_page: res?.data?.meta?.last_page || 1,
        per_page: res?.data?.meta?.per_page || limit,

        totalStatus: res?.data?.meta?.totalStatus || {
          all: 0,
          pending: 0,
          approved: 0,
          declined: 0,
          valid: 0,
        },
        totalQty: Number(res?.data?.meta?.totalQty || 0),
        totalCost: Number(res?.data?.meta?.totalCost || 0),
      };
      // return res?.data?.data || [];
    } catch (err) {
      throw err;
    }
  }

  async getOne(id) {
    try {
      const url = `${this.baseURL}/api/v2/fuel-issues/${id}`;
      const res = await this.axios.get(url);

      return res?.data?.data;
    } catch (err) {
      throw err;
    }
  }

  async create(payload) {
    try {
      const url = `${this.baseURL}/api/v2/fuel-issues`;
      const res = await this.axios.post(url, payload, this.multipartConfig);

      return res?.data?.data;
    } catch (err) {
      throw err;
    }
  }

  async update(id, payload) {
    try {
      const url = `${this.baseURL}/api/v2/fuel-issues/${id}`;
      const res = await this.axios.post(url, payload, this.multipartConfig);

      return res?.data;
    } catch (err) {
      throw err;
    }
  }

  async updateStatus(id, status) {
    try {
      const payload = { status };
      const url = `${this.baseURL}/api/v2/fuel-issues/${id}/status`; // Use the correct ID in the URL
      const res = await this.axios.post(url, payload);
      return res?.data;
    } catch (err) {
      throw err;
    }
  }

  async delete(id) {
    try {
      const url = `${this.baseURL}/api/v2/fuel-issues/${id}`;
      const res = await this.axios.delete(url);

      return res?.data;
    } catch (err) {
      throw err;
    }
  }

  async lastFiveByVehicle(vehicle_id) {
    try {
      const url = `${this.baseURL}/api/v2/f-issues/last-five?vehicle_id=${vehicle_id}`;
      const res = await this.axios.get(url);

      return res?.data?.data || [];
    } catch (err) {
      throw err;
    }
  }
}

export default FuelIssueService;
