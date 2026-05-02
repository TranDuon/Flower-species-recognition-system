/** Docker (nginx proxy): VITE_API_BASE_URL=/api. Dev local: mặc định localhost. */
export const API_BASE_URL =
  import.meta.env.VITE_API_BASE_URL || "http://localhost:5000/api";

/** Flowers catalog (Express + Mongoose). Dev: Vite proxies /flowers-api → localhost:5001/api */
export const FLOWERS_API_BASE_URL =
  import.meta.env.VITE_FLOWERS_API_BASE_URL ?? "/flowers-api";
