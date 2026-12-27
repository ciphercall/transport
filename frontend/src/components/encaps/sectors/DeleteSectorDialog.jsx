import { useState } from 'react';
import DeleteDialog from '@/components/ui/DeleteDialog';
import SectorService, { sectorCodeOf, sectorLabel } from '@/services/SectorService';
import { useTranslation } from 'react-i18next';

const DeleteSectorDialog = ({ name, code, id, onSuccess }) => {
  const { t } = useTranslation('translation', { keyPrefix: 'sectorPage' });
  const [open, setOpen] = useState(false);

  async function onConfirm() {
    try {
      const svc = new SectorService();
      const data = await svc.delete(id);

      await onSuccess();
    } catch (err) {
      console.log(err);
      throw err;
    }
  }

  // `Name (code)` when we know which sector is being deleted. `name` may
  // already arrive formatted; the bare code prop is used as a fallback.
  const target = sectorLabel(
    { name, sectorCode: sectorCodeOf({ sectorCode: code }) || sectorCodeOf(name) },
    '',
  );

  const message = target
    ? `${t('deleteConfirm')} — ${target}`
    : t('deleteConfirm');

  return (
    <DeleteDialog
      open={open}
      setOpen={setOpen}
      title={t('delete')}
      label={t('delete')}
      labelClass='btn-danger'
      onConfirm={onConfirm}
      message={message}
    ></DeleteDialog>
  );
};


export default DeleteSectorDialog;
