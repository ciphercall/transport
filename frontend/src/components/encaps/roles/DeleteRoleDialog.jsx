import { useTranslation } from 'react-i18next';
import { useState } from 'react';
import DeleteDialog from '../../ui/DeleteDialog';

import RoleService from '@/services/RoleService';

const DeleteRoleDialog = ({ name, id, onSuccess }) => {
  const { t } = useTranslation();
  const [open, setOpen] = useState(false);

  async function onConfirm() {
    try {
      const svc = new RoleService();
      const data = await svc.delete(id);

      await onSuccess();
    } catch (err) {
      console.log(err);
      throw err;
    }
  }

  return (
    <DeleteDialog
      confirmText={t('rolePage.yes')}
      cancelText={t('rolePage.no')}
      tooltipText={t('rolePage.delete')}
      successMessage={t('rolePage.deleted')}
      errorMessage={t('rolePage.error')}
      open={open}
      setOpen={setOpen}
      title={t('rolePage.delete')}
      label={t('rolePage.delete')}
      onConfirm={onConfirm}
      message={t('rolePage.deleteMessage')}
    ></DeleteDialog>
  );
};

export default DeleteRoleDialog;
