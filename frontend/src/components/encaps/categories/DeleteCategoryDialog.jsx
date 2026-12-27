import { useState } from 'react';
import DeleteDialog from '../../ui/DeleteDialog';
import CategoryService from '@/services/CategoryService';
import { useTranslation } from 'react-i18next';

const DeleteCategoryDialog = ({ name, id, onSuccess }) => {
  const { t } = useTranslation('translation', { keyPrefix: 'categoryPage' });
  const [open, setOpen] = useState(false);

  async function onConfirm() {
    try {
      const svc = new CategoryService();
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

export default DeleteCategoryDialog;
