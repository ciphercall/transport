import { useTranslation } from 'react-i18next';
import { useState } from 'react';
import DeleteDialog from '../../ui/DeleteDialog';
import EmpSalesGroupService from '@/services/EmpSalesGroupService';

const DeleteSalesGroupDialog = ({ name, id, onSuccess }) => {
  const { t } = useTranslation();
  const [open, setOpen] = useState(false);

  async function onConfirm() {
    try {
      const svc = new EmpSalesGroupService();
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
      title={t('empSalesGroupPage.delete')}
      label={t('empSalesGroupPage.delete')}
      onConfirm={onConfirm}
      message={t('empSalesGroupPage.deleteMessage')}
      confirmText={t('empSalesGroupPage.yes')}
      cancelText={t('empSalesGroupPage.no')}
      tooltipText={t('empSalesGroupPage.delete')}
      successMessage={t('empSalesGroupPage.deleted')}
      errorMessage={t('empSalesGroupPage.error')}
    ></DeleteDialog>
  );
};

export default DeleteSalesGroupDialog;
