import React from 'react';
import dayjs from 'dayjs';
import { useTranslation } from 'react-i18next';

// KeyValuePair component for individual fields with colored labels and values
const KeyValuePair = ({ name, value }) => {
  return (
    <div className='flex justify-between py-2'>
      <div className='font-semibold text-gray-600 dark:text-gray-300'>
        {name}
      </div>
      <div className='text-gray-900 dark:text-gray-100'>{value}</div>
    </div>
  );
};

// StatusBadge component to handle the color of status based on its value
const StatusBadge = ({ status }) => {
  const { t } = useTranslation('translation', { keyPrefix: 'bankTransferPage' });
  const statusColors = {
    approved: 'bg-green-500 text-white',
    pending: 'bg-orange-500 text-white',
    declined: 'bg-red-500 text-white',
  };

  return (
    <span
      className={`px-3 py-1 rounded-full text-sm font-semibold ${statusColors[status]}`}
    >
      {t(`statuses.${status}`, { defaultValue: status })}
    </span>
  );
};

// Main FarmEggProductionDetails component
const BankTransferDetails = ({ details }) => {
  const { t } = useTranslation('translation', { keyPrefix: 'bankTransferPage' });
  if (!details) {
    return <div>{t('loading')}</div>;
  }

  return (
    <div className='bg-white dark:bg-gray-800 rounded-lg shadow-lg p-6 max-w-3xl mx-auto'>
      <h2 className='text-2xl font-bold text-gray-800 dark:text-white mb-4 text-center'>
        {t('details.title')}
      </h2>

      {/* Flexbox layout for two columns */}
      <div className='flex gap-6'>
        {/* Left Column */}
        <div className='w-1/2'>
          <KeyValuePair value={details?.btrId} name={t('details.btrId')} />
          {/* <KeyValuePair value={details?.company?.nameEn} name={'Company:'} /> */}
          <KeyValuePair value={details?.bankFrom?.bankName} name={t('details.bankFrom')} />
          {/* <KeyValuePair value={details?.accountLedgerName?.name} name='Head:' /> */}
          <KeyValuePair value={details?.trPurpose} name={t('details.transferPurpose')} />
          <KeyValuePair value={details?.chequeNo || t('notAvailable')} name={t('details.chequeNo')} />
          <KeyValuePair
            value={details?.transactionId || t('notAvailable')}
            name={t('details.transactionId')}
          />
          <KeyValuePair value={details?.note} name={t('details.note')} />
          <KeyValuePair value={details?.entryBy} name={t('details.entryBy')} />
        </div>

        {/* Middle Divider with blue border */}
        <div className='border-l-2 border-blue-500'></div>

        {/* Right Column */}
        <div className='w-1/2'>
          <KeyValuePair
            value={dayjs(details?.transactionDate).format('MMMM D, YYYY')}
            name={t('details.transferDate')}
          />
          {/* <KeyValuePair value={details?.sector?.name} name={'Sector:'} /> */}
          <KeyValuePair value={details?.bankTo?.bankName} name={t('details.bankTo')} />
          <KeyValuePair value={details?.modeOfTransfer} name={t('details.transferMode')} />
          <KeyValuePair
            value={details?.chequeDate || t('notAvailable')}
            name={t('details.chequeDate')}
          />
          <KeyValuePair value={details?.transferType} name={t('details.transferType')} />
          <KeyValuePair value={details?.amount} name={t('details.amount')} />
          <KeyValuePair value={details?.appBy} name={t('details.approvedBy')} />
        </div>
      </div>

      {/* Status at the bottom */}
      <div className='text-center mt-4'>
        <span>{t('fields.status')} :</span> <StatusBadge status={details?.status} />
      </div>
    </div>
  );
};

export default BankTransferDetails;
