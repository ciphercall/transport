import ServiceBase from "./ServiceBase";

class TVMaintenanceJobService extends ServiceBase {
  async getAll(
    sector_id = "",
    vehicle_id = "",
    mechanic_id = "",
    workshop_id = "",
    //issue_type = "",
    issue_type = [],
    productType = [],
    product_id = "",
    status = "",
    start_date = "",
    end_date = "",
    page = 1,
    limit = 50,
  ) {
    try {
      const url = `${this.baseURL}/api/v2/t-vehicle-maintenance-jobs?sector_id=${
        sector_id || ""
      }&vehicle_id=${
        vehicle_id || ""
      }&mechanic_id=${mechanic_id}&workshop_id=${workshop_id}&issue_type=${issue_type}&productType=${productType}&product_id=${product_id}&start_date=${start_date}&end_date=${end_date}&status=${status}&page=${page}&limit=${limit}`;
      const res = await this.axios.get(url);
      return {
        mergedData: res?.data?.data,
        total: res?.data?.meta?.total,
        totalPrice: res?.data?.meta?.totalPrice,
        totalQuantity: res?.data?.meta?.totalQuantity,
        current_page: res?.data?.meta?.current_page,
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
      const url = `${this.baseURL}/api/v2/t-vehicle-maintenance-jobs/${id}`;
      const res = await this.axios.get(url);

      return res?.data?.data;
    } catch (err) {
      throw err;
    }
  }

  async create(payload) {
    try {
      const url = `${this.baseURL}/api/v2/t-vehicle-maintenance-jobs`;
      const res = await this.axios.post(url, payload, this.multipartConfig);
      console.log(res);
      return res?.data?.data;
    } catch (err) {
      throw err;
    }
  }

  async update(id, payload) {
    try {
      const url = `${this.baseURL}/api/v2/t-vehicle-maintenance-jobs/${id}`;
      const res = await this.axios.post(url, payload, this.multipartConfig);

      return res?.data;
    } catch (err) {
      throw err;
    }
  }

  async delete(id) {
    try {
      const url = `${this.baseURL}/api/v2/t-vehicle-maintenance-jobs/${id}`;
      const res = await this.axios.delete(url);
      return res?.data;
    } catch (err) {
      throw err;
    }
  }

  async updateStatus(id, status) {
    try {
      const payload = { status };
      const url = `${this.baseURL}/api/v2/t-vehicle-maintenance-jobs/${id}/status`; // Use the correct ID in the URL
      const res = await this.axios.post(url, payload);
      return res?.data;
    } catch (err) {
      throw err;
    }
  }

  async lastTenPartHistory({ vehicle_id, sector_id, part_id } = {}) {
    try {
      const params = new URLSearchParams();

      if (vehicle_id) params.append("vehicle_id", vehicle_id);
      if (sector_id) params.append("sector_id", sector_id);
      if (part_id) params.append("part_id", part_id);

      const query = params.toString();
      const url = `${this.baseURL}/api/v2/v-maintenance-jobs/last-ten-part-history${query ? `?${query}` : ""}`;

      const res = await this.axios.get(url);
      return res?.data?.data || [];
    } catch (err) {
      throw err;
    }
  }

  // movements related service
  async getVehicleWiseLastSixMonthJobs(vehicleId) {
    try {
      const res = await this.axios.get(
        `${this.baseURL}/api/v2/vehicle-maintenance-jobs/by-vehicle`,
        {
          params: {
            vehicle_id: vehicleId,
          },
        },
      );

      return Array.isArray(res?.data?.data) ? res.data.data : [];
    } catch (err) {
      console.error("getVehicleWiseLastSixMonthJobs error:", err);
      return [];
    }
  }

  async getMovementAutoFillFromMaintenanceJob(jobId) {
    try {
      const res = await this.axios.get(
        `${this.baseURL}/api/v2/vehicle-maintenance-jobs/${jobId}/movement-auto-fill`,
      );

      return res?.data?.data || null;
    } catch (err) {
      console.error("getMovementAutoFillFromMaintenanceJob error:", err);
      return null;
    }
  }
}

export default TVMaintenanceJobService;
