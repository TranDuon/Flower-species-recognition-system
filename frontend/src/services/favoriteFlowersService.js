/** @typedef {{
 *   id: string,
 *   flower_name: string,
 *   scientific_name: string,
 *   image: string,
 *   added_at: string,
 *   label_raw?: string,
 * }} FavoriteFlowerItem */

const STORAGE_KEY = "flower_favorites_v1";
export const MAX_FAVORITE_ITEMS = 40;
const MAX_ITEMS = MAX_FAVORITE_ITEMS;

/**
 * Khóa trùng — ưu tiên nhãn model (label_raw).
 * @param {Pick<FavoriteFlowerItem, 'flower_name' | 'scientific_name'> & { label_raw?: string }} x
 */
export function favoriteFingerprint(x) {
  const lr = String(x.label_raw ?? "")
    .trim()
    .toLowerCase();
  if (lr) return `lr:${lr}`;
  const n = String(x.flower_name ?? "")
    .trim()
    .toLowerCase();
  const s = String(x.scientific_name ?? "")
    .trim()
    .toLowerCase();
  return `ns:${n}::${s}`;
}

export function loadFavorites() {
  if (typeof window === "undefined") return [];
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? sanitizeFavorites(parsed) : [];
  } catch {
    return [];
  }
}

function sanitizeFavorites(arr) {
  const filtered = arr.filter(
    (x) =>
      x &&
      typeof x === "object" &&
      typeof x.id === "string" &&
      typeof x.flower_name === "string" &&
      typeof x.image === "string",
  );
  const old = [...filtered];
  while (old.length > MAX_ITEMS) {
    old.pop();
  }
  return old;
}

function saveFavorites(items) {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(items));
  } catch {
    /* quota */
  }
}

/** Mới nhất trước — pop cuối = xóa mục thêm sớm nhất */
function enforceMax(items, max = MAX_ITEMS) {
  const old = [...items];
  while (old.length > max) {
    old.pop();
  }
  return old;
}

/** @param {Partial<FavoriteFlowerItem> & { flower_name?: string; image?: string }} partial */
function normalizeEntry(partial) {
  const id =
    partial.id && typeof partial.id === "string"
      ? partial.id
      : typeof crypto !== "undefined" && crypto.randomUUID
        ? crypto.randomUUID()
        : `f-${Date.now()}-${Math.random().toString(36).slice(2, 9)}`;

  return {
    id,
    flower_name: String(partial.flower_name ?? "").trim(),
    scientific_name: String(partial.scientific_name ?? "").trim(),
    image: String(partial.image ?? ""),
    added_at: partial.added_at || new Date().toISOString(),
    ...(partial.label_raw ? { label_raw: String(partial.label_raw) } : {}),
  };
}

/**
 * Chuyển trạng thái yêu thích theo fingerprint (không trùng khi thêm).
 * Khi thêm mới cần có `image` (data URL).
 * @returns {{ action: 'added' | 'removed' }}
 */
export function toggleFavorite(partial) {
  const prev = loadFavorites();
  const fpIn = favoriteFingerprint({
    flower_name: partial.flower_name,
    scientific_name: partial.scientific_name,
    label_raw: partial.label_raw,
  });
  const existingIdx = prev.findIndex((x) => favoriteFingerprint(x) === fpIn);

  if (existingIdx >= 0) {
    const next = prev.filter((_, i) => i !== existingIdx);
    saveFavorites(next);
    return { action: "removed" };
  }

  const entry = normalizeEntry(partial);
  if (!entry.image) {
    return { action: "skipped" };
  }

  let next = [entry, ...prev.filter((x) => favoriteFingerprint(x) !== fpIn)];
  next = enforceMax(next);
  saveFavorites(next);
  return { action: "added" };
}

/** @returns {FavoriteFlowerItem[]} */
export function removeFavoriteById(id) {
  const next = loadFavorites().filter((x) => x.id !== id);
  saveFavorites(next);
  return next;
}
