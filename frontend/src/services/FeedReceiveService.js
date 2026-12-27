import ServiceBase from "./ServiceBase";

class FeedReceiveService extends ServiceBase {
  async getAll(
    recId = "",
    recStore = "",
    transferFrom = "",
    childCategoryId = "",
    productId = "",
    sn = "",
    status = "",
    start = "",
    end = "",
    page = 1,
    limit = 10,
  ) {
    try {
      const url = `${this.baseURL}/api/v2/feed-receives?recId=${
        recId || ""
      }&recStore=${recStore || ""}&transferFrom=${
        transferFrom || ""
      }&childCategoryId=${childCategoryId}&productId=${productId}&sn=${sn}&status=${status}&startDate=${
        start || ""
      }&endDate=${end || ""}&page=${page}&limit=${limit}`;

      const res = await this.axios.get(url);
      console.log("API Response:", res);
      //return res?.data?.data || [];
      return { mergedData: res?.data?.data, total: res?.data?.meta?.total };
    } catch (err) {
      throw err;
    }
  }

  async getOne(id) {
    try {
      const url = `${this.baseURL}/api/v2/feed-receives/${id}`;
      const res = await this.axios.get(url);

      return res?.data?.data;
    } catch (err) {
      throw err;
    }
  }

  async create(payload) {
    try {
      const url = `${this.baseURL}/api/v2/feed-receives`;
      const res = await this.axios.post(url, payload, this.multipartConfig);
      console.log(res);
      return res?.data?.data;
    } catch (err) {
      throw err;
    }
  }

  async update(id, payload) {
    try {
      const url = `${this.baseURL}/api/v2/feed-receives/${id}`;
      const res = await this.axios.post(url, payload, this.multipartConfig);

      return res?.data;
    } catch (err) {
      throw err;
    }
  }

  async delete(id) {
    try {
      const url = `${this.baseURL}/api/v2/feed-receives/${id}`;
      const res = await this.axios.delete(url);

      return res?.data;
    } catch (err) {
      throw err;
    }
  }

  async updateStatus(id, status) {
    try {
      const payload = { status };
      const url = `${this.baseURL}/api/v2/feed-receives/${id}/status`; // Use the correct ID in the URL
      const res = await this.axios.post(url, payload);
      return res?.data;
    } catch (err) {
      throw err;
    }
  }

  async getNextBatch(productId) {
    try {
      const url = `${this.baseURL}/api/v2/get-next-batch/${productId}`;
      const res = await this.axios.get(url);
      return res?.data?.batchNo;
    } catch (error) {
      console.error("Error fetching next batch number:", error);
      throw error;
    }
  }

  async getNextSnStart(productId, prefix) {
    try {
      const url = `${this.baseURL}/api/v2/next-sn-start?productId=${encodeURIComponent(
        productId,
      )}&prefix=${encodeURIComponent(prefix)}`;

      const res = await this.axios.get(url);
      return res?.data?.nextStart; // controller returns { nextStart: X }
    } catch (err) {
      throw err;
    }
  }

  //approved oldTransferId marked
  async getApprovedOldTransferIds() {
    try {
      const url = `${this.baseURL}/api/v2/transport-receives/approved-old-transfer-ids`;
      const res = await this.axios.get(url);
      return res?.data?.data || [];
    } catch (err) {
      throw err;
    }
  }
}

export default FeedReceiveService;
