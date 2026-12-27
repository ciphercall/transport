import { toast } from "react-toastify";
import TripSuspenseIssueService from "@/services/TripSuspenseIssueService.js";
import { useTranslation } from "react-i18next";

export default function useCreateLedger(fetchData) {
  const { t } = useTranslation();
  const createLedger = async ({ employeeId, onSuccess }) => {
    if (!employeeId) {
      toast.error(t("tripSuspenseIssues.select_driver"));
      return false;
    }

    try {
      const res = await new TripSuspenseIssueService().syncDriverHelperLedgers({
        employee_id: employeeId,
      });

      if (res?.success) {
        toast.success(t("tripSuspenseIssues.ledger_created"));

        // 👉 callback for UI update
        if (onSuccess) onSuccess();

        // 👉 optional global refresh
        if (fetchData) fetchData("employees");

        return true;
      } else {
        toast.error(
          res?.message || t("tripSuspenseIssues.ledger_create_failed"),
        );
        return false;
      }
    } catch (error) {
      console.error(error);
      toast.error(t("tripSuspenseIssues.generic_error"));
      return false;
    }
  };

  return { createLedger };
}
