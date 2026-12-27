import { useEffect, useState } from 'react';
import Select from '@/components/ui/Select';
// Alerts
import Alert from '../../ui/Alert';
import { toast } from 'react-toastify';
import StatusUpdateModal from '@/components/ui/StatusUpdateDialog';
import ChildCategoryService from '@/services/ChildCategoryService';
import { useTranslation } from 'react-i18next';

const UpdateChildCategoryStatus = ({ details, onSuccess, onOpen, label }) => {
  const { t } = useTranslation('translation', {
    keyPrefix: 'childCategoryPage',
  });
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

      const svc = new ChildCategoryService();
      const data = await svc.updateStatus(details?.id, status);
      setOpen(false);

      const msg = t('statusUpdatedSuccess');
      setSuccess(msg);
      await onSuccess();
      toast.success(msg);
    } catch (err) {
      setError(t('somethingWentWrong'));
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
      status={label} // Pass in the label here to get color based on status
      onConfirm={onConfirm}
      loading={loading}
      title={t('childCategoryStatusUpdate')}
      label={label}
    >
      <form className='text-base text-slate-600 dark:text-slate-300'>
        <Select
          label={t('status')}
          value={status}
          onChange={e => setStatus(e.target.value)}
          options={[
            { label: t('active'), value: 'active' },
            { label: t('inactive'), value: 'inactive'},
            // { label: 'Pending', value: 'pending' }
          ]}
          className='my-4'
        />
      </form>
    </StatusUpdateModal>
  );
};

export default UpdateChildCategoryStatus;
