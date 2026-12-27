import Loading from '@/components/Loading';
import Card from '@/components/ui/Card';
import customStyles from '@/components/ui/data-table-component/CustomStyles';
import initTheme from '@/components/ui/data-table-component/CustomTheme';
import ExportCSV from '@/components/ui/data-table-component/ExportCSV';
import DashboardService from '@/services/DashboardService';
import { sectorLabel } from '@/services/SectorService';
import useSectorCodeMap from '@/hooks/useSectorCodeMap';
import React, { useState, useMemo, useCallback, useEffect } from 'react';
import DataTable from 'react-data-table-component';
import { useSelector } from 'react-redux';

const SectorAttandanceSummary = () => {
  const COLUMNS = [
    {
      name: 'Sector',
      selector: row => row?.sector
    },
    {
      name: 'Shift',
      selector: row => row?.shift
    },
    {
      name: 'Present',
      selector: row => row?.presentCount
    },
    {
      name: 'Absent',
      selector: row => row?.absentCount
    },
    {
      name: 'Leave',
      selector: row => row?.leaveCount
    },
    {
      name: 'Holiday',
      selector: row => row?.holidayCount
    }
  ];

  const [list, setList] = useState([]);
  const columns = useMemo(() => COLUMNS, []);

  const [getLoading, setGetLoading] = useState(false);

  const { darkMode } = useSelector(state => state.layout);

  // Attendance rows only carry `sectorId` / `sectorName`; the read-only
  // `sectorCode` (HRM sync) is resolved from the sector master.
  const { labelFor } = useSectorCodeMap();

  const sectorText = useCallback(
    (row) => {
      const id = row?.sectorId ?? row?.sector_id ?? row?.sector?.id;
      const name =
        row?.sectorName ??
        row?.sector_name ??
        (typeof row?.sector === 'object' ? row?.sector?.name : row?.sector) ??
        '';
      const rowCode =
        row?.sectorCode ?? row?.sector_code ?? row?.sector?.sectorCode;

      // Rows that already carry the read-only code need no master lookup.
      if (rowCode !== null && rowCode !== undefined && rowCode !== '') {
        // `Name (code)` — sectorCode is read-only (HRM sync).
        return sectorLabel({ name, sectorCode: rowCode }, String(name || '—'));
      }

      return labelFor(id, String(name || ''));
    },
    [labelFor],
  );

  async function getter() {
    setGetLoading(true);
    try {
      const data = await new DashboardService().getAttendanceSummary();
      setList(data);
    } catch (err) {
      console.log(err);
    }
    setGetLoading(false);
  }

  //  Call init theme like this
  initTheme();

  const data = useMemo(
    () =>
      list?.map(item => ({
        ...item,
        sector: sectorText(item),
        shift: item?.shiftName || item?.shiftId
      })),
    [list, sectorText]
  );

  useEffect(() => {
    getter();
  }, []);

  if (getLoading) return <Loading />;

  return (
    <div>
      <DataTable
        theme={darkMode ? 'solarized' : 'default'}
        title='Attendance Summary by sector'
        columns={columns}
        fixedHeader
        fixedHeaderScrollHeight='800px'
        data={data}
        customStyles={customStyles}
        pagination
      />
    </div>
  );
};

export default SectorAttandanceSummary;
