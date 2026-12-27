import ServiceBase from "./ServiceBase";

class TVehicleKmplService extends ServiceBase {
  async getAll(
    vehicle_id = "",
    employee_id = "",
    status = "",
    start = "",
    end = "",
    page = 1,
    limit = 50,
  ) {
    try {
      const url = `${this.baseURL}/api/v2/t-vehicle-kmpl-sets?vehicle_id=${vehicle_id || ""}&employee_id=${employee_id}&status=${status}&startDate=${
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
        totalStatus: res?.data?.meta?.totalStatus || {
          all: 0,
        },
      };
      // return res?.data?.data || [];
    } catch (err) {
      throw err;
    }
  }

  async getOne(id) {
    try {
      const url = `${this.baseURL}/api/v2/t-vehicle-kmpl-sets/${id}`;
      const res = await this.axios.get(url);

      return res?.data?.data;
    } catch (err) {
      throw err;
    }
  }

  async create(payload) {
    try {
      const url = `${this.baseURL}/api/v2/t-vehicle-kmpl-sets`;
      const res = await this.axios.post(url, payload, this.multipartConfig);

      return res?.data?.data;
    } catch (err) {
      throw err;
    }
  }

  async update(id, payload) {
    try {
      const url = `${this.baseURL}/api/v2/t-vehicle-kmpl-sets/${id}`;
      const res = await this.axios.post(url, payload, this.multipartConfig);

      return res?.data;
    } catch (err) {
      throw err;
    }
  }

  async updateStatus(id, status) {
    try {
      const payload = { status };
      const url = `${this.baseURL}/api/v2/t-vehicle-kmpl-sets/${id}/status`; // Use the correct ID in the URL
      const res = await this.axios.post(url, payload);
      return res?.data;
    } catch (err) {
      throw err;
    }
  }

  async delete(id) {
    try {
      const url = `${this.baseURL}/api/v2/t-vehicle-kmpl-sets/${id}`;
      const res = await this.axios.delete(url);

      return res?.data;
    } catch (err) {
      throw err;
    }
  }
}

export default TVehicleKmplService;
