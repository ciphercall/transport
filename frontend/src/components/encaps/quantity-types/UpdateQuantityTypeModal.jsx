import { useEffect, useState } from 'react';
import UpdateModal from '../../ui/UpdateModal';
import Textinput from '../../ui/Textinput';
import QuantityTypeService from '@/services/QuantityTypeService';

import { toast } from 'react-toastify';
import Textarea from '@/components/ui/Textarea';
import { useTranslation } from 'react-i18next';

const UpdateQuantityTypeModal = ({ details, onSuccess, onOpen }) => {
  const { t } = useTranslation('translation', {
    keyPrefix: 'quantityTypePage',
  });
  const [open, setOpen] = useState(false);

  // Form state
  const [name, setName] = useState('');
  const [codeName, setCodeName] = useState('');
  const [note, setNote] = useState('');

  useEffect(() => {
    if (details) {
      setName(details.name || '');
      setCodeName(details.codeName || '');
      setNote(details.note || '');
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
      payload.append('_method', 'PATCH');
      payload.append('name', name);
      payload.append('codeName', codeName);
      payload.append('note', note);

      const svc = new QuantityTypeService();
      await svc.update(details?.id, payload);

      setOpen(false);
      const msg = t('updatedSuccess');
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
    <UpdateModal
      className='max-w-xl'
      open={open}
      setOpen={setOpen}
      onConfirm={onConfirm}
      loading={loading}
      title={t('updateQuantityType')}
      label={t('update')}
    >
      <form className='text-base text-slate-600 dark:text-slate-300'>
        <Textinput
          label={t('quantityName')}
          placeholder={t('enterQuantityName')}
          type='text'
          value={name}
          onChange={e => setName(e.target.value)}
          required
        />
        <Textinput
          label={t('codeName')}
          placeholder={t('enterCodeName')}
          type='text'
          value={codeName}
          onChange={e => setCodeName(e.target.value)}
        />
        <Textarea
          label={t('note')}
          placeholder={t('notePlaceholder')}
          type='text'
          value={note}
          onChange={e => setNote(e.target.value)}
        />
      </form>
    </UpdateModal>
  );
};

export default UpdateQuantityTypeModal;
