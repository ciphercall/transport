import ServiceBase from "./ServiceBase";

class CategoryService extends ServiceBase {
  async getAll() {
    try {
      const url = `${this.baseURL}/api/v2/categories`;
      const res = await this.axios.get(url);

      return res?.data?.data || [];
    } catch (err) {
      throw err;
    }
  }

  async getOne(id) {
    try {
      const url = `${this.baseURL}/api/v2/categories/${id}`;
      const res = await this.axios.get(url);

      return res?.data?.data;
    } catch (err) {
      throw err;
    }
  }

  async create(payload) {
    try {
      const url = `${this.baseURL}/api/v2/categories`;
      const res = await this.axios.post(url, payload, this.multipartConfig);

      return res?.data?.data;
    } catch (err) {
      throw err;
    }
  }

  async update(id, payload) {
    try {
      const url = `${this.baseURL}/api/v2/categories/${id}`;
      const res = await this.axios.post(url, payload, this.multipartConfig);

      return res?.data;
    } catch (err) {
      throw err;
    }
  }

  async delete(id) {
    try {
      const url = `${this.baseURL}/api/v2/categories/${id}`;
      const res = await this.axios.delete(url);

      return res?.data;
    } catch (err) {
      throw err;
    }
  }

  async updateStatus(id, status) {
    try {
      const payload = { status };
      const url = `${this.baseURL}/api/v2/cat/status/update/${id}`;
      const res = await this.axios.post(url, payload);

      return res?.data;
    } catch (err) {
      throw err;
    }
  }

  async getCateList() {
    try {
      const url = `${this.baseURL}/api/v2/get-cate-list`;
      const res = await this.axios.get(url);
      //console.log(res);
      return res?.data?.data || [];
    } catch (err) {
      throw err;
    }
  }

  // async options() {
  //   try {
  //     const list = await this.getAll();
  //     const optionList = list?.map((item) => ({
  //       value: item?.id,
  //       label: item?.name,
  //     }));

  //     return optionList;
  //   } catch (err) {
  //     console.log(err);
  //   }
  // }
  async options() {
    try {
      const list = await this.getAll();
      const optionList = list
        ?.filter((item) => item?.status === "active")
        .map((item) => ({
          value: item?.id,
          label: item?.name,
        }));

      return optionList;
    } catch (err) {
      console.log(err);
    }
  }

  //Item Stock filter
  async getByCategory(categoryId) {
    try {
      const url = `${this.baseURL}/api/v2/subcategories/${categoryId}`;
      const res = await this.axios.get(url);

      console.log("SubCategory Response:", res.data);

      return res.data || [];
    } catch (err) {
      console.error("SubCategory API Error:", err);
      throw err;
    }
  }

  //Item Stock filter
  async getBySubCategory(subCategoryId) {
    try {
      const url = `${this.baseURL}/api/v2/childcategories/${subCategoryId}`;
      const res = await this.axios.get(url);

      console.log("ChildCategory Response:", res.data);

      return res.data || [];
    } catch (err) {
      console.error("ChildCategory API Error:", err);
      throw err;
    }
  }

  //Item Stock filter
  async getByFChildCategory(childCategoryId) {
    try {
      const url = `${this.baseURL}/api/v2/products/by-child/${childCategoryId}`;
      const res = await this.axios.get(url);

      console.log("Product Response:", res.data);

      return res.data || [];
    } catch (err) {
      console.error("Product API Error:", err);
      throw err;
    }
  }
}

export default CategoryService;
