import React, { useState, useEffect, useMemo } from 'react';
import DeshboardService from '@/services/DashboardService';
import { sectorCodeOf } from '@/services/SectorService';
import useSectorCodeMap from '@/hooks/useSectorCodeMap';

const DonutChart = ({}) => {
  const [empcount, setEmpcount] = useState({});

  // The endpoint keys this chart by sector *name* only, so the read-only
  // `sectorCode` (HRM sync) is matched from the sector master by name.
  const { sectors } = useSectorCodeMap();

  const codeByName = useMemo(() => {
    const map = new Map();
    (sectors || []).forEach((sector) => {
      const key = String(
        sector?.name ?? sector?.sectorName ?? sector?.salesPointName ?? '',
      )
        .trim()
        .toLowerCase();
      const code = sectorCodeOf(sector);
      if (key && code !== '' && !map.has(key)) {
        map.set(key, code);
      }
    });
    return map;
  }, [sectors]);

  useEffect(() => {
    getSectorEmpcount();
  }, []);

  async function getSectorEmpcount() {
    try {
      const data = await new DeshboardService().getSectorEmpcount();
      if (data && data['Sector-wise Employee Count']) {
        setEmpcount(data['Sector-wise Employee Count']);
      }
    } catch (err) {
      console.log(err);
    }
  }

  const sectorText = (sector) => {
    const name = String(sector ?? '').trim();
    const code = codeByName.get(name.toLowerCase()) ?? '';

    // `Name (code)` — sectorCode is read-only (HRM sync).
    if (code === '' || name.includes(`(${code})`)) {
      return name;
    }

    return `${name} (${code})`;
  };

  return (
    <div>
      {Object.entries(empcount).map(([sector, count], i) => (
        <div key={i}>
          <span>
            {sectorText(sector)}: {count}
          </span>
        </div>
      ))}
    </div>
  );
};

export default DonutChart;
