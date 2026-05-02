import { useMemo, useState } from "react";
import { motion as Motion, AnimatePresence } from "framer-motion";
import { Heart, Search, Sparkles } from "lucide-react";
import { MAX_FAVORITE_ITEMS } from "../services/favoriteFlowersService";
import { spring } from "./motionPresets";

/** @typedef {import("../services/favoriteFlowersService").FavoriteFlowerItem} FavoriteFlowerItem */

export default function FavoritesPanel({ items, onSelect, onRemove }) {
  const [query, setQuery] = useState("");

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    const sorted = [...items].sort(
      (a, b) => new Date(b.added_at).getTime() - new Date(a.added_at).getTime(),
    );
    if (!q) return sorted;
    return sorted.filter(
      (x) =>
        x.flower_name.toLowerCase().includes(q) ||
        (x.scientific_name && x.scientific_name.toLowerCase().includes(q)),
    );
  }, [items, query]);

  return (
    <section
      id="flower-favorites"
      className="scroll-mt-28 space-y-5 pt-4"
      aria-labelledby="favorites-heading"
    >
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div className="flex items-center gap-2">
          <Heart
            className="h-5 w-5 fill-rose-500/30 text-rose-500 dark:fill-rose-500/25 dark:text-rose-400"
            aria-hidden
          />
          <div>
            <h3
              id="favorites-heading"
              className="text-xs font-bold uppercase tracking-[0.16em] text-slate-600 dark:text-slate-400"
            >
              Hoa yêu thích
            </h3>
            <p className="text-[11px] text-slate-500 dark:text-slate-500">
              Đã lưu {items.length} loài · tối đa {MAX_FAVORITE_ITEMS} trên trình duyệt
            </p>
          </div>
        </div>

        <label className="relative min-w-[180px] flex-1 sm:max-w-xs">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Tìm trong yêu thích…"
            className="w-full rounded-xl border border-slate-200/90 bg-white/75 py-2.5 pl-10 pr-3 text-sm outline-none backdrop-blur-md transition-shadow placeholder:text-slate-400 focus:border-rose-400 focus:shadow-[0_0_0_3px_rgba(244,63,94,0.12)] dark:border-white/12 dark:bg-black/25 dark:text-slate-100 dark:placeholder:text-slate-500"
          />
        </label>
      </div>

      {items.length === 0 ? (
        <Motion.div
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={spring.soft}
          className="flex flex-col items-center gap-4 rounded-2xl border border-dashed border-rose-200/80 bg-gradient-to-b from-white/60 to-rose-50/30 px-8 py-14 text-center backdrop-blur-sm dark:border-rose-500/20 dark:from-white/[0.04] dark:to-rose-950/20"
        >
          <div className="flex h-16 w-16 items-center justify-center rounded-2xl border border-rose-200/80 bg-white/90 shadow-lg shadow-rose-500/15 dark:border-rose-500/25 dark:bg-black/35 dark:shadow-none">
            <Sparkles className="h-8 w-8 text-rose-500 dark:text-rose-400" aria-hidden />
          </div>
          <div className="space-y-1">
            <p className="text-base font-semibold text-slate-800 dark:text-slate-100">
              Bạn chưa có hoa yêu thích
            </p>
            <p className="max-w-sm text-sm leading-relaxed text-slate-600 dark:text-slate-400">
              Nhấn biểu tượng trái tim ở kết quả hoặc lịch sử để lưu loài hoa vào đây và mở lại chi tiết bất cứ lúc nào.
            </p>
          </div>
        </Motion.div>
      ) : (
        <ul className="grid grid-cols-2 gap-3 sm:gap-4 md:grid-cols-3 lg:grid-cols-4">
          <AnimatePresence mode="popLayout">
            {filtered.map((entry, index) => (
              <Motion.li
                key={entry.id}
                layout
                initial={{ opacity: 0, scale: 0.94 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.88, filter: "blur(4px)" }}
                transition={{ ...spring.soft, delay: Math.min(index * 0.025, 0.35) }}
                whileHover={{ y: -4, transition: spring.snappy }}
                className="group relative list-none"
              >
                <button
                  type="button"
                  onClick={() => onSelect?.(entry)}
                  className="relative flex w-full flex-col overflow-hidden rounded-2xl border border-slate-200/85 bg-white/70 text-left shadow-[0_12px_40px_-24px_rgba(244,63,94,0.22)] backdrop-blur-xl transition-shadow duration-300 hover:shadow-[0_22px_48px_-18px_rgba(244,63,94,0.28)] dark:border-white/[0.1] dark:bg-white/[0.06] dark:shadow-[0_16px_50px_-28px_rgba(0,0,0,0.65)] dark:hover:shadow-[0_22px_56px_-22px_rgba(244,114,182,0.18)]"
                >
                  <div className="relative aspect-square w-full overflow-hidden bg-slate-100 dark:bg-black/40">
                    <img
                      src={entry.image}
                      alt=""
                      className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-[1.04]"
                      loading="lazy"
                    />
                  </div>
                  <div className="flex flex-col gap-1 p-3">
                    <p className="line-clamp-2 text-sm font-semibold leading-snug text-slate-900 dark:text-white">
                      {entry.flower_name}
                    </p>
                    {entry.scientific_name ? (
                      <p className="line-clamp-2 font-serif text-[11px] italic text-slate-500 dark:text-slate-400">
                        {entry.scientific_name}
                      </p>
                    ) : null}
                  </div>
                </button>

                <button
                  type="button"
                  aria-label={`Bỏ yêu thích ${entry.flower_name}`}
                  onClick={(e) => {
                    e.stopPropagation();
                    onRemove?.(entry.id);
                  }}
                  className="absolute right-2 top-2 flex h-9 w-9 items-center justify-center rounded-xl border border-white/45 bg-black/50 text-white opacity-0 shadow-lg backdrop-blur-md transition-opacity hover:bg-rose-600/90 group-hover:opacity-100 dark:border-white/15"
                >
                  <Heart className="h-4 w-4 fill-current" strokeWidth={0} />
                </button>
              </Motion.li>
            ))}
          </AnimatePresence>
        </ul>
      )}

      {items.length > 0 && filtered.length === 0 && (
        <p className="py-8 text-center text-sm text-slate-500 dark:text-slate-400">
          Không có mục nào khớp “{query.trim()}”.
        </p>
      )}
    </section>
  );
}
