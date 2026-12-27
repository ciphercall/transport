// Shared across desktop/mobile controls, including when the page remounts.
let state = { clearing: false, revision: 0 };
const listeners = new Set();

export const getCacheState = () => state;
export const subscribeCacheState = (listener) => {
  listeners.add(listener);
  return () => listeners.delete(listener);
};

export function updateCacheState(update) {
  state = { ...state, ...update };
  listeners.forEach((listener) => listener());
}
