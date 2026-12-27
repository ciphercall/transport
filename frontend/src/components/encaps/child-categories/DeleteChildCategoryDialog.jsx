import { useState } from 'react';
import DeleteDialog from '@/components/ui/DeleteDialog';
import ChildCategoryService from '@/services/ChildCategoryService';
import { useTranslation } from 'react-i18next';

const DeleteChildCategoryDialog = ({ name, id, onSuccess }) => {
  const { t } = useTranslation('translation', {
    keyPrefix: 'childCategoryPage',
  });
  const [open, setOpen] = useState(false);

  async function onConfirm() {
    try {
      const svc = new ChildCategoryService();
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
      labelClass='btn-danger'
      onConfirm={onConfirm}
      message={t('deleteConfirm')}
    ></DeleteDialog>
  );
};

export default DeleteChildCategoryDialog;
