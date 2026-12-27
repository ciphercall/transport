import ServiceBase from "./ServiceBase";

// const local = "http://127.0.0.1:8000";

class TpVehiclesService extends ServiceBase {
  // async getAll(
  //   id = "",
  //   vehicleSize= "",
  //   gpsDeviceId= "",
  //   vehicleModelId= "",
  //   vehicleTypeId = "",
  //   fuelType = "",
  //   ownership = "",
  //   status = "",
  //   purchaseDateFrom= "",
  //   purchaseDateTo= "",
  //   keyword="",
  //   page = 1,
  //   limit = 25,
  // ) {
  //   try {
  //     const url = `${this.baseURL}/api/v2/t-vehicles?
  //     id=${id}&
  //     vehicleSize=${vehicleSize}&
  //     gpsDeviceId=${gpsDeviceId}&
  //     vehicleModelId=${vehicleModelId}&
  //     vehicleTypeId=${vehicleTypeId}&
  //     fuelType=${fuelType}&
  //     ownership=${ownership}&
  //     status=${status}&
  //     purchaseDateFrom=${purchaseDateFrom}&
  //     purchaseDateTo=${purchaseDateTo}&
  //     keyword=${keyword}&
  //     page=${page}&
  //     limit=${limit}`;
  //
  //     const res = await this.axios.get(url);
  //
  //     return {
  //       data: res?.data?.data || [],
  //       total: res?.data?.total || 0,
  //       current_page: res?.data?.current_page || 1,
  //       success: res?.data?.success || false,
  //     };
  //   } catch (err) {
  //     throw err;
  //   }
  // }

  async getAll(
    tVehicleNo = "",
    vehicleSize = "",
    gpsDeviceId = "",
    vehicleModelId = "",
    vehicleTypeId = "",
    fuelType = "",
    ownership = "",
    status = "",
    purchaseDateFrom = "",
    purchaseDateTo = "",
    keyword = "",
    page = 1,
    limit = 100,
  ) {
    try {
      const res = await this.axios.get(`${this.baseURL}/api/v2/t-vehicles`, {
        params: {
          tVehicleNo,
          vehicleSize,
          gpsDeviceId,
          vehicleModelId,
          vehicleTypeId,
          fuelType,
          ownership,
          status,
          purchaseDateFrom,
          purchaseDateTo,
          keyword,
          page,
          limit,
        },
      });

      return {
        data: res?.data?.data || [],
        total: res?.data?.total || 0,
        current_page: res?.data?.current_page || 1,
        success: res?.data?.success || false,
        totalStatus: res?.data?.totalStatus || {
          all: 0,
          pending: 0,
          approved: 0,
          declined: 0,
          inactive: 0,
        },
      };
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
      const url = `${this.baseURL}/api/v2/t-vehicles`;
      const res = await this.axios.post(url, payload, this.multipartConfig);

      return res?.data?.data;
    } catch (err) {
      throw err;
    }
  }

  async update(id, payload) {
    try {
      const url = `${this.baseURL}/api/v2/t-vehicles/${id}`;
      const res = await this.axios.post(url, payload, this.multipartConfig);

      return res?.data;
    } catch (err) {
      throw err;
    }
  }

  async updateStatus(id, status) {
    try {
      const payload = { status };
      const url = `${this.baseURL}/api/v2/tv/status/${id}`; // Use the correct ID in the URL
      const res = await this.axios.post(url, payload);
      return res?.data;
    } catch (err) {
      throw err;
    }
  }

  async delete(id) {
    try {
      const url = `${this.baseURL}/api/v2/t-vehicles/${id}`;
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

  async getActiveVehicleRaw() {
    try {
      const res = await this.axios.get(
        `${this.baseURL}/api/v2/t-vehicles/active-raw`,
      );

      return res?.data?.data || [];
    } catch (err) {
      throw err;
    }
  }
}

export default TpVehiclesService;
