import ServiceBase from "./ServiceBase";

class TripSuspenseSettlementService extends ServiceBase {
  async getAll(
    trip_id = "",
    driver_id = "",
    vehicle_id = "",
    status = "",
    start_date = "",
    end_date = "",
    page = 1,
    limit = 50,
  ) {
    try {
      const url = `${this.baseURL}/api/v2/trip-suspense-settlements?trip_id=${
        trip_id || ""
      }&driver_id=${driver_id}&vehicle_id=${vehicle_id}&status=${status}&start_date=${start_date}&end_date=${end_date}&page=${page}&limit=${limit}`;

      const res = await this.axios.get(url);

      return {
        data: res?.data?.data || [],
        total: res?.data?.meta?.total || 0,
        totalAdvanceAmount: res?.data?.meta?.totalAdvanceAmount || 0,
        totalExpenseAmount: res?.data?.meta?.totalExpenseAmount || 0,
        totalFuelAmount: res?.data?.meta?.totalFuelAmount || 0,
        totalUsedAmount: res?.data?.meta?.totalUsedAmount || 0,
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
      const url = `${this.baseURL}/api/v2/trip-suspense-settlements/${id}`;
      const res = await this.axios.get(url);

      const body = res?.data;
      // New detail responses return the trip (with settlement) directly;
      // older responses wrap the settlement in a `data` property.
      const record =
        body && Object.prototype.hasOwnProperty.call(body, "data")
          ? body.data
          : body;
      return record &&
        typeof record === "object" &&
        !Array.isArray(record) &&
        (record.settlement?.id != null || record.id != null)
        ? record
        : null;
    } catch (err) {
      throw err;
    }
  }

  async create(payload) {
    try {
      const url = `${this.baseURL}/api/v2/trip-suspense-settlements`;
      const res = await this.axios.post(url, payload, this.multipartConfig);
      console.log(res);
      return res?.data?.data;
    } catch (err) {
      throw err;
    }
  }

  async update(id, payload) {
    try {
      const url = `${this.baseURL}/api/v2/trip-suspense-settlements/${id}`;
      const res = await this.axios.post(url, payload, this.multipartConfig);

      return res?.data;
    } catch (err) {
      throw err;
    }
  }

  async delete(id) {
    try {
      const url = `${this.baseURL}/api/v2/trip-suspense-settlements/${id}`;
      const res = await this.axios.delete(url);
      return res?.data;
    } catch (err) {
      throw err;
    }
  }

  async updateStatus(id, status) {
    try {
      const payload = { status };
      const url = `${this.baseURL}/api/v2/trip-suspense-settlements/${id}/status`;
      const res = await this.axios.post(url, payload);
      return res?.data;
    } catch (err) {
      throw err;
    }
  }
}

export default TripSuspenseSettlementService;
