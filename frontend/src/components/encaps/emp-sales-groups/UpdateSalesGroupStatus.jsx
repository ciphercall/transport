import { useTranslation } from 'react-i18next';
import { useEffect, useState } from 'react';
import Select from '@/components/ui/Select';
// Alerts
import Alert from '../../ui/Alert';
import { toast } from 'react-toastify';
import StatusUpdateModal from '@/components/ui/StatusUpdateDialog';
import EmpSalesGroupService from '@/services/EmpSalesGroupService';

const UpdateSalesGroupStatus = ({ details, onSuccess, onOpen, label }) => {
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

      const svc = new EmpSalesGroupService();
      const data = await svc.updateStatus(details?.id, status);
      setOpen(false);

      const msg = t('empSalesGroupPage.statusUpdated');
      setSuccess(msg);
      await onSuccess();
      toast.success(msg);
    } catch (err) {
      setError(t('empSalesGroupPage.error'));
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
      open={open}
      setOpen={setOpen}
      status={label}
      onConfirm={onConfirm}
      loading={loading}
      title={t('empSalesGroupPage.statusTitle')}
      label={t(`empSalesGroupPage.${label?.toLowerCase()}`, { defaultValue: label })}
      tooltipText={t('empSalesGroupPage.changeStatus')}
    >
      <form className='text-base text-slate-600 dark:text-slate-300'>
        <Select
          label={t('empSalesGroupPage.status')}
          placeholder={t('empSalesGroupPage.select')}
          value={status}
          onChange={(e) => setStatus(e.target.value)}
          options={[
            { label: t('empSalesGroupPage.approved'), value: 'approved' },
            { label: t('empSalesGroupPage.declined'), value: 'declined' },
            { label: t('empSalesGroupPage.pending'), value: 'pending' },
          ]}
          className='my-4'
        />
      </form>
    </StatusUpdateModal>
  );
};

export default UpdateSalesGroupStatus;
