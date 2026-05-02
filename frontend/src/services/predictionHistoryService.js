/** @typedef {{
 *   id: string,
 *   image: string,
 *   flower_name: string,
 *   scientific_name: string,
 *   confidence: string,
 *   time: string,
 *   label_raw?: string,
 *   model_name?: string,
 *   model_version?: string,
 * }} PredictionHistoryItem */
// duong_td
const STORAGE_KEY = "flower_prediction_history_v1";
/** Giữ quota localStorage — giới hạn số lần nhận diện lưu */
export const MAX_HISTORY_ITEMS = 45;
/** Alias — danh sách lưu mới nhất ở đầu mảng, `pop()` xóa phần tử cũ nhất (cuối mảng). */
const MAX_ITEMS = MAX_HISTORY_ITEMS;
/** Thu nhỏ ảnh trước khi base64 để nhẹ bộ nhớ */
const MAX_IMAGE_EDGE = 720;
const JPEG_QUALITY = 0.82;

export function loadHistory() {
  if (typeof window === "undefined") return [];
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? sanitizeHistoryArray(parsed) : [];
  } catch {
    return [];
  }
}

function sanitizeHistoryArray(arr) {
  const filtered = arr.filter(
    (x) =>
      x &&
      typeof x === "object" &&
      typeof x.id === "string" &&
      typeof x.image === "string" &&
      typeof x.flower_name === "string",
  );
  const old = [...filtered];
  while (old.length > MAX_ITEMS) {
    old.pop(); // xoá item cũ nhất — không vượt quá giới hạn
  }
  return old;
}

function saveHistory(items) {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(items));
  } catch {
    /* quota đầy — có thể cắt thêm trong tương lai */
  }
}

/**
 * Danh sách mới nhất trước → phần tử cuối là cũ nhất.
 * @param {PredictionHistoryItem[]} items
 */
function trimOldest(items, max = MAX_ITEMS) {
  const old = [...items];
  while (old.length > max) {
    old.pop(); // xoá item cũ nhất — tránh vượt max / tràn quota
  }
  return old;
}

/**
 * @param {Omit<PredictionHistoryItem, 'id'> & { id?: string }} partial
 * @returns {PredictionHistoryItem[]}
 */
export function pushHistoryEntry(partial) {
  const entry = normalizeEntry(partial);
  const prev = loadHistory();
  const merged = [entry, ...prev.filter((x) => x.id !== entry.id)];
  const next = trimOldest(merged);
  saveHistory(next);
  return next;
}

/** @returns {PredictionHistoryItem[]} */
export function deleteHistoryEntry(id) {
  const next = loadHistory().filter((x) => x.id !== id);
  saveHistory(next);
  return next;
}

export function clearHistory() {
  saveHistory([]);
}

/**
 * Resize ảnh → JPEG base64 data URL (nhẹ hơn cho localStorage).
 * @param {File | Blob} file
 */
export async function fileToResizedDataURL(file) {
  try {
    const bitmap = await createImageBitmap(file);
    const maxSide = Math.max(bitmap.width, bitmap.height);
    const scale = maxSide > MAX_IMAGE_EDGE ? MAX_IMAGE_EDGE / maxSide : 1;
    const w = Math.round(bitmap.width * scale);
    const h = Math.round(bitmap.height * scale);
    const canvas = document.createElement("canvas");
    canvas.width = w;
    canvas.height = h;
    const ctx = canvas.getContext("2d");
    if (!ctx) throw new Error("no canvas context");
    ctx.drawImage(bitmap, 0, 0, w, h);
    bitmap.close?.();
    return canvas.toDataURL("image/jpeg", JPEG_QUALITY);
  } catch {
    return await fileToDataURLFallback(file);
  }
}

function fileToDataURLFallback(file) {
  return new Promise((resolve, reject) => {
    const r = new FileReader();
    r.onload = () => resolve(typeof r.result === "string" ? r.result : "");
    r.onerror = () => reject(r.error);
    r.readAsDataURL(file);
  });
}

/** Data URL → File (mở lại từ lịch sử để Predict lại được) */
export async function dataURLToFile(dataUrl, filename = "history.jpg") {
  const res = await fetch(dataUrl);
  const blob = await res.blob();
  const ext = blob.type.includes("png") ? "png" : "jpeg";
  const safeName = filename.includes(".") ? filename : `${filename}.${ext}`;
  return new File([blob], safeName, { type: blob.type || "image/jpeg" });
}

/** @param {string} iso ISO8601 */
export function formatRelativeTimeVi(iso) {
  const t = new Date(iso).getTime();
  if (Number.isNaN(t)) return "";
  const sec = Math.floor((Date.now() - t) / 1000);
  if (sec < 15) return "Vừa xong";
  if (sec < 60) return `${sec} giây trước`;
  const min = Math.floor(sec / 60);
  if (min < 60) return `${min} phút trước`;
  const h = Math.floor(min / 60);
  if (h < 24) return `${h} giờ trước`;
  const d = Math.floor(h / 24);
  if (d < 7) return `${d} ngày trước`;
  const w = Math.floor(d / 7);
  if (w < 5) return `${w} tuần trước`;
  return new Date(iso).toLocaleDateString("vi-VN", {
    day: "numeric",
    month: "short",
    year: "numeric",
  });
}

/** @param {Partial<PredictionHistoryItem>} partial */
function normalizeEntry(partial) {
  const id =
    partial.id && typeof partial.id === "string"
      ? partial.id
      : typeof crypto !== "undefined" && crypto.randomUUID
        ? crypto.randomUUID()
        : `h-${Date.now()}-${Math.random().toString(36).slice(2, 9)}`;

  return {
    id,
    image: String(partial.image ?? ""),
    flower_name: String(partial.flower_name ?? "").trim(),
    scientific_name: String(partial.scientific_name ?? "").trim(),
    confidence: String(partial.confidence ?? "").trim(),
    time: partial.time || new Date().toISOString(),
    ...(partial.label_raw ? { label_raw: String(partial.label_raw) } : {}),
    ...(partial.model_name ? { model_name: String(partial.model_name) } : {}),
    ...(partial.model_version ? { model_version: String(partial.model_version) } : {}),
  };
}
