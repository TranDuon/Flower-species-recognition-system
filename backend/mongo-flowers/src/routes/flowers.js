import { Router } from "express";
import { Flower } from "../models/Flower.js";

function norm(s) {
  if (s == null || typeof s !== "string") return "";
  return s.trim().toLowerCase();
}

const cache = new Map();
const CACHE_TTL_MS = 60_000;

function cacheGet(key) {
  const row = cache.get(key);
  if (!row) return null;
  if (Date.now() - row.at > CACHE_TTL_MS) {
    cache.delete(key);
    return null;
  }
  return row.val;
}

function cacheSet(key, val) {
  cache.set(key, { at: Date.now(), val });
}

export const flowersRouter = Router();

flowersRouter.get("/flowers/:name", async (req, res) => {
  const raw = req.params.name ?? "";
  let q;
  try {
    q = decodeURIComponent(raw);
  } catch {
    q = raw;
  }
  const key = norm(q);
  if (!key) {
    return res.status(400).json({ message: "Thiếu tên loài hoa" });
  }

  const cached = cacheGet(key);
  if (cached) {
    if (cached.found) return res.json({ flower: cached.flower });
    return res.status(404).json({ message: cached.message });
  }

  const miss = () => {
    const body = { message: "Không có thông tin về loài hoa này" };
    cacheSet(key, { found: false, message: body.message });
    return res.status(404).json(body);
  };

  const byVi = await Flower.findOne({ name_vi_norm: key }).lean();
  if (byVi) {
    const flower = stripNorms(byVi);
    cacheSet(key, { found: true, flower });
    return res.json({ flower });
  }

  const byEn = await Flower.findOne({ name_en_norm: key }).lean();
  if (byEn) {
    const flower = stripNorms(byEn);
    cacheSet(key, { found: true, flower });
    return res.json({ flower });
  }

  const bySci = await Flower.findOne({ scientific_norm: key }).lean();
  if (bySci) {
    const flower = stripNorms(bySci);
    cacheSet(key, { found: true, flower });
    return res.json({ flower });
  }

  return miss();
});

function stripNorms(doc) {
  if (!doc) return null;
  const { name_vi_norm, name_en_norm, scientific_norm, __v, ...rest } = doc;
  return rest;
}
