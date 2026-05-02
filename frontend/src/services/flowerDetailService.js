import axios from "axios";
import { FLOWERS_API_BASE_URL } from "../config/apiConfig";

/** Chỉ cache bản ghi đã lấy từ MongoDB */
const CACHE_PREFIX = "flower_detail_mongo:";

/** @typedef {{
 *   common_name: string,
 *   scientific_name: string,
 *   description: string,
 *   habitat: string,
 *   care: { watering: string, sunlight: string, soil: string },
 *   meaning: string,
 *   distribution: string[],
 *   name_en: string,
 * }} FlowerRecord */

export function normalizeCacheKey(name) {
  return name.trim().toLowerCase().replace(/\s+/g, " ");
}

/** @returns {FlowerRecord} */
export function sanitizeFlowerPayload(raw, fallbackCommonName = "") {
  const careIn = raw && typeof raw === "object" && raw.care && typeof raw.care === "object" ? raw.care : {};
  const distIn = raw?.distribution;
  const distribution = Array.isArray(distIn)
    ? distIn.map((x) => String(x ?? "").trim()).filter(Boolean)
    : [];
  return {
    common_name: String(raw?.common_name ?? fallbackCommonName).trim(),
    scientific_name: String(raw?.scientific_name ?? "").trim(),
    description: String(raw?.description ?? "").trim(),
    habitat: String(raw?.habitat ?? "").trim(),
    care: {
      watering: String(careIn.watering ?? "").trim(),
      sunlight: String(careIn.sunlight ?? "").trim(),
      soil: String(careIn.soil ?? "").trim(),
    },
    meaning: String(raw?.meaning ?? "").trim(),
    distribution,
    name_en: String(raw?.name_en ?? "").trim(),
  };
}

/** @returns {FlowerRecord} */
function mongoDocToRecord(doc, predictedLabel) {
  return sanitizeFlowerPayload(
    {
      common_name: doc?.name_vi || doc?.name_en || predictedLabel,
      scientific_name: doc?.scientific_name,
      description: doc?.description,
      habitat: doc?.habitat,
      care: doc?.care,
      meaning: doc?.meaning,
      distribution: doc?.distribution,
      name_en: doc?.name_en,
    },
    predictedLabel,
  );
}

function readCache(key) {
  if (typeof window === "undefined") return null;
  try {
    const raw = window.localStorage.getItem(CACHE_PREFIX + key);
    if (!raw) return null;
    const parsed = JSON.parse(raw);
    return sanitizeFlowerPayload(parsed, key);
  } catch {
    return null;
  }
}

/** @param {string} key normalized cache key */
function writeCache(key, flower) {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.setItem(CACHE_PREFIX + key, JSON.stringify(flower));
  } catch {
    /* quota / privacy mode */
  }
}

/** @returns {FlowerRecord | null} */
export function loadCachedFlower(name) {
  const key = normalizeCacheKey(name);
  return readCache(key);
}

/**
 * Mongo flowers-api (GET /api/flowers/:name). Empty FLOWERS_API_BASE_URL skips.
 */
export async function fetchFlowerFromMongo(name) {
  const base = String(FLOWERS_API_BASE_URL ?? "").trim();
  if (!base) {
    return { skipped: true };
  }
  const url = `${base.replace(/\/$/, "")}/flowers/${encodeURIComponent(name)}`;
  try {
    const { data, status } = await axios.get(url, {
      validateStatus: () => true,
      timeout: 12_000,
    });
    if (status === 404 && data && typeof data.message === "string") {
      return { ok: false, notFound: true, message: data.message };
    }
    if (status >= 200 && status < 300 && data?.flower) {
      const flower = mongoDocToRecord(data.flower, name);
      return { ok: true, flower };
    }
    return {
      ok: false,
      error: typeof data?.message === "string" ? data.message : `HTTP ${status}`,
    };
  } catch (err) {
    return {
      ok: false,
      networkError: true,
      error: err.message || "Mongo API không phản hồi",
    };
  }
}

/**
 * Chỉ MongoDB (+ cache cục bộ của response Mongo).
 * @returns {Promise<{ flower: FlowerRecord, source: string, error?: string, notFound?: boolean }>}
 */
export async function fetchFlowerDetailRemote(name) {
  const trimmed = name?.trim();
  if (!trimmed) {
    return {
      flower: sanitizeFlowerPayload({}, ""),
      source: "empty",
      error: "Thiếu tên loài hoa",
      notFound: false,
    };
  }

  const mongo = await fetchFlowerFromMongo(trimmed);

  if (mongo.skipped) {
    return {
      flower: sanitizeFlowerPayload({}, trimmed),
      source: "mongodb",
      error:
        "Chưa cấu hình flowers API (VITE_FLOWERS_API_BASE_URL hoặc proxy /flowers-api).",
      notFound: false,
    };
  }

  if (mongo.notFound) {
    return {
      flower: sanitizeFlowerPayload({}, trimmed),
      source: "mongodb",
      error: null,
      notFound: true,
    };
  }

  if (mongo.ok && mongo.flower) {
    writeCache(normalizeCacheKey(trimmed), mongo.flower);
    return {
      flower: mongo.flower,
      source: "mongodb",
      error: null,
      notFound: false,
    };
  }

  return {
    flower: sanitizeFlowerPayload({}, trimmed),
    source: "mongodb",
    error: mongo.error || "Không tải được dữ liệu từ MongoDB.",
    notFound: false,
  };
}
