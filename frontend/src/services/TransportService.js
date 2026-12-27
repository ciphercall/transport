import ServiceBase from "./ServiceBase";

class TransportService extends ServiceBase {
  async getSectorStock(sectorName) {
    try {
      const url = `${this.baseURL}/api/v2/integration/transport/sector-stock`;

      console.log("BASE URL:", this.baseURL);
      console.log("FINAL URL:", url);
      console.log("SECTOR:", sectorName);

      const response = await this.axios.get(url, {
        params: {
          sector: sectorName,
        },
      });

      return response?.data;
    } catch (error) {
      console.error("Sector Stock API Error:", error);
      throw error;
    }
  }
}

export default new TransportService();
