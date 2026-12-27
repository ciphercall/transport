import { toast } from 'react-toastify';
import ServiceBase from './ServiceBase';
import { getErrorMessage } from "@/lib/errorEnvelope";

class PaymentPayableInfoService extends ServiceBase {
  async getAll(
    voucherNo = '',
    chartOfHeadId = '',
    paymentType = '',
    status = '',
    start = '',
    end = ''
  ) {
    try {
      const url = `${this.baseURL}/api/v2/pp-infos?voucherNo=${
        voucherNo || ''
      }&chartOfHeadId=${chartOfHeadId || ''}&paymentType=${
        paymentType || ''
      }&status=${status}&startDate=${start || ''}&endDate=${end || ''}`;
      const res = await this.axios.get(url);
      //console.log(res);
      return res?.data?.data || [];
    } catch (err) {
      throw err;
    }
  }

  async getOne(id) {
    try {
      const url = `${this.baseURL}/api/v2/pp-infos/${id}`;
      const res = await this.axios.get(url);
      return res?.data?.data;
    } catch (err) {
      throw err;
    }
  }

  async create(payload) {
    try {
      const url = `${this.baseURL}/api/v2/pp-infos`;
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
      const url = `${this.baseURL}/api/v2/pp-infos/${id}/update`;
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
      const url = `${this.baseURL}/api/v2/pp-infos/${id}`;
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

  //
  async autoGeneratePayVouNo() {
    try {
      const url = `${this.baseURL}/api/v2/auto-gen-pay-vou-no`;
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
      const url = `${this.baseURL}/api/v2/pp-infos/${id}/update-status`;
      console.log('Payload:', payload); // Debugging
      const res = await this.axios.post(url, payload);
      console.log('Response:', res.data); // Debugging
      return res?.data;
    } catch (err) {
      console.error('Error:', err.response?.data || err.message);
      throw err;
    }
  }
}

export default PaymentPayableInfoService;
