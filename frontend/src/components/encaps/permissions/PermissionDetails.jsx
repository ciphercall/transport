import { useTranslation } from 'react-i18next';
import React from 'react';
import KeyValuePair from '@/components/ui/KeyValuePair';
import Loading from '@/components/Loading';

const PermissionDetails = ({ details }) => {
  const { t } = useTranslation();
  if (!details) {
    return <Loading />;
  }
  return (
    <div className='text-left'>
      <KeyValuePair name={t('permissionPage.name')} value={details?.name} />
      <KeyValuePair name={t('permissionPage.description')} value={details?.description} />
    </div>
  );
};

export default PermissionDetails;
