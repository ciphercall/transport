import { useState } from 'react';
import DeleteDialog from '../../ui/DeleteDialog';
import QuantityTypeService from '@/services/QuantityTypeService';
import { useTranslation } from 'react-i18next';

const DeleteQuantityTypeDialog = ({ name, id, onSuccess }) => {
  const { t } = useTranslation('translation', {
    keyPrefix: 'quantityTypePage',
  });
  const [open, setOpen] = useState(false);

  async function onConfirm() {
    try {
      const svc = new QuantityTypeService();
      await svc.delete(id);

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

export default DeleteQuantityTypeDialog;
