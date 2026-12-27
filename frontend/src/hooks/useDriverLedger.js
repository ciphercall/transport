import { useEffect, useState } from "react";
import TripSuspenseIssueService from "@/services/TripSuspenseIssueService.js";

export default function useDriverLedger(driver_id) {
  const [driverLedger, setDriverLedger] = useState({
    amount: 0,
    has_ledger: true,
    loading: false,
    employeeId: "",
  });

  const fetchData = async (id = driver_id) => {
    if (!id) return;

    setDriverLedger((prev) => ({ ...prev, loading: true }));

    try {
      const response = await new TripSuspenseIssueService().salesEmployeesFlat({
        employeeId: Number(id),
      });

      const data = response?.data?.[0];

      setDriverLedger({
        amount: Number(data?.current_balance) || 0,
        has_ledger: Boolean(Number(data?.has_ledger)),
        loading: false,
        employeeId: data?.employeeId,
      });
    } catch (err) {
      setDriverLedger((prev) => ({ ...prev, loading: false }));
    }
  };

  useEffect(() => {
    fetchData(driver_id);
  }, [driver_id]);

  return { driverLedger, setDriverLedger, refetch: fetchData };
}
