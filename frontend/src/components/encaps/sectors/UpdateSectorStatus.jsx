import { useEffect, useState } from 'react';
import Select from '@/components/ui/Select';
import SectorService, { sectorLabel } from '@/services/SectorService';
// Alerts
import Alert from '../../ui/Alert';
import { toast } from 'react-toastify';
import StatusUpdateModal from '@/components/ui/StatusUpdateDialog';
import { useTranslation } from 'react-i18next';

const UpdateSectorStatus = ({ details, onSuccess, onOpen, label }) => {
  const { t } = useTranslation('translation', { keyPrefix: 'sectorPage' });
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

      const svc = new SectorService();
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
      status={label}
      onConfirm={onConfirm}
      loading={loading}
      title={t('statusUpdate')}
      label={t(label || 'pending')}
    >
      <form className='text-base text-slate-600 dark:text-slate-300'>
        {details ? (
          <p className='mb-2 text-sm font-semibold'>
            {sectorLabel(details, '')}
          </p>
        ) : null}
        <Select
          label={t('status')}
          value={status}
          onChange={(e) => setStatus(e.target.value)}
          options={[
            { label: t('approved'), value: 'approved' },
            { label: t('declined'), value: 'declined' },
            { label: t('pending'), value: 'pending' },
          ]}
          className='my-4'
        />
      </form>
    </StatusUpdateModal>
  );
};

export default UpdateSectorStatus;
