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
  const { t } = useTranslation('translation', { keyPrefix: 'bankListPage' });
  const statusColors = {
    active: 'bg-green-500 text-white',
    inactive: 'bg-red-500 text-white',
  };

  return (
    <span
      className={`px-3 py-1 rounded-full text-sm font-semibold ${statusColors[status]}`}
    >
      {t(`statuses.${status}`, { defaultValue: status })}
    </span>
  );
};

const BankListDetails = ({ details }) => {
  const { t, i18n } = useTranslation('translation', { keyPrefix: 'bankListPage' });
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
          <KeyValuePair value={(i18n.resolvedLanguage === 'bn' ? details?.company?.nameBn : details?.company?.nameEn) || details?.company?.nameEn} name={t('fields.company')} />
          <KeyValuePair
            value={details?.shortName || 'N/A'}
            name={t('fields.shortName')}
          />
          <KeyValuePair
            value={details?.openingBalance}
            name={t('fields.openingBalance')}
          />
          <KeyValuePair
            value={details?.bankBranch || 'Null'}
            name={t('fields.bankBranch')}
          />

          <KeyValuePair
            value={details?.routingNo || 'Null'}
            name={t('fields.routingNo')}
          />
          <KeyValuePair
            value={details?.isCash ? t('cash') : t('notCash')}
            name={t('fields.isCash')}
          />
          <KeyValuePair
            value={details?.bankAddress || 'Null'}
            name={t('fields.bankAddress')}
          />
        </div>

        {/* Middle Divider with blue border */}
        <div className='border-l-2 border-blue-500'></div>

        {/* Right Column */}
        <div className='w-1/2'>
          <KeyValuePair value={details?.bankName} name={t('fields.bankName')} />
          <KeyValuePair value={details?.accountNo} name={t('fields.accountNumber')} />
          <KeyValuePair value={details?.bankaAccountType} name={t('fields.accountType')} />
          <KeyValuePair value={details?.accountHolder} name={t('fields.accountHolder')} />
          <KeyValuePair
            value={
              details?.isMobileBanking ? t('mobileBanking') : t('notMobileBanking')
            }
            name={t('fields.isMobileBanking')}
          />

          <KeyValuePair value={details?.contactNo} name={t('fields.contactNo')} />
          <KeyValuePair value={details?.note} name={t('fields.note')} />

          {/* <KeyValuePair value={details?.crBy} name='Created By' /> */}
        </div>
      </div>

      {/* Status at the bottom */}
      <div className='text-center mt-4'>
        <span>{t('fields.status')} :</span> <StatusBadge status={details?.status} />
      </div>
    </div>
  );
};

export default BankListDetails;
