import { useEffect, useMemo, useState } from "react";
import {
  loadCachedFlower,
  fetchFlowerDetailRemote,
  sanitizeFlowerPayload,
} from "../services/flowerDetailService";

/**
 * Chi tiết loài hoa: cache cục bộ (chỉ dữ liệu đã lấy từ MongoDB trước đó), sau đó flowers-api.
 */
export function useFlowerDetail(flowerName) {
  const name = useMemo(() => flowerName?.trim() ?? "", [flowerName]);

  const instant = useMemo(() => {
    if (!name) return { mode: "idle" };
    const cached = loadCachedFlower(name);
    if (cached) {
      return {
        mode: "hit",
        flower: sanitizeFlowerPayload(cached, name),
        source: "cache",
        error: null,
      };
    }
    return { mode: "miss" };
  }, [name]);

  /** @type {{ name: string, flower: object, source: string, error: string | null, notFound: boolean } | null} */
  const [remote, setRemote] = useState(null);

  useEffect(() => {
    if (instant.mode !== "miss") return undefined;

    let cancelled = false;
    const reqName = name;

    fetchFlowerDetailRemote(reqName).then((res) => {
      if (cancelled) return;
      setRemote({
        name: reqName,
        flower: res.flower,
        source: res.source,
        error: res.error ?? null,
        notFound: Boolean(res.notFound),
      });
    });

    return () => {
      cancelled = true;
    };
  }, [name, instant.mode]);

  return useMemo(() => {
    if (!name) {
      return { status: "idle", flower: null, source: null, error: null };
    }
    if (instant.mode === "hit") {
      return {
        status: "success",
        flower: instant.flower,
        source: instant.source,
        error: null,
      };
    }
    if (!remote || remote.name !== name) {
      return { status: "loading", flower: null, source: null, error: null };
    }
    if (remote.notFound) {
      return {
        status: "not_found",
        flower: null,
        source: remote.source,
        error: null,
      };
    }
    if (remote.error) {
      return {
        status: "error",
        flower: remote.flower ?? null,
        source: remote.source,
        error: remote.error,
      };
    }
    return {
      status: "success",
      flower: remote.flower,
      source: remote.source,
      error: null,
    };
  }, [name, instant, remote]);
}
