import { useEffect, useMemo, useRef, useState } from "react";
import SectorService, {
  normalizeSectorList,
  sectorCodeOf,
  sectorLabel,
} from "@/services/SectorService";

/**
 * Loads the sector list once and exposes read-only `sectorCode` lookups for
 * rows that only carry a `sectorId` / `sectorName` (older payloads).
 *
 * Usage:
 *   const { byId, codeFor, labelFor } = useSectorCodeMap();
 *   labelFor(row?.sectorId, row?.sectorName);   // "Mirpur (1002)"
 *   codeFor(row?.sectorId);                     // 1002 | ""
 *
 * The code is system-managed (HRM sync) — never post it back, never derive it
 * from the local row id.
 *
 * @param {object} options
 * @param {Array}  options.sectors pre-loaded sector list (skips the fetch)
 * @param {boolean} options.enabled set false to skip loading
 */
export default function useSectorCodeMap({ sectors, enabled = true } = {}) {
  const [list, setList] = useState(() => normalizeSectorList(sectors || []));
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const mountedRef = useRef(true);

  useEffect(() => {
    mountedRef.current = true;
    return () => {
      mountedRef.current = false;
    };
  }, []);

  // Callers that already hold a list can hand it over and skip the request.
  useEffect(() => {
    if (Array.isArray(sectors) && sectors.length) {
      setList(normalizeSectorList(sectors));
    }
  }, [sectors]);

  useEffect(() => {
    if (!enabled || (Array.isArray(sectors) && sectors.length)) {
      return;
    }

    let cancelled = false;
    setLoading(true);

    (async () => {
      try {
        const response = await new SectorService().getAll();
        if (cancelled || !mountedRef.current) {
          return;
        }
        setList(normalizeSectorList(response || []));
        setError(null);
      } catch (err) {
        if (cancelled || !mountedRef.current) {
          return;
        }
        console.log(err);
        setError(err);
      } finally {
        if (!cancelled && mountedRef.current) {
          setLoading(false);
        }
      }
    })();

    return () => {
      cancelled = true;
    };
  }, [enabled, sectors]);

  const byId = useMemo(() => {
    const map = new Map();
    list?.forEach((sector) => {
      if (sector?.id === null || sector?.id === undefined) {
        return;
      }
      map.set(String(sector.id), sector);
    });
    return map;
  }, [list]);

  const codeFor = useMemo(
    () => (id) => {
      if (id === null || id === undefined || id === "") {
        return "";
      }
      return sectorCodeOf(byId.get(String(id)));
    },
    [byId],
  );

  const labelFor = useMemo(
    () => (id, fallbackName = "") => {
      const sector = id === null || id === undefined || id === "" ? null : byId.get(String(id));

      if (sector) {
        return sectorLabel(sector, fallbackName || "");
      }

      return fallbackName ? String(fallbackName) : "—";
    },
    [byId],
  );

  return { sectors: list, byId, codeFor, labelFor, loading, error };
}
