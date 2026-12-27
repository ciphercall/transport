import ServiceBase from "./ServiceBase";
class ProductService extends ServiceBase {
  async getAll(
    productId = "",
    productName = "",
    categoryId = "",
    subCategoryId = "",
    childCategoryId = "",
    status = "",
  ) {
    try {
      // const url = `${this.baseURL}/api/v2/products`;
      const url = `${this.baseURL}/api/v2/products?productId=${
        productId || ""
      }&productName=${productName || ""}&categoryId=${
        categoryId || ""
      }&subCategoryId=${subCategoryId || ""}&childCategoryId=${
        childCategoryId || ""
      }&status=${status}`;

      const res = await this.axios.get(url);
      // console.log(res);

      return res?.data?.data || [];
    } catch (err) {
      throw err;
    }
  }

  async getOne(id) {
    try {
      const url = `${this.baseURL}/api/v2/products/${id}`;
      const res = await this.axios.get(url);

      return res?.data?.data;
    } catch (err) {
      throw err;
    }
  }

  async create(payload) {
    try {
      const url = `${this.baseURL}/api/v2/products`;
      const res = await this.axios.post(url, payload, this.multipartConfig);

      return res?.data?.data;
    } catch (err) {
      throw err;
    }
  }

  async update(id, payload) {
    try {
      const url = `${this.baseURL}/api/v2/products/${id}`;
      const res = await this.axios.post(url, payload, this.multipartConfig);

      return res?.data;
    } catch (err) {
      throw err;
    }
  }

  async delete(id) {
    try {
      const url = `${this.baseURL}/api/v2/products/${id}`;
      const res = await this.axios.delete(url);

      return res?.data;
    } catch (err) {
      throw err;
    }
  }

  async updateStatus(id, status) {
    try {
      const payload = { status };
      const url = `${this.baseURL}/api/v2/pro/status/update/${id}`;
      const res = await this.axios.post(url, payload);

      return res?.data;
    } catch (err) {
      throw err;
    }
  }

  async getProList() {
    try {
      const url = `${this.baseURL}/api/v2/get-pro-list`;
      const res = await this.axios.get(url);
      //console.log(res);
      return res?.data?.data || [];
    } catch (err) {
      throw err;
    }
  }

  async getApproveProList(
    productId = "",
    productName = "",
    shortName = "",
    categoryId = "",
    oldProductId = "",
    sn = "",
    status = "approved",
    subCategoryId = "",
    childCategoryId = "",
  ) {
    try {
      const url = `${this.baseURL}/api/v2/products?productId=${
        productId || ""
      }&productName=${productName || ""}&shortName=${
        shortName || ""
      }&categoryId=${categoryId || ""}&oldProductId=${oldProductId || ""}&sn=${sn || ""}&status=${status}&subCategoryId=${subCategoryId || ""}&childCategoryId=${childCategoryId || ""}`;

      const res = await this.axios.get(url);
      //console.log(res);

      return res?.data?.data || [];
    } catch (err) {
      throw err;
    }
  }

  async getProductsWithStock(id, sector) {
    try {
      const url = `${this.baseURL}/api/v2/pro/c-category/${id}?sectorId=${sector}`;

      const res = await this.axios.get(url);
      //console.log(res);

      return res?.data || [];
    } catch (err) {
      throw err;
    }
  }

  async getProCateList() {
    try {
      const url = `${this.baseURL}/api/v2/get-cate-pro-list`;
      const res = await this.axios.get(url);
      //console.log(res);
      return res?.data?.data || [];
    } catch (err) {
      throw err;
    }
  }

  // async getProductsByChildCategory(id) {
  //   try {
  //     const url = `${this.baseURL}/api/v2/products/child-category/${id}`;
  //     console.log('Constructed URL:', url);
  //     const res = await this.axios.get(url);
  //     console.log('API Response:', res);
  //     return res?.data?.data || [];
  //   } catch (err) {
  //     throw err;
  //   }
  // }

  async getProductsByChildCategory(childCategoryId, sectorId) {
    try {
      // console.log(
      //   'Received parameters - childCategoryId:',
      //   childCategoryId,
      //   'sectorId:',
      //   sectorId
      // );

      if (!sectorId) {
        throw new Error("sectorId is required");
      }

      const url = `${this.baseURL}/api/v2/products/child-category/${childCategoryId}?sectorId=${sectorId}`;
      console.log("Constructed URL:", url);
      const res = await this.axios.get(url);
      console.log("API Response:", res);
      return res?.data?.data || [];
    } catch (err) {
      throw err;
    }
  }

  async getProductById(productId) {
    try {
      const data = await this.getOne(productId);
      // console.log('data', data);

      const unitId = data?.unit?.id;
      const unitName = data?.unit?.name;
      return { unitId, unitName };
    } catch (err) {
      console.error("Error fetching product data:", err);
      return { unitId: "", unitName: "" };
    }
  }

  async getProductDetailsById(productId) {
    try {
      const data = await this.getOne(productId);
      return data;
    } catch (err) {
      console.error("Error fetching product data:", err);
    }
  }

  // filtering childCategory to product eggStock
  async getChildCateProApproveList() {
    try {
      const url = `${this.baseURL}/api/v2/getChildCateProList`;
      const res = await this.axios.get(url);
      //console.log(res);
      return res?.data?.data || [];
    } catch (err) {
      throw err;
    }
  }

  // filtering childCategory to product //maintenance

  // async getSubCateProductApproveListOld(childCategoryId = null, sectorId = null) {
  //   try {
  //     let params = [];

  //     if (childCategoryId) {
  //       params.push(`childCategoryId=${childCategoryId}`);
  //     }

  //     if (sectorId) {
  //       params.push(`sectorId=${sectorId}`);
  //     }

  //     const queryString = params.length ? `?${params.join("&")}` : "";

  //     const url = `${this.baseURL}/api/v2/getSubCateProList${queryString}`;

  //     const res = await this.axios.get(url);
  //     return res?.data?.data || [];
  //   } catch (err) {
  //     throw err;
  //   }
  // }

  async getSubCateProductApproveList(childCategoryId = null, sectorId = null) {
    try {
      const params = new URLSearchParams();

      if (
        childCategoryId !== null &&
        childCategoryId !== undefined &&
        childCategoryId !== ""
      ) {
        params.append("childCategoryId", childCategoryId);
      }

      if (sectorId !== null && sectorId !== undefined && sectorId !== "") {
        params.append("sectorId", sectorId);
      }

      const queryString = params.toString();

      const url = `${this.baseURL}/api/v2/getSubCateProList${
        queryString ? `?${queryString}` : ""
      }`;

      const res = await this.axios.get(url);

      //return res?.data?.data ?? [];

      //add
      const data = res?.data?.data ?? [];

      return data.map((product) => ({
        ...product,
        serialList: Array.isArray(product.serialList)
          ? product.serialList.map((serial) => ({
              ...serial,
              maintenanceMode: Boolean(serial.maintenanceMode),
            }))
          : [],
        stockList: Array.isArray(product.stockList) ? product.stockList : [],
        isAuthorized: res?.data?.isAuthorized,
        // isAuthorized: true,
      }));
    } catch (err) {
      console.error("getSubCateProductApproveList error:", err);
      throw err;
    }
  }

  async getSubCateProductApproveListUpdateM(
    childCategoryId = null,
    sectorId = null,
    vehicleId = null,
  ) {
    try {
      const params = new URLSearchParams();

      if (
        childCategoryId !== null &&
        childCategoryId !== undefined &&
        childCategoryId !== ""
      ) {
        params.append("childCategoryId", childCategoryId);
      }

      if (sectorId !== null && sectorId !== undefined && sectorId !== "") {
        params.append("sectorId", sectorId);
      }

      if (vehicleId !== null && vehicleId !== undefined && vehicleId !== "") {
        params.append("vehicleId", vehicleId);
      }

      const queryString = params.toString();

      const url = `${this.baseURL}/api/v2/getSubCateProListUpdateM${
        queryString ? `?${queryString}` : ""
      }`;

      const res = await this.axios.get(url);

      // return res?.data?.data ?? [];

      const data = res?.data?.data ?? [];

      return data.map((product) => ({
        ...product,
        serialList: Array.isArray(product.serialList)
          ? product.serialList.map((serial) => ({
              ...serial,
              maintenanceMode: Boolean(serial.maintenanceMode),
            }))
          : [],
        stockList: Array.isArray(product.stockList) ? product.stockList : [],
      }));
    } catch (err) {
      console.error("getSubCateProductApproveListUpdateM error:", err);
      throw err;
    }
  }

  //Feed sales
  async getFeedProductsWithStock(id, sector) {
    try {
      const url = `${this.baseURL}/api/v2/pro/fc-category/${id}?sectorId=${sector}`;

      const res = await this.axios.get(url);
      //console.log(res);

      return res?.data || [];
    } catch (err) {
      throw err;
    }
  }

  async getFeedProductsCateWithStock(id, sector) {
    try {
      const url = `${this.baseURL}/api/v2/pro/f-cate-category/${id}?sectorId=${sector}`;

      const res = await this.axios.get(url);
      //console.log(res);

      return res?.data || [];
    } catch (err) {
      throw err;
    }
  }
  async getFeedProductsByChildCategory(childCategoryId, sectorId) {
    try {
      // console.log(
      //   'Received parameters - childCategoryId:',
      //   childCategoryId,
      //   'sectorId:',
      //   sectorId
      // );

      if (!sectorId) {
        throw new Error("sectorId is required");
      }

      const url = `${this.baseURL}/api/v2/feed-products/child-category/${childCategoryId}?sectorId=${sectorId}`;
      console.log("Constructed URL:", url);
      const res = await this.axios.get(url);
      console.log("API Response:", res);
      return res?.data?.data || [];
    } catch (err) {
      throw err;
    }
  }

  //
  async getFeedProductsByCategory(categoryId, sectorId) {
    try {
      // console.log(
      //   'Received parameters - childCategoryId:',
      //   childCategoryId,
      //   'sectorId:',
      //   sectorId
      // );

      if (!sectorId) {
        throw new Error("sectorId is required");
      }

      const url = `${this.baseURL}/api/v2/feed-products/category/${categoryId}?sectorId=${sectorId}`;
      console.log("Constructed URL:", url);
      const res = await this.axios.get(url);
      console.log("API Response:", res);
      return res?.data?.data || [];
    } catch (err) {
      throw err;
    }
  }

  //

  async getApprovedFeedProducts() {
    try {
      const url = `${this.baseURL}/api/v2/approved-feed-products`;
      const res = await this.axios.get(url);
      //console.log(res);
      return res?.data?.data || [];
    } catch (err) {
      throw err;
    }
  }

  async getApproveChicksProducts() {
    try {
      const url = `${this.baseURL}/api/v2/approved-chicks-products`;
      const res = await this.axios.get(url);
      //console.log(res);
      return res?.data?.data || [];
    } catch (err) {
      throw err;
    }
  }

  async getChicksProductsByChildCategory(childCategoryId, sectorId) {
    try {
      // console.log(
      //   'Received parameters - childCategoryId:',
      //   childCategoryId,
      //   'sectorId:',
      //   sectorId
      // );

      if (!sectorId) {
        throw new Error("sectorId is required");
      }

      const url = `${this.baseURL}/api/v2/chicks-products/child-category/${childCategoryId}?sectorId=${sectorId}`;
      console.log("Constructed URL:", url);
      const res = await this.axios.get(url);
      console.log("API Response:", res);
      return res?.data?.data || [];
    } catch (err) {
      throw err;
    }
  }

  //Chicks sales
  async getChicksProductsWithStock(id, sector) {
    try {
      const url = `${this.baseURL}/api/v2/pro/chc-category/${id}?sectorId=${sector}`;

      const res = await this.axios.get(url);
      //console.log(res);

      return res?.data || [];
    } catch (err) {
      throw err;
    }
  }

  async getApproveChicksAllProducts() {
    try {
      const url = `${this.baseURL}/api/v2/all-chicks-products`;
      const res = await this.axios.get(url);
      //console.log(res);
      return res?.data?.data || [];
    } catch (err) {
      throw err;
    }
  }

  async getAvailableChicksStocks(sectorId) {
    try {
      const url = `${this.baseURL}/api/v2/chicks-products-stock?sectorId=${sectorId}`;
      const res = await this.axios.get(url);
      return res?.data || []; // your controller returns array directly, not under `.data`
    } catch (err) {
      throw err;
    }
  }

  //
  async getLatestProductId() {
    try {
      const url = `${this.baseURL}/api/v2/products/latest-id`;
      const res = await this.axios.get(url);
      // console.log(res.data);
      return res.data?.nextId || null;
    } catch (err) {
      console.error("Error fetching latest product ID:", err);
      throw err;
    }
  }

  async getByChildCategory(childCategoryId) {
    try {
      const url = `${this.baseURL}/api/v2/products/by-child/${childCategoryId}`;
      const res = await this.axios.get(url);
      return res.data?.data || [];
    } catch (err) {
      console.error("Error loading products:", err);
      throw err;
    }
  }

  //  store-requests/product-history?product_id=91
  async getByProductHistory(id) {
    try {
      const url = `${this.baseURL}/api/v2/store-requests/product-history?product_id=${id}`;
      const res = await this.axios.get(url);
      return res.data?.data || [];
    } catch (err) {
      console.error("Error loading products:", err);
      throw err;
    }
  }

  // filtering childCategory to product //movements
  async getVehicleSubCateProductApproveList(childCategoryId, vehicleId) {
    try {
      const url = `${this.baseURL}/api/v2/getItemSubCateProList?childCategoryId=${childCategoryId}&vehicleId=${vehicleId}`;
      const res = await this.axios.get(url);
      return res?.data?.data || [];
    } catch (err) {
      throw err;
    }
  }

  //fuel products sector with stock

  async getApprovedFuelProducts00Main(sectorId, productId = null) {
    try {
      const url = `${this.baseURL}/api/v2/approved-fuel-products`;

      const res = await this.axios.get(url, {
        params: {
          sectorId,
          ...(productId ? { productId } : {}),
        },
      });

      return res?.data?.data || [];
    } catch (err) {
      throw err;
    }
  }

  //fuel products only

  async getApprovedFuelProducts() {
    try {
      const url = `${this.baseURL}/api/v2/approved-fuel-products`;
      const res = await this.axios.get(url);

      return res?.data?.data || [];
    } catch (err) {
      throw err;
    }
  }

  async getFuelProducts() {
    try {
      const url = `${this.baseURL}/api/v2/fuel-products`;
      const res = await this.axios.get(url);

      return res.data?.data || [];
    } catch (err) {
      console.error("Error loading products:", err);
      throw err;
    }
  }

  //
  async getProductWiseChildCategoryApproveList({
    productId = "",
    childCategoryId = "",
    sectorId = "",
  } = {}) {
    try {
      const url = `${this.baseURL}/api/v2/get-product-wise-child-category-approve-list`;

      const res = await this.axios.get(url, {
        params: {
          productId: productId || "",
          childCategoryId: childCategoryId || "",
          sectorId: sectorId || "",
        },
      });

      return res?.data?.data || [];
    } catch (error) {
      console.error(
        "Error fetching product wise child category stock list:",
        error,
      );
      throw error;
    }
  }
}

export default ProductService;
