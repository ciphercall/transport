import { useEffect, useState } from 'react';
import UpdateModal from '../../ui/UpdateModal';
import Textinput from '../../ui/Textinput';
import PaymentTypeService from '@/services/PaymentTypeService';

import { toast } from 'react-toastify';
import Textarea from '@/components/ui/Textarea';
import { useTranslation } from 'react-i18next';

const UpdatePaymentTypeModal = ({ details, onSuccess, onOpen }) => {
  const { t } = useTranslation('translation', {
    keyPrefix: 'paymentTypePage',
  });
  const [open, setOpen] = useState(false);

  // Form state
  const [name, setName] = useState('');
  const [note, setNote] = useState('');

  useEffect(() => {
    if (details) {
      setName(details.name || '');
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
      payload.append('note', note);

      const svc = new PaymentTypeService();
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
      title={t('updatePaymentType')}
      label={t('update')}
    >
      <form className='text-base text-slate-600 dark:text-slate-300'>
        <Textinput
          label={t('paymentName')}
          placeholder={t('enterPaymentName')}
          type='text'
          value={name}
          onChange={e => setName(e.target.value)}
          required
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

export default UpdatePaymentTypeModal;
