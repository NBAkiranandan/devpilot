import { useCallback, useSyncExternalStore } from "react";
export function useIsMobile(maxWidth = 767) {
  const query = "(max-width: " + maxWidth + "px)";
  const subscribe = useCallback(
    (notify: () => void) => {
      const media = window.matchMedia(query);
      media.addEventListener("change", notify);
      return () => media.removeEventListener("change", notify);
    },
    [query],
  );
  return useSyncExternalStore(
    subscribe,
    () => window.matchMedia(query).matches,
    () => false,
  );
}
