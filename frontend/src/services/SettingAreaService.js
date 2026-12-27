import ServiceBase from "./ServiceBase";

class SettingAreaService extends ServiceBase {
  async getAll(
    type = "",
    area_name_en = "",
    status = "",
    page = 1,
    limit = 50,
  ) {
    try {
      const url = `${this.baseURL}/api/v2/setting-areas?type=${
        type || ""
      }&area_name_en=${area_name_en}&status=${status}&page=${page}&limit=${limit}`;
      const res = await this.axios.get(url);
      return {
        mergedData: res?.data?.data,
        total: res?.data?.meta?.total,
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
      const url = `${this.baseURL}/api/v2/setting-areas/${id}`;
      const res = await this.axios.get(url);

      return res?.data?.data;
    } catch (err) {
      throw err;
    }
  }

  async create(payload) {
    try {
      const url = `${this.baseURL}/api/v2/setting-areas`;
      const res = await this.axios.post(url, payload, this.multipartConfig);
      console.log(res);
      return res?.data?.data;
    } catch (err) {
      throw err;
    }
  }

  async update(id, payload) {
    try {
      const url = `${this.baseURL}/api/v2/setting-areas/${id}`;
      const res = await this.axios.post(url, payload, this.multipartConfig);

      return res?.data;
    } catch (err) {
      throw err;
    }
  }

  async delete(id) {
    try {
      const url = `${this.baseURL}/api/v2/setting-areas/${id}`;
      const res = await this.axios.delete(url);
      return res?.data;
    } catch (err) {
      throw err;
    }
  }

  async updateStatus(id, status) {
    try {
      const payload = { status };
      const url = `${this.baseURL}/api/v2/setting-areas/${id}/status`; // Use the correct ID in the URL
      const res = await this.axios.post(url, payload);
      return res?.data;
    } catch (err) {
      throw err;
    }
  }

  async getAreaActiveList() {
    try {
      const url = `${this.baseURL}/api/v2/get-area-active-list`;
      const res = await this.axios.get(url);
      //console.log(res);
      return res?.data?.data || [];
    } catch (err) {
      throw err;
    }
  }
}

export default SettingAreaService;
