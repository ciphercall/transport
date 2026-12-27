import React, { useEffect, useState } from 'react';
import AccountDashboardService from '@/services/AccountDashboardService';

const TotalCollectionWeekly = ({ title }) => {
  const [mode, setMode] = useState('daily');
  const [category, setCategory] = useState('');
  const [date, setDate] = useState(new Date());
  const [totalAmount, setTotalAmount] = useState(null);
  const [startDate, setStartDate] = useState(null);
  const [endDate, setEndDate] = useState(null);

  useEffect(() => {
    const fetchTotal = async () => {
      if (!category) return;

      try {
        const service = new AccountDashboardService();
        const fetchFn =
          category === 'Egg'
            ? service.getEggBankTotal
            : service.getFeedBankTotal;

        const data = await fetchFn.call(service, mode, date);

        setTotalAmount(category === 'Egg' ? data?.totalEgg : data?.totalFeed);
        setStartDate(data?.startDate);
        setEndDate(data?.endDate);
      } catch (err) {
        console.error('Failed to fetch total amount:', err);
        setTotalAmount(0);
      }
    };

    fetchTotal();
  }, [mode, category, date]);

  return (
    <div className='p-6'>
      {/* <h6 className='text-xl font-semibold text-gray-800 dark:text-white mb-6'>
        Total Collection ({mode === 'daily' ? 'Daily' : 'Weekly'})
      </h6> */}
      <h4 className='font-medium lg:text-2xl text-xl capitalize text-slate-900 inline-block ltr:pr-4 rtl:pl-4'>
        {title}
      </h4>
      {/* ── Row 1: Weekly range centered ── */}
      {mode === 'weekly' && startDate && endDate && (
        <div className='w-full mb-4'>
          <div className='text-center text-sm text-gray-600 dark:text-gray-300 whitespace-nowrap'>
            From <b className='mx-1'>{startDate}</b> to{' '}
            <b className='mx-1'>{endDate}</b>
          </div>
        </div>
      )}

      {/* ── Row 2: Inputs + Total card, always right-aligned ── */}
      <div className='flex w-full items-end justify-end gap-4'>
        {/* Mode Select */}
        <div className='flex flex-col'>
          <label className='text-sm font-bold text-gray-600 dark:text-gray-300 mb-1'>
            Mode
          </label>
          <select
            value={mode}
            onChange={(e) => setMode(e.target.value)}
            className='w-40 text-sm border border-gray-300 dark:border-gray-600 bg-white dark:bg-slate-800 text-gray-700 dark:text-white rounded-md px-4 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500'
          >
            <option value='daily'>Daily</option>
            <option value='weekly'>Weekly</option>
          </select>
        </div>

        {/* Category Select */}
        <div className='flex flex-col'>
          <label className='text-sm font-bold text-gray-600 dark:text-gray-300 mb-1'>
            Category
          </label>
          <select
            value={category}
            onChange={(e) => setCategory(e.target.value)}
            className='w-44 text-sm border border-gray-300 dark:border-gray-600 bg-white dark:bg-slate-800 text-gray-700 dark:text-white rounded-md px-4 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500'
          >
            <option value=''>-- Category --</option>
            <option value='Egg'>Egg</option>
            <option value='Feed'>Feed</option>
          </select>
        </div>

        {/* Date Input */}
        <div className='flex flex-col'>
          <label className='text-sm font-bold text-gray-600 dark:text-gray-300 mb-1'>
            Date
          </label>
          <input
            type='date'
            value={date.toISOString().split('T')[0]}
            onChange={(e) => setDate(new Date(e.target.value))}
            className='w-44 text-sm border border-gray-300 dark:border-gray-600 bg-white dark:bg-slate-800 text-gray-700 dark:text-white rounded-md px-4 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500'
          />
        </div>

        {/* Total Amount Inline Card */}
        {category && (
          <div className='bg-white dark:bg-slate-900 border border-gray-200 dark:border-slate-700 rounded-xl shadow-lg px-3 py-2 w-[160px]'>
            <div className='text-gray-600 dark:text-slate-400 text-xs font-medium mb-0.5'>
              Total {category} Collection
            </div>
            <div className='text-gray-900 dark:text-white text-sm text-center font-semibold tracking-wide'>
              {totalAmount !== null ? totalAmount.toLocaleString() : '...'}
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default TotalCollectionWeekly;
