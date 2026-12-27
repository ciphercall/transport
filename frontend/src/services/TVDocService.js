import ServiceBase from "./ServiceBase";

// const local = "http://127.0.0.1:8000";

class TVDocService extends ServiceBase {
  async getAll(
    vehicleId = "",
    type = "",
    status = "",
    start_date = "",
    end_date = "",
    page = 1,
    limit = 25,
  ) {
    try {
      const url = `${this.baseURL}/api/v2/t-documents?vehicleId=${
        vehicleId || ""
      }&type=${type}&status=${status}&start_date=${start_date}&end_date=${end_date}&page=${page}&limit=${limit}`;

      const res = await this.axios.get(url);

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
      const url = `${this.baseURL}/api/v2/t-vehicles/${id}`;
      const res = await this.axios.get(url);

      return res?.data?.data;
    } catch (err) {
      throw err;
    }
  }

  async create(payload) {
    try {
      const url = `${this.baseURL}/api/v2/t-documents`;
      const res = await this.axios.post(url, payload, this.multipartConfig);

      return res?.data?.data;
    } catch (err) {
      throw err;
    }
  }

  async update(id, payload) {
    try {
      const url = `${this.baseURL}/api/v2/t-documents/${id}`;
      const res = await this.axios.post(url, payload, this.multipartConfig);

      return res?.data;
    } catch (err) {
      throw err;
    }
  }

  async updateStatus(id, status) {
    console.log("id", id);
    try {
      const payload = { status };
      const url = `${this.baseURL}/api/v2/t-documents/${id}/status`; // Use the correct ID in the URL
      const res = await this.axios.post(url, payload);
      return res?.data;
    } catch (err) {
      throw err;
    }
  }

  async delete(id) {
    try {
      const url = `${this.baseURL}/api/v2/t-documents/${id}`;
      const res = await this.axios.delete(url);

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
}

export default TVDocService;
