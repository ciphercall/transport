import { toast } from "react-toastify";
import DashboardService from "@/services/DashboardService";
import store from "@/store";
import { apiSlice } from "@/store/api/apiSlice";
import { getCacheState, updateCacheState } from "./cacheState";
import { confirmAppUpdate } from "./appUpdate";

export async function clearCache(t) {
  if (getCacheState().clearing) return;
  updateCacheState({ clearing: true });
  try {
    await new DashboardService().cacheClear();
    store.dispatch(apiSlice.util.resetApiState());
    // Remount the global data provider and routes. Old in-flight requests can
    // only update their discarded provider; fresh pages fetch fresh data.
    updateCacheState({ revision: getCacheState().revision + 1 });
    toast.success(t("mainHeader.Cache cleared!"));
    if (await confirmAppUpdate(t)) window.location.reload();
  } catch (err) {
    console.error(err);
    toast.error(t("mainHeader.Something went wrong!"));
  } finally {
    updateCacheState({ clearing: false });
  }
}
