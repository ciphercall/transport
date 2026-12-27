import { useState } from 'react';
import DeleteDialog from '../../ui/DeleteDialog';
import ZoneService from '@/services/ZoneService';
import { useTranslation } from 'react-i18next';

const DeleteZoneDialog = ({ name, id, onSuccess }) => {
  const { t } = useTranslation('translation', { keyPrefix: 'zonePage' });
  const [open, setOpen] = useState(false);

  async function onConfirm() {
    try {
      const svc = new ZoneService();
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

export default DeleteZoneDialog;
