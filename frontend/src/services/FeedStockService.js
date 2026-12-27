import { toast } from "react-toastify";
import ServiceBase from "./ServiceBase";

class FeedStockService extends ServiceBase {
  async getAll(
    sectorId = "",
    childCategoryId = "",
    productId = "",
    serial_no = "",
    status = "in_stock",
    start = "",
    end = "",
  ) {
    try {
      const url = `${this.baseURL}/api/v2/feed-stocks?sectorId=${
        sectorId || ""
      }&childCategoryId=${childCategoryId || ""}&productId=${
        productId || ""
      }&serial_no=${serial_no || ""}&status=${
        status || "in_stock"
      }&startDate=${start || ""}&endDate=${end || ""}`;
      const res = await this.axios.get(url);
      //console.log(res);
      return res?.data?.data || [];
    } catch (err) {
      throw err;
    }
  }

  async getProductStocksByChildCategory(payload) {
    try {
      const { sectorId, childCategoryId } = payload;
      const url = `${this.baseURL}/api/v2/get-production-FeedStock?sectorId=${sectorId}&childCategoryId=${childCategoryId}`;
      const res = await this.axios.get(url);
      return res?.data?.data || [];
    } catch (err) {
      throw err;
    }
  }

  async getProductStocksByChildCategory(payload) {
    try {
      const { sectorId, childCategoryId } = payload;
      //const url = `/api/v2/get-production-EggStock?sectorId=${sectorId}&childCategoryId=${childCategoryId}`;
      const url = `${this.baseURL}/api/v2/get-production-FeedStock?sectorId=${sectorId}&childCategoryId=${childCategoryId}`;

      const res = await this.axios.get(url);

      if (res?.data?.status === "success" && res?.data?.data) {
        return res.data.data;
      } else {
        return [];
      }
    } catch (err) {
      console.error("Error fetching product stocks by child category:", err);
      throw err;
    }
  }

  async getProductStocksByChildCategory(payload) {
    try {
      const { sectorId, childCategoryId } = payload;
      const url = `${this.baseURL}/api/v2/get-production-FeedStock?sectorId=${sectorId}&childCategoryId=${childCategoryId}`;
      const res = await this.axios.get(url);
      return res?.data?.data || [];
    } catch (err) {
      throw err;
    }
  }
}

export default FeedStockService;
