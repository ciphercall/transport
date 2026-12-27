import ServiceBase from "./ServiceBase";

class TVehicleCategoryService extends ServiceBase {
  async getAll() {
    try {
      const url = `${this.baseURL}/api/v2/t-vehicle-categories`;
      const res = await this.axios.get(url);
      console.log(res);

      return res?.data?.data || [];
    } catch (err) {
      throw err;
    }
  }

  
}

export default TVehicleCategoryService;
