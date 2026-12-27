import { useTranslation } from "react-i18next";
import { useEffect, useState } from 'react';
import Select from '@/components/ui/Select';
import EmployeeService from '@/services/EmployeeService';
// Alerts
import Alert from '../../ui/Alert';
import { toast } from 'react-toastify';
import StatusUpdateModal from '@/components/ui/StatusUpdateDialog';
import DesignationService from '@/services/DesignationService';

const UpdateDesignationStatus = ({ details, onSuccess, onOpen, label }) => {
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

      const svc = new DesignationService();
      const data = await svc.updateStatus(details?.id, status);
      setOpen(false);

      const msg = t("designationPage.statusUpdated");
      setSuccess(msg);
      await onSuccess();
      toast.success(msg);
    } catch (err) {
      setError(t("designationPage.error"));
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
      tooltipText={t("designationPage.changeStatus")}
      open={open}
      setOpen={setOpen}
      status={label}
      onConfirm={onConfirm}
      loading={loading}
      title={t("designationPage.statusTitle")}
      label={t(`designationPage.${label?.toLowerCase()}`, { defaultValue: label })}
    >
      <form className='text-base text-slate-600 dark:text-slate-300'>
        <Select
          placeholder={t("designationPage.select")}
          label={t("designationPage.status")}
          value={status}
          onChange={e => setStatus(e.target.value)}
          options={[
            { label: t("designationPage.approved"), value: 'approved' },
            { label: t("designationPage.declined"), value: 'declined' },
          ]}
          className='my-4'
        />
      </form>
    </StatusUpdateModal>
  );
};

export default UpdateDesignationStatus;
