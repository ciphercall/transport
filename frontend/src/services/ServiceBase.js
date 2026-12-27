import httpClient, { API_BASE_URL } from "./httpClient";

class ServiceBase {
  constructor() {
    this.axios = httpClient;
    this.baseURL = API_BASE_URL;
  }

  multipartConfig = {
    headers: {
      "Content-Type": "multipart/form-data",
    },
  };
}

export default ServiceBase;
