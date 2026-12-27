import { useState } from 'react';
import DeleteDialog from '../../ui/DeleteDialog';
import PaymentReceiveInfoService from '@/services/PaymentReceiveInfoService';
import { useTranslation } from 'react-i18next';

const DeletePaymentReceiveDialog = ({ name, id, onSuccess }) => {
  const { t } = useTranslation('translation', { keyPrefix: 'paymentReceivePage' });
  const [open, setOpen] = useState(false);

  async function onConfirm() {
    try {
      const svc = new PaymentReceiveInfoService();
      const data = await svc.delete(id);

      await onSuccess();
    } catch (err) {
      console.log(err);
      throw err;
    }
  }

  return (
    <DeleteDialog
      open={open}
      setOpen={setOpen}
      title={t('actions.delete')}
      label={t('actions.delete')}
      onConfirm={onConfirm}
      message={t('messages.deleteConfirm')}
    ></DeleteDialog>
  );
};

export default DeletePaymentReceiveDialog;
