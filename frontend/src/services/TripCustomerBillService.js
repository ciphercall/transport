import ServiceBase from "./ServiceBase";

class TripCustomerBillService extends ServiceBase {
  async getAll(
    trip_id = "",
    head_id = "",
    customer_id = "",
    driverId = "",
    status = "",
    start_date = "",
    end_date = "",
    page = 1,
    limit = 50,
  ) {
    try {
      const url = `${this.baseURL}/api/v2/trip-customer-bills?trip_id=${
        trip_id || ""
      }&head_id=${head_id}&customer_id=${customer_id}&driverId=${driverId}&status=${status}&start_date=${start_date}&end_date=${end_date}&page=${page}&limit=${limit}`;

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
        totalAmount: res?.data?.meta?.totalAmount || 1,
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
      const url = `${this.baseURL}/api/v2/trip-customer-bills/${id}`;
      const res = await this.axios.get(url);

      return res?.data?.data;
    } catch (err) {
      throw err;
    }
  }

  async create(payload) {
    try {
      const url = `${this.baseURL}/api/v2/trip-customer-bills`;
      const res = await this.axios.post(url, payload, this.multipartConfig);
      console.log(res);
      return res?.data?.data;
    } catch (err) {
      throw err;
    }
  }

  async update(id, payload) {
    try {
      const url = `${this.baseURL}/api/v2/trip-customer-bills/${id}`;
      const res = await this.axios.post(url, payload, this.multipartConfig);

      return res?.data;
    } catch (err) {
      throw err;
    }
  }

  async delete(id) {
    try {
      const url = `${this.baseURL}/api/v2/trip-customer-bills/${id}`;
      const res = await this.axios.delete(url);
      return res?.data;
    } catch (err) {
      throw err;
    }
  }

  async updateStatus(id, status) {
    try {
      const payload = { status };
      const url = `${this.baseURL}/api/v2/trip-customer-bills/${id}/status`;
      const res = await this.axios.post(url, payload);
      return res?.data;
    } catch (err) {
      throw err;
    }
  }
}

export default TripCustomerBillService;
