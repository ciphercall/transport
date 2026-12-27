import { useTranslation } from "react-i18next";
import { useEffect, useState } from 'react';
import Select from '@/components/ui/Select';
import EmployeeService from '@/services/EmployeeService';
// Alerts
import Alert from '../../ui/Alert';
import { toast } from 'react-toastify';
import StatusUpdateModal from '@/components/ui/StatusUpdateDialog';
import CompanyService from '@/services/CompanyService';

const UpdateCompanyStatus = ({ details, onSuccess, onOpen, label }) => {
  const { t } = useTranslation();
  const [open, setOpen] = useState(false);

  // Form state
  const [status, setStatus] = useState('');

  useEffect(() => {
    if (details) {
      setStatus(details.status || '');
    }
  }, [details]);

  // UX state
  const [success, setSuccess] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const [valMsgs, setValMsgs] = useState({});

  async function onConfirm() {
    setLoading(true);
    try {
      setSuccess('');
      setError('');

      const svc = new CompanyService();
      const data = await svc.updateStatus(details?.id, status);
      setOpen(false);

      const msg = t("companyPage.statusUpdated");
      setSuccess(msg);
      await onSuccess();
      toast.success(msg);
    } catch (err) {
      setError(t("companyPage.error"));
      console.log(err);
      setValMsgs(err?.response?.data?.errors);
    }
    setLoading(false);
  }

  useEffect(() => {
    if (open) {
      onOpen();
    }
  }, [open]);

  return (
    <StatusUpdateModal
      tooltipText={t("companyPage.changeStatus")}
      open={open}
      setOpen={setOpen}
      status={label} 
      onConfirm={onConfirm}
      loading={loading}
      title={t("companyPage.statusTitle")}
      label={t(`companyPage.${label?.toLowerCase()}`, { defaultValue: label })}
    >
      <form className='text-base text-slate-600 dark:text-slate-300'>
        <Select
          placeholder={t("companyPage.select")}
          label={t("companyPage.status")}
          value={status}
          onChange={e => setStatus(e.target.value)}
          options={[
            { label: t("companyPage.approved"), value: 'approved' },
            { label: t("companyPage.declined"), value: 'declined' }
          ]}
          className='my-4'
        />
      </form>
    </StatusUpdateModal>
  );
};

export default UpdateCompanyStatus;
