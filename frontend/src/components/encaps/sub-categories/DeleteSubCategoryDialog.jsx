import { useState } from 'react';
import DeleteDialog from '@/components/ui/DeleteDialog';
import SubCategoryService from '@/services/SubCategoryService';
import { useTranslation } from 'react-i18next';

const DeleteSubCategoryDialog = ({ name, id, onSuccess }) => {
  const { t } = useTranslation('translation', {
    keyPrefix: 'subCategoryPage',
  });
  const [open, setOpen] = useState(false);

  async function onConfirm() {
    try {
      const svc = new SubCategoryService();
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

export default DeleteSubCategoryDialog;
