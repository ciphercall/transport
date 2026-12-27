import { useTranslation } from 'react-i18next';
import { useEffect, useState } from 'react';
import UpdateModal from '../../ui/UpdateModal';
import Textinput from '../../ui/Textinput';
import Fileinput from '../../ui/Fileinput';
import Select from '@/components/ui/Select';
// Alerts
import Alert from '../../ui/Alert';
import { toast } from 'react-toastify';
import Textarea from '@/components/ui/Textarea';

// Services
import PermissionService from '@/services/PermissionService';

const UpdatePermissionModal = ({ details, onSuccess, onOpen }) => {
  const { t } = useTranslation();
  const [open, setOpen] = useState(false);

  // Form state
  const [name, setName] = useState('');
  const [description, setDescription] = useState('');

  useEffect(() => {
    if (details) {
      setName(details?.name);
      setDescription(details?.description);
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

      const payload = new FormData();

      payload.append('name', name);
      payload.append('description', description);

      const svc = new PermissionService();
      const data = await svc.update(details?.id, payload);

      setOpen(false);
      const msg = t('permissionPage.updated');
      setSuccess(msg);
      await onSuccess();
      toast.success(msg);
    } catch (err) {
      setError(t('permissionPage.error'));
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
    <UpdateModal
      confirmText={t('permissionPage.update')}
      cancelText={t('permissionPage.cancel')}
      tooltipText={t('permissionPage.update')}
      open={open}
      setOpen={setOpen}
      onConfirm={onConfirm}
      loading={loading}
      title={t('permissionPage.updateTitle')}
      label={t('permissionPage.update')}
    >
      <form className='text-base text-slate-600 dark:text-slate-300'>
        <Textinput
          label={t('permissionPage.permissionName')}
          placeholder={t('permissionPage.permissionName')}
          type='text'
          value={name}
          onChange={e => setName(e.target.value)}
        />

        <Textarea
          label={t('permissionPage.description')}
          placeholder={t('permissionPage.description')}
          value={description}
          onChange={e => setDescription(e.target.value)}
        />
      </form>
    </UpdateModal>
  );
};

export default UpdatePermissionModal;
