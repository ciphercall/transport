import { useTranslation } from 'react-i18next';
import { useState } from 'react';
import DeleteDialog from '../../ui/DeleteDialog';
import PermissionService from '@/services/PermissionService';

const DeletePermissionDialog = ({ name, id, onSuccess }) => {
  const { t } = useTranslation();
  const [open, setOpen] = useState(false);

  async function onConfirm() {
    try {
      const svc = new PermissionService();
      const data = await svc.delete(id);

      await onSuccess();
    } catch (err) {
      console.log(err);
      throw err;
    }
  }

  return (
    <DeleteDialog
      confirmText={t('permissionPage.yes')}
      cancelText={t('permissionPage.no')}
      tooltipText={t('permissionPage.delete')}
      successMessage={t('permissionPage.deleted')}
      errorMessage={t('permissionPage.error')}
      open={open}
      setOpen={setOpen}
      title={t('permissionPage.delete')}
      label={t('permissionPage.delete')}
      onConfirm={onConfirm}
      message={t('permissionPage.deleteMessage')}
    ></DeleteDialog>
  );
};

export default DeletePermissionDialog;
