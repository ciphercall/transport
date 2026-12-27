import { useState } from 'react';
import DeleteDialog from '../../ui/DeleteDialog';
import DealerService from '@/services/DealerService';
import { useTranslation } from 'react-i18next';

const DeleteDealerDialog = ({ name, id, onSuccess }) => {
  const { t } = useTranslation('translation', { keyPrefix: 'dealerPage' });
  const [open, setOpen] = useState(false);

  async function onConfirm() {
    try {
      const svc = new DealerService();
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
      title={t('delete')}
      label={t('delete')}
      onConfirm={onConfirm}
      message={t('deleteConfirm')}
    ></DeleteDialog>
  );
};

export default DeleteDealerDialog;
