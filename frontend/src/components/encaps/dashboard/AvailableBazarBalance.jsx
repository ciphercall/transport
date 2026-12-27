import React, { useState, useEffect } from 'react';
import DeshboardService from '@/services/DashboardService';
import { sectorLabel } from '@/services/SectorService';
import useSectorCodeMap from '@/hooks/useSectorCodeMap';
import Loading from '@/components/Loading';

const AvailableBazarBalance = ({}) => {
  const [list, setList] = useState([]);
  const [loading, setLoading] = useState(false);

  // Balance rows only carry `sectorName` / `sectorId`; resolve the read-only
  // `sectorCode` (HRM sync) from the sector master.
  const { labelFor } = useSectorCodeMap();

  const sectorText = (item) => {
    const id = item?.sectorId ?? item?.sector_id ?? item?.sector?.id;
    const name =
      item?.sectorName ??
      item?.sector_name ??
      (typeof item?.sector === 'object' ? item?.sector?.name : item?.sector) ??
      '';
    const rowCode =
      item?.sectorCode ?? item?.sector_code ?? item?.sector?.sectorCode;

    // Rows that already carry the read-only code need no master lookup.
    if (rowCode !== null && rowCode !== undefined && rowCode !== '') {
      // `Name (code)` — sectorCode is read-only (HRM sync).
      return sectorLabel({ name, sectorCode: rowCode }, String(name || '—'));
    }

    return labelFor(id, String(name || ''));
  };

  useEffect(() => {
    getter();
  }, []);

  async function getter() {
    setLoading(true);
    try {
      const data = await new DeshboardService().getBazarDepositBalance();
      setList(data);
    } catch (err) {
      console.log(err);
    }
    setLoading(false);
  }

  if (loading) return <>Loading...</>;

  return (
    <div>
      {list?.map((item, index) => (
        <div className='text-sm' key={item?.sectorId ?? item?.id ?? index}>
          {sectorText(item)}: {item?.balance} Tk
        </div>
      ))}
    </div>
  );
};

export default AvailableBazarBalance;
