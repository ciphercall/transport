import React, { useEffect, useState } from 'react';
import FeedReportService from '@/services/FeedReportService';
import dayjs from 'dayjs';

const ReturnSaleSummary = () => {
  const [returnData, setReturnData] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchReturnSummary = async () => {
      try {
        const data = await FeedReportService.getFeedReturnSum();
        setReturnData(data);
      } catch (error) {
        console.error('Failed to load return sale summary:', error);
      } finally {
        setLoading(false);
      }
    };

    fetchReturnSummary();
  }, []);

  return (
    <div className='p-4'>
      <h2 className='text-xl font-semibold mb-4'>Feed Return Summary</h2>
      <div className='overflow-y-auto max-h-[400px] border rounded'>
        {loading ? (
          <p>Loading...</p>
        ) : returnData.length === 0 ? (
          <p>No return data found for this month.</p>
        ) : (
          <table className='w-full border-collapse border text-sm'>
            <thead className='sticky top-0 bg-blue-500 z-10'>
              <tr>
                <th className='p-2 border'>ID</th>
                <th className='p-2 border'>Date</th>
                <th className='p-2 border'>Dealer</th>
                <th className='p-2 border'>Product</th>
                <th className='p-2 border'>Qty</th>
                <th className='p-2 border'>Amount</th>
              </tr>
            </thead>

            <tbody>
              {Object.entries(returnData).map(([returnId, items]) => {
                return (
                  <React.Fragment key={returnId}>
                    {/* First row: shows shared info + first product */}
                    <tr>
                      <td className='p-2 border' rowSpan={items.length}>
                        <strong>S:</strong> {items[0].feed_order_code || 'N/A'}
                        <br />
                        <strong>R:</strong> {items[0].saleReturnId || 'N/A'}
                      </td>
                      <td className='p-2 border' rowSpan={items.length}>
                        <strong>In:</strong>{' '}
                        {dayjs(items[0].invoiceDate).format('DD-MM-YYYY')}
                        <br />
                        <strong>Re:</strong>{' '}
                        {dayjs(items[0].returnDate).format('DD-MM-YYYY')}
                      </td>
                      <td className='p-2 border' rowSpan={items.length}>
                        {items[0].dealername}
                      </td>
                      {/* First product row */}
                      <td className='p-2 border'>{items[0].productname}</td>
                      <td className='p-2 border'>
                        <strong>S:</strong> {items[0].bagQty} Bag (
                        {items[0].qty} Kg)
                        <br />
                        <strong>R:</strong> {items[0].rBagQty} Bag (
                        {items[0].rQty} Kg)
                      </td>
                      <td className='p-2 border'>
                        <div>
                          <strong>Sale Price:</strong> {items[0].salePrice}
                        </div>
                        <div>
                          <strong>Statement:</strong>
                          <br />
                          {parseFloat(items[0].totalAmount).toFixed(2)} (Total)
                          -{parseFloat(items[0].totalReturnAmount).toFixed(2)}{' '}
                          (Return) =
                          <strong>
                            {(
                              parseFloat(items[0].totalAmount) -
                              parseFloat(items[0].totalReturnAmount)
                            ).toFixed(2)}
                          </strong>
                        </div>
                      </td>
                    </tr>

                    {/* Remaining product rows (if any) */}
                    {items.slice(1).map((item, i) => (
                      <tr key={`${returnId}-p-${i}`}>
                        <td className='p-2 border'>{item.productname}</td>
                        <td className='p-2 border'>
                          <strong>S:</strong> {item.bagQty} Bag ({item.qty} Kg)
                          <br />
                          <strong>R:</strong> {item.rBagQty} Bag ({item.rQty}{' '}
                          Kg)
                        </td>
                        <td className='p-2 border'>
                          <div>
                            <strong>Sale Price:</strong> {item.salePrice}
                          </div>
                          <div>
                            <strong>Statement:</strong>
                            <br />
                            {parseFloat(item.totalAmount).toFixed(2)} (Total) -
                            {parseFloat(item.totalReturnAmount).toFixed(2)}{' '}
                            (Return) =
                            <strong>
                              {(
                                parseFloat(item.totalAmount) -
                                parseFloat(item.totalReturnAmount)
                              ).toFixed(2)}
                            </strong>
                          </div>
                        </td>
                      </tr>
                    ))}
                  </React.Fragment>
                );
              })}
            </tbody>
          </table>
        )}
      </div>
    </div>
  );
};

export default ReturnSaleSummary;
