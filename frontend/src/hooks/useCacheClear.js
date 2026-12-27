import { useSyncExternalStore } from "react";
import { getCacheState, subscribeCacheState } from "@/helpers/cacheState";

export default function useCacheClear() {
  return useSyncExternalStore(subscribeCacheState, getCacheState);
}
