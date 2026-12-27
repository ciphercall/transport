import { toast } from 'react-toastify';
import ServiceBase from './ServiceBase';
import { getErrorMessage } from "@/lib/errorEnvelope";

class PaymentReceiveInfoService extends ServiceBase {
  async getAll(
    voucherNo = '',
    chartOfHeadId = '',
    companyId = '',
    paymentFor = '',
    paymentType = '',
    status = '',
    start = '',
    end = '',
    page = 1,
    limit = 10
  ) {
    try {
      const url = `${this.baseURL}/api/v2/pr-infos?voucherNo=${
        voucherNo || ''
      }&chartOfHeadId=${chartOfHeadId || ''}&companyId=${
        companyId || ''
      }&paymentFor=${paymentFor || ''}&paymentType=${
        paymentType || ''
      }&status=${status}&startDate=${start || ''}&endDate=${
        end || ''
      }&page=${page}&limit=${limit}`;
      const res = await this.axios.get(url);
      //console.log(res);
      // return res?.data?.data || [];
      return { mergedData: res?.data?.data, total: res?.data?.meta?.total };
    } catch (err) {
      throw err;
    }
  }
  async getOne(id) {
    try {
      const url = `${this.baseURL}/api/v2/pr-infos/${id}`;
      const res = await this.axios.get(url);
      return res?.data?.data;
    } catch (err) {
      throw err;
    }
  }

  async create(payload) {
    try {
      const url = `${this.baseURL}/api/v2/pr-infos`;
      const res = await this.axios.post(url, payload, this.multipartConfig);
      // console.log("res from create", res);
      toast.success(res?.data?.message);
      return res?.data?.data;
    } catch (err) {
      throw err;
    }
  }

  async update(id, payload) {
    try {
      const url = `${this.baseURL}/api/v2/payment-receive-info-update/${id}`;
      const res = await this.axios.post(url, payload, this.multipartConfig);
      if (res?.data?.message) {
        toast.success(res?.data?.message);
      } else if (res?.message) {
        toast.success(res?.message);
      }
      return res?.data;
    } catch (err) {
      throw err;
    }
  }

  async delete(id) {
    try {
      const url = `${this.baseURL}/api/v2/pr-infos/${id}`;
      const res = await this.axios.delete(url);
      if (res?.data?.message) {
        toast.success(res?.data?.message);
      } else if (res?.message) {
        toast.success(res?.message);
      }
      return res?.data;
    } catch (err) {
      throw err;
    }
  }

  async autoGenerateNextVouNo() {
    try {
      const url = `${this.baseURL}/api/v2/auto-gen-next-vou-no`;
      const res = await this.axios.get(url);
      //console.log(res);
      return res?.data?.voucherNo || null;
    } catch (err) {
      throw err;
    }
  }

  async updateStatus(id, status) {
    try {
      const payload = { status };
      const url = `${this.baseURL}/api/v2/update-payment-receive-status/${id}`;
      console.log('Payload:', payload); // Debugging
      const res = await this.axios.post(url, payload);
      console.log('Response:', res.data); // Debugging
      return res?.data;
    } catch (err) {
      console.error('Error:', err.response?.data || err.message);
      throw err;
    }
  }

  async updateMultiStatus(payload) {
    try {
      const url = `${this.baseURL}/api/v2/multiStatus`;
      const res = await this.axios.post(url, payload);
      return res?.data;
    } catch (err) {
      throw err;
    }
  }
}

export default PaymentReceiveInfoService;
