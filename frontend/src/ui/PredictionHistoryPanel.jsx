import { useMemo, useState } from "react";
import { motion as Motion, AnimatePresence } from "framer-motion";
import { Clock, History, ImageIcon, Search, Trash2 } from "lucide-react";
import FavoriteHeartButton from "./FavoriteHeartButton";
import { formatRelativeTimeVi } from "../services/predictionHistoryService";
import { spring } from "./motionPresets";

/** @typedef {import("../services/predictionHistoryService").PredictionHistoryItem} PredictionHistoryItem */

export default function PredictionHistoryPanel({
  items,
  onSelect,
  onDelete,
  onClearAll,
  isFavoriteEntry,
  onFavoriteToggle,
}) {
  const [query, setQuery] = useState("");

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    const sorted = [...items].sort(
      (a, b) => new Date(b.time).getTime() - new Date(a.time).getTime(),
    );
    if (!q) return sorted;
    return sorted.filter(
      (x) =>
        x.flower_name.toLowerCase().includes(q) ||
        (x.scientific_name && x.scientific_name.toLowerCase().includes(q)),
    );
  }, [items, query]);

  function confirmClear() {
    if (items.length === 0) return;
    if (
      window.confirm(
        "Xóa toàn bộ lịch sử nhận diện? Hành động này không hoàn tác.",
      )
    ) {
      onClearAll?.();
    }
  }

  return (
    <section
      id="flower-history"
      className="scroll-mt-28 space-y-5 pt-4"
      aria-labelledby="prediction-history-heading"
    >
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div className="flex items-center gap-2">
          <History className="h-5 w-5 text-violet-600 dark:text-violet-400" aria-hidden />
          <div>
            <h3
              id="prediction-history-heading"
              className="text-xs font-bold uppercase tracking-[0.16em] text-slate-600 dark:text-slate-400"
            >
              Lịch sử nhận diện
            </h3>
            <p className="text-[11px] text-slate-500 dark:text-slate-500">
              Xem lại ảnh và kết quả đã lưu trên trình duyệt ({items.length} mục)
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <label className="relative min-w-[180px] flex-1 sm:max-w-xs">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
            <input
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Tìm theo tên hoa…"
              className="w-full rounded-xl border border-slate-200/90 bg-white/75 py-2.5 pl-10 pr-3 text-sm outline-none backdrop-blur-md transition-shadow placeholder:text-slate-400 focus:border-violet-400 focus:shadow-[0_0_0_3px_rgba(139,92,246,0.15)] dark:border-white/12 dark:bg-black/25 dark:text-slate-100 dark:placeholder:text-slate-500"
            />
          </label>
          {items.length > 0 && (
            <button
              type="button"
              onClick={confirmClear}
              className="shrink-0 rounded-xl border border-rose-300/70 bg-rose-500/[0.07] px-4 py-2.5 text-xs font-semibold text-rose-800 transition-colors hover:bg-rose-500/12 dark:border-rose-500/35 dark:bg-rose-950/25 dark:text-rose-200"
            >
              Xóa hết
            </button>
          )}
        </div>
      </div>

      {items.length === 0 ? (
        <Motion.div
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={spring.soft}
          className="flex flex-col items-center gap-4 rounded-2xl border border-dashed border-slate-300/90 bg-white/50 px-8 py-14 text-center backdrop-blur-sm dark:border-white/15 dark:bg-white/[0.04]"
        >
          <div className="flex h-16 w-16 items-center justify-center rounded-2xl border border-slate-200/80 bg-white/80 shadow-lg shadow-indigo-500/10 dark:border-white/10 dark:bg-black/30 dark:shadow-none">
            <ImageIcon className="h-8 w-8 text-sky-600 dark:text-cyan-400" aria-hidden />
          </div>
          <div className="space-y-1">
            <p className="text-base font-semibold text-slate-800 dark:text-slate-100">
              Chưa có lịch sử nhận diện
            </p>
            <p className="max-w-sm text-sm leading-relaxed text-slate-600 dark:text-slate-400">
              Sau mỗi lần Predict thành công, ảnh và kết quả hàng đầu sẽ được lưu tự động để bạn xem lại bất cứ lúc nào.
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
                exit={{ opacity: 0, scale: 0.9, filter: "blur(4px)" }}
                transition={{ ...spring.soft, delay: Math.min(index * 0.025, 0.35) }}
                whileHover={{ y: -4, transition: spring.snappy }}
                className="group relative list-none"
              >
                <button
                  type="button"
                  onClick={() => onSelect?.(entry)}
                  className="relative flex w-full flex-col overflow-hidden rounded-2xl border border-slate-200/85 bg-white/70 text-left shadow-[0_12px_40px_-24px_rgba(79,70,229,0.35)] backdrop-blur-xl transition-shadow duration-300 hover:shadow-[0_22px_48px_-18px_rgba(79,70,229,0.42)] dark:border-white/[0.1] dark:bg-white/[0.06] dark:shadow-[0_16px_50px_-28px_rgba(0,0,0,0.65)] dark:hover:shadow-[0_22px_56px_-22px_rgba(129,140,248,0.22)]"
                >
                  <div className="relative aspect-square w-full overflow-hidden bg-slate-100 dark:bg-black/40">
                    <img
                      src={entry.image}
                      alt=""
                      className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-[1.04]"
                      loading="lazy"
                    />
                    {typeof onFavoriteToggle === "function" &&
                      typeof isFavoriteEntry === "function" && (
                      <div className="absolute left-2 top-2 z-10">
                        <FavoriteHeartButton
                          active={isFavoriteEntry(entry)}
                          onClick={(e) => {
                            e.stopPropagation();
                            onFavoriteToggle(entry);
                          }}
                          className="h-9 w-9 border-white/55 bg-black/40"
                          aria-label={
                            isFavoriteEntry(entry)
                              ? `Bỏ yêu thích ${entry.flower_name}`
                              : `Thêm ${entry.flower_name} vào yêu thích`
                          }
                        />
                      </div>
                    )}
                    <span className="absolute right-2 top-2 rounded-full bg-black/55 px-2 py-0.5 text-[10px] font-bold tabular-nums text-white backdrop-blur-sm">
                      {entry.confidence}%
                    </span>
                  </div>
                  <div className="flex flex-col gap-1.5 p-3">
                    <p className="line-clamp-2 text-sm font-semibold leading-snug text-slate-900 dark:text-white">
                      {entry.flower_name}
                    </p>
                    {entry.scientific_name ? (
                      <p className="line-clamp-1 font-serif text-[11px] italic text-slate-500 dark:text-slate-400">
                        {entry.scientific_name}
                      </p>
                    ) : null}
                    <div className="flex items-center gap-1 text-[11px] text-slate-500 dark:text-slate-400">
                      <Clock className="h-3 w-3 shrink-0" aria-hidden />
                      <span>{formatRelativeTimeVi(entry.time)}</span>
                    </div>
                  </div>
                </button>

                <button
                  type="button"
                  aria-label={`Xóa ${entry.flower_name}`}
                  onClick={(e) => {
                    e.stopPropagation();
                    onDelete?.(entry.id);
                  }}
                  className="absolute right-2 bottom-[4.25rem] flex h-8 w-8 items-center justify-center rounded-xl border border-white/40 bg-black/45 text-white opacity-0 shadow-lg backdrop-blur-md transition-opacity hover:bg-black/65 group-hover:opacity-100 dark:border-white/15"
                >
                  <Trash2 className="h-4 w-4" />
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
