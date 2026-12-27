import ServiceBase from "./ServiceBase";

class TripPointService extends ServiceBase {
  async getAll(
    trip_id = "",
    point_type = "",
    status = "",
    page = 1,
    limit = 50,
  ) {
    try {
      const url = `${this.baseURL}/api/v2/t-trip-points?trip_id=${
        trip_id || ""
      }&point_type=${point_type}&status=${status}&page=${page}&limit=${limit}`;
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
      const url = `${this.baseURL}/api/v2/t-trip-points/${id}`;
      const res = await this.axios.get(url);

      return res?.data?.data;
    } catch (err) {
      throw err;
    }
  }

  async create(payload) {
    try {
      const url = `${this.baseURL}/api/v2/t-trip-points`;
      const res = await this.axios.post(url, payload, this.multipartConfig);
      console.log(res);
      return res?.data?.data;
    } catch (err) {
      throw err;
    }
  }

  async update(id, payload) {
    try {
      const url = `${this.baseURL}/api/v2/t-trip-points/${id}`;
      const res = await this.axios.post(url, payload, this.multipartConfig);

      return res?.data;
    } catch (err) {
      throw err;
    }
  }

  async delete(id) {
    try {
      const url = `${this.baseURL}/api/v2/t-trip-points/${id}`;
      const res = await this.axios.delete(url);
      return res?.data;
    } catch (err) {
      throw err;
    }
  }

  async updateStatus(id, status) {
    try {
      const payload = { status };
      const url = `${this.baseURL}/api/v2/t-trip-points/${id}/status`; // Use the correct ID in the URL
      const res = await this.axios.post(url, payload);
      return res?.data;
    } catch (err) {
      throw err;
    }
  }
}

export default TripPointService;
