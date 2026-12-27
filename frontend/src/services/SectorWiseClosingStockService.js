import { toast } from "react-toastify";
import ServiceBase from "./ServiceBase";

class SectorWiseClosingStockService extends ServiceBase {
  async getAll({
    sectorId = "",
    productId = "",
    categoryId = "",
    subCategoryId = "",
    childCategoryId = "",
    search = "",
    page = 1,
    limit = 50,
  } = {}) {
    try {
      const params = new URLSearchParams();

      if (sectorId) params.append("sectorId", sectorId);
      if (productId) params.append("productId", productId);
      if (categoryId) params.append("categoryId", categoryId);
      if (subCategoryId) params.append("subCategoryId", subCategoryId);
      if (childCategoryId) params.append("childCategoryId", childCategoryId);
      if (search) params.append("search", search);

      params.append("page", page);
      params.append("limit", limit);

      const url = `${this.baseURL}/api/v2/sector-wise-closing-stocks?${params.toString()}`;

      const res = await this.axios.get(url);

      return {
        data: res?.data?.data || [],
        meta: res?.data?.meta || {
          total: 0,
          current_page: 1,
          last_page: 1,
          per_page: limit,
        },
      };
    } catch (err) {
      console.error("SectorWiseClosingStock getAll error:", err);
      throw err;
    }
  }

  async sync({ sectorId = "", productId = "", childCategoryId = "" } = {}) {
    try {
      const payload = {};

      if (sectorId) payload.sectorId = sectorId;
      if (productId) payload.productId = productId;
      if (childCategoryId) payload.childCategoryId = childCategoryId;

      const url = `${this.baseURL}/api/v2/sector-wise-closing-stocks/sync`;

      const res = await this.axios.post(url, payload);

      toast.success(res?.data?.message || "Stock synced successfully");

      return {
        synced: res?.data?.synced || 0,
        message: res?.data?.message || "Stock synced successfully",
      };
    } catch (err) {
      console.error("SectorWiseClosingStock sync error:", err);
      toast.error(
        err?.response?.data?.message || "Failed to sync sector wise stock",
      );
      throw err;
    }
  }
}

export default SectorWiseClosingStockService;
