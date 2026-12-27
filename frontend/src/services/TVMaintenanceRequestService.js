import ServiceBase from "./ServiceBase";

class TVMaintenanceRequestService extends ServiceBase {
  // async getAll(
  //   vehicle_id = "",
  //   issue_type = "",
  //   status = "",
  //   page = 1,
  //   limit = 50,
  // ) {
  //   try {
  //     const url = `${this.baseURL}/api/v2/t-vehicle-maintenance-requests?vehicle_id=${
  //       vehicle_id || ""
  //     }&issue_type=${issue_type}&status=${status}&page=${page}&limit=${limit}`;
  //     const res = await this.axios.get(url);
  //     return { mergedData: res?.data?.data, total: res?.data?.meta?.total };
  //   } catch (err) {
  //     throw err;
  //   }
  // }

  async getAll(
    vehicle_id = "",
    //issue_type = "",
    issue_type = [],
    status = "",
    workshop_id = "",
    driver_id = "",
    request_id = "",
    part_id = "",
    start_date = "",
    end_date = "",
    page = 1,
    limit = 50,
  ) {
    try {
      const url = `${this.baseURL}/api/v2/t-vehicle-maintenance-requests?vehicle_id=${
        vehicle_id || ""
      }&issue_type=${issue_type}&status=${status}&workshop_id=${workshop_id}&driver_id=${driver_id}&request_id=${request_id}&part_id=${part_id}&start_date=${start_date}&end_date=${end_date}&page=${page}&limit=${limit}`;
      const res = await this.axios.get(url);

      return {
        data: res?.data?.data || [],
        total: res?.data?.meta?.total || 0,
        totalEstimatedCost: res?.data?.meta?.totalEstimatedCost || 0,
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
      const url = `${this.baseURL}/api/v2/t-vehicle-maintenance-requests/${id}`;
      const res = await this.axios.get(url);

      return res?.data?.data;
    } catch (err) {
      throw err;
    }
  }

  async create(payload) {
    try {
      const url = `${this.baseURL}/api/v2/t-vehicle-maintenance-requests`;
      const res = await this.axios.post(url, payload, this.multipartConfig);
      console.log(res);
      return res?.data?.data;
    } catch (err) {
      throw err;
    }
  }

  async update(id, payload) {
    try {
      const url = `${this.baseURL}/api/v2/t-vehicle-maintenance-requests/${id}`;
      const res = await this.axios.post(url, payload, this.multipartConfig);

      return res?.data;
    } catch (err) {
      throw err;
    }
  }

  async delete(id) {
    try {
      const url = `${this.baseURL}/api/v2/t-vehicle-maintenance-requests/${id}`;
      const res = await this.axios.delete(url);
      return res?.data;
    } catch (err) {
      throw err;
    }
  }

  async updateStatus(id, status) {
    try {
      const payload = { status };
      const url = `${this.baseURL}/api/v2/t-vehicle-maintenance-requests/${id}/status`; // Use the correct ID in the URL
      const res = await this.axios.post(url, payload);
      return res?.data;
    } catch (err) {
      throw err;
    }
  }

  //
  // async getVehicleLastTwoMaintenanceData(vehicleId, requestDate) {
  //   const url = `${this.baseURL}/api/v2/vehicle-maintenance-history/${vehicleId}/${requestDate}`;
  //   const res = await this.axios.get(url);
  //   return res?.data;
  // }

  async getVehicleLastTwoMaintenanceData(vehicleId, requestDate) {
    const url = `${this.baseURL}/api/v2/vehicle-maintenance-history/${vehicleId}`;
    const res = await this.axios.get(url, {
      params: { request_date: requestDate },
    });
    return res?.data;
  }

  async getValidMaintenanceRequests() {
    try {
      const url = `${this.baseURL}/api/v2/vehicle-maintenance-valid-requests`;
      const res = await this.axios.get(url);
      //console.log(res);
      return res?.data?.data || [];
    } catch (err) {
      throw err;
    }
  }
}

export default TVMaintenanceRequestService;
