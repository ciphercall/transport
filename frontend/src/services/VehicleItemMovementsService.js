import ServiceBase from "./ServiceBase";

class TWorkshopService extends ServiceBase {
  async getAll(
    trx_code = "",
    trx_type = "",
    maintenance_job_id = "",
    to_vehicle_id = "",
    from_vehicle_id = "",
    status = "",
    start_date = "",
    end_date = "",
    page = 1,
    limit = 50,
  ) {
    try {
      const url = `${this.baseURL}/api/v2/vehicle-item-movements?trx_code=${
        trx_code || ""
      }&trx_type=${trx_type}&maintenance_job_id=${maintenance_job_id}&to_vehicle_id=${to_vehicle_id}&from_vehicle_id=${from_vehicle_id}&status=${status}&start_date=${start_date}&end_date=${end_date}&page=${page}&limit=${limit}`;

      const res = await this.axios.get(url);

      return {
        data: res?.data?.data || [],
        total: res?.data?.meta?.total || 0,
        current_page: res?.data?.meta?.current_page || 1,
        last_page: res?.data?.meta?.last_page || 1,
        per_page: res?.data?.meta?.per_page || limit,
        totalStatus: res?.data?.meta?.totalStatus || {
          all: 0,
        },
        success: true,
      };
    } catch (err) {
      return {
        data: [],
        total: 0,
        current_page: 1,
        last_page: 1,
        per_page: limit,
        totalStatus: {
          all: 0,
        },
        success: false,
        error: err?.response?.data || err.message,
      };
    }
  }

  async getOne(id) {
    try {
      const url = `${this.baseURL}/api/v2/vehicle-item-movements/${id}`;
      const res = await this.axios.get(url);

      return res?.data?.data;
    } catch (err) {
      throw err;
    }
  }

  async create(payload) {
    try {
      const url = `${this.baseURL}/api/v2/vehicle-item-movements`;
      const res = await this.axios.post(url, payload, this.multipartConfig);
      console.log(res);
      return res?.data?.data;
    } catch (err) {
      throw err;
    }
  }

  async update(id, payload) {
    try {
      const url = `${this.baseURL}/api/v2/vehicle-item-movements/${id}`;
      const res = await this.axios.post(url, payload, this.multipartConfig);

      return res?.data;
    } catch (err) {
      throw err;
    }
  }

  async delete(id) {
    try {
      const url = `${this.baseURL}/api/v2/vehicle-item-movements/${id}`;
      const res = await this.axios.delete(url);
      return res?.data;
    } catch (err) {
      throw err;
    }
  }

  async updateStatus(id, status) {
    try {
      const payload = { status };
      const url = `${this.baseURL}/api/v2/vehicle-item-movements/${id}/status`; // Use the correct ID in the URL
      const res = await this.axios.post(url, payload);
      return res?.data;
    } catch (err) {
      throw err;
    }
  }

  async lastTenHistory({ vehicle_id, product_id } = {}) {
    try {
      const params = new URLSearchParams();

      if (vehicle_id) params.append("vehicle_id", vehicle_id);
      if (product_id) params.append("product_id", product_id);

      const query = params.toString();
      const url = `${this.baseURL}/api/v2/v-movements/last-ten-history${query ? `?${query}` : ""}`;

      const res = await this.axios.get(url);
      return res?.data?.data || [];
    } catch (err) {
      throw err;
    }
  }
}

export default TWorkshopService;
