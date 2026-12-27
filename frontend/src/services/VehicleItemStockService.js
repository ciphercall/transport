import ServiceBase from "./ServiceBase";

class TWorkshopService extends ServiceBase {
  async getAll(
    vehicleId = "",
    categoryId = "",
    subCategoryId = "",
    childCategoryId = "",
    productId = "",
    usageType = "",
    status = "",
    startDate = "",
    endDate = "",
    page = 1,
    limit = 50,
  ) {
    try {
      const url = `${this.baseURL}/api/v2/vehicle-item-stocks?vehicleId=${
        vehicleId || ""
      }&categoryId=${categoryId}&subCategoryId=${subCategoryId}&childCategoryId=${childCategoryId}&productId=${productId}&usageType=${usageType}&status=${status}&start_date=${startDate}&end_date=${endDate}&page=${page}&limit=${limit}`;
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

  async getPersonalItems(
    vehicleId = "",
    subCategoryId = "",
    childCategoryId = "",
    productId = "",
    usageType = "",
    status = "",
    startDate = "",
    endDate = "",
    page = 1,
    limit = 50,
  ) {
    try {
      const url = `${this.baseURL}/api/v2/v-item-stocks/personal-items?vehicleId=${
        vehicleId || ""
      }&subCategoryId=${subCategoryId}&childCategoryId=${childCategoryId}&productId=${productId}&usageType=${usageType}&status=${status}&start_date=${startDate}&end_date=${endDate}&page=${page}&limit=${limit}`;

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
}

export default TWorkshopService;
