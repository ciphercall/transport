import ServiceBase from "./ServiceBase";

class VTypesService extends ServiceBase {
  // async getAll(
  //   company_id = "",
  //   workshop_type = "",
  //   status = "",
  //   page = 1,
  //   limit = 50,
  // ) {
  //   try {
  //     const url = `${this.baseURL}/api/v2/t-vehicle-types?company_id=${
  //       company_id || ""
  //     }&workshop_type=${workshop_type}&status=${status}&page=${page}&limit=${limit}`;
  //     const res = await this.axios.get(url);
  //     return { mergedData: res?.data?.data, total: res?.data?.meta?.total };
  //   } catch (err) {
  //     throw err;
  //   }
  // }

  async getAll(
    name = "",
    page = 1,
    limit = 50,
  ) {
    try {
      const url = `${this.baseURL}/api/v2/t-vehicle-types?name=${
        name || ""
      }&page=${page}&limit=${limit}`;
      const res = await this.axios.get(url);

      return {
        data: res?.data?.data || [],
        total: res?.data?.meta?.total || 0,
        current_page: res?.data?.meta?.current_page || 1,
        last_page: res?.data?.meta?.last_page || 1,
        per_page: res?.data?.meta?.per_page || limit,
        success: true,
      };
    } catch (err) {
      return {
        data: [],
        total: 0,
        current_page: 1,
        last_page: 1,
        per_page: limit,
        success: false,
        error: err?.response?.data || err.message,
      };
    }
  }

  async getOne(id) {
    try {
      const url = `${this.baseURL}/api/v2/t-vehicle-types/${id}`;
      const res = await this.axios.get(url);

      return res?.data?.data;
    } catch (err) {
      throw err;
    }
  }

  async create(payload) {
    try {
      const url = `${this.baseURL}/api/v2/t-vehicle-types`;
      const res = await this.axios.post(url, payload, this.multipartConfig);
      console.log(res);
      return res?.data?.data;
    } catch (err) {
      throw err;
    }
  }

  async update(id, payload) {
    try {
      const url = `${this.baseURL}/api/v2/t-vehicle-types/${id}`;
      const res = await this.axios.post(url, payload, this.multipartConfig);

      return res?.data;
    } catch (err) {
      throw err;
    }
  }

  async delete(id) {
    try {
      const url = `${this.baseURL}/api/v2/t-vehicle-types/${id}`;
      const res = await this.axios.delete(url);
      return res?.data;
    } catch (err) {
      throw err;
    }
  }

  async updateStatus(id, status) {
    try {
      const payload = { status };
      const url = `${this.baseURL}/api/v2/t-vehicle-types/${id}/status`; // Use the correct ID in the URL
      const res = await this.axios.post(url, payload);
      return res?.data;
    } catch (err) {
      throw err;
    }
  }
}

export default VTypesService;
