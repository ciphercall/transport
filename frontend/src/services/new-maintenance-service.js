import ServiceBase from "./ServiceBase";

class NewMaintenanceService extends ServiceBase {
  async getAll(filters = {}) {
    const params = Object.fromEntries(
      Object.entries(filters).filter(
        ([, value]) => value !== "" && value !== null && value !== undefined,
      ),
    );
    const url = `${this.baseURL}/api/v2/vehicle-issue-details`;
    const res = await this.axios.get(url, { params });
    return res?.data;
  }
}

export default NewMaintenanceService;
