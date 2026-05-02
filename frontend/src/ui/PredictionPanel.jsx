import { motion as Motion, AnimatePresence } from "framer-motion";
import { Flower2, Gauge } from "lucide-react";
import FavoriteHeartButton from "./FavoriteHeartButton";
import { spring, springDelayed } from "./motionPresets";

export default function PredictionPanel({
  result,
  isLoading,
  error,
  previewUrl,
  favoriteHeartActive = false,
  favoriteHeartDisabled = false,
  onFavoriteHeartToggle,
}) {
  if (error) {
    return (
      <Motion.div
        initial={{ opacity: 0, y: 14 }}
        animate={{ opacity: 1, y: 0 }}
        transition={spring.soft}
        className="rounded-2xl border border-rose-300/70 bg-rose-500/[0.07] px-5 py-4 text-center text-sm text-rose-900 backdrop-blur-md dark:border-rose-500/35 dark:bg-rose-950/40 dark:text-rose-200"
      >
        ⚠️ {error}
      </Motion.div>
    );
  }

  if (isLoading) {
    return (
      <Motion.div
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={spring.smooth}
        className="flex flex-col items-center gap-5 rounded-2xl border border-slate-200/80 bg-white/70 px-8 py-12 backdrop-blur-md dark:border-white/10 dark:bg-black/20"
      >
        <div className="relative">
          <Motion.div
            className="h-14 w-14 rounded-full border-2 border-violet-400/35 border-t-violet-600 dark:border-violet-500/30 dark:border-t-cyan-400"
            animate={{ rotate: 360 }}
            transition={{ duration: 0.85, repeat: Infinity, ease: "linear" }}
          />
          <Motion.div
            className="absolute inset-2 rounded-full bg-gradient-to-br from-violet-400/25 to-sky-400/25 blur-md dark:from-violet-500/20 dark:to-cyan-500/20"
            animate={{ scale: [1, 1.14, 1], opacity: [0.5, 0.88, 0.5] }}
            transition={{
              duration: 1.55,
              repeat: Infinity,
              ease: [0.42, 0, 0.58, 1],
            }}
          />
        </div>
        <div className="text-center">
          <p className="font-semibold text-slate-800 dark:text-slate-100">Đang suy luận…</p>
          <Motion.div
            className="mx-auto mt-3 h-1.5 max-w-[180px] overflow-hidden rounded-full bg-slate-200/90 dark:bg-white/10"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={spring.soft}
          >
            <Motion.div
              className="h-full rounded-full bg-gradient-to-r from-violet-600 via-sky-500 to-violet-600 dark:from-violet-500 dark:via-cyan-400 dark:to-violet-500"
              initial={{ x: "-100%" }}
              animate={{ x: "100%" }}
              transition={{ duration: 1.2, repeat: Infinity, ease: "easeInOut" }}
              style={{ width: "45%" }}
            />
          </Motion.div>
        </div>
      </Motion.div>
    );
  }

  if (!result) {
    return (
      <Motion.div
        initial={{ opacity: 0, y: 8 }}
        animate={{ opacity: 1, y: 0 }}
        transition={spring.soft}
        className="flex flex-col items-center gap-3 rounded-2xl border border-dashed border-slate-300/90 bg-white/50 px-8 py-12 text-center backdrop-blur-sm dark:border-white/15 dark:bg-white/[0.03]"
      >
        <Flower2 className="h-10 w-10 text-violet-500 dark:text-violet-400/80" />
        <p className="max-w-xs text-sm leading-relaxed text-slate-600 dark:text-slate-400">
          Chưa có kết quả. Tải ảnh và nhấn <span className="font-semibold text-violet-600 dark:text-cyan-300">Predict</span>{" "}
          để nhận diện (top‑K, gợi ý top&nbsp;3).
        </p>
      </Motion.div>
    );
  }

  const max = result.predictions[0]?.prob ?? 1;

  return (
    <Motion.div
      initial={{ opacity: 0, y: 24 }}
      animate={{ opacity: 1, y: 0 }}
      transition={spring.smooth}
      className="overflow-hidden rounded-2xl border border-slate-200/85 bg-gradient-to-b from-white/85 to-sky-50/35 p-5 shadow-inner backdrop-blur-xl dark:border-white/[0.12] dark:from-white/[0.07] dark:to-black/25"
    >
      <div className="flex flex-col gap-8 md:flex-row md:items-start md:gap-10">
        {previewUrl && (
          <Motion.figure
            initial={{ opacity: 0, scale: 0.96 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={springDelayed(spring.smooth, 0.04)}
            className="mx-auto w-full max-w-[200px] shrink-0 md:mx-0 md:max-w-[168px]"
          >
            <div className="relative overflow-hidden rounded-2xl border border-slate-200/90 bg-white shadow-lg shadow-indigo-500/10 ring-1 ring-white/80 dark:border-white/10 dark:bg-slate-900/40 dark:shadow-indigo-950/40 dark:ring-white/5">
              {onFavoriteHeartToggle && (
                <div className="absolute right-2 top-2 z-10">
                  <FavoriteHeartButton
                    active={favoriteHeartActive}
                    disabled={favoriteHeartDisabled}
                    onClick={(e) => {
                      e.stopPropagation();
                      onFavoriteHeartToggle();
                    }}
                  />
                </div>
              )}
              <div className="aspect-square">
                <img src={previewUrl} alt="" className="h-full w-full object-cover" />
              </div>
            </div>
            <figcaption className="mt-2 text-center text-[11px] font-medium text-slate-500 dark:text-slate-400">
              Ảnh đầu vào
            </figcaption>
          </Motion.figure>
        )}

        <div className="min-w-0 flex-1 space-y-5">
          <div className="flex flex-wrap items-center justify-center gap-2 md:justify-start">
            <span className="rounded-full border border-violet-300/70 bg-violet-500/12 px-3 py-1 text-xs font-semibold text-violet-800 dark:border-violet-400/35 dark:bg-violet-500/15 dark:text-violet-200">
              {result.model.name}
            </span>
            <span className="rounded-full border border-slate-200/90 bg-white/70 px-3 py-1 text-xs text-slate-600 dark:border-white/15 dark:bg-black/30 dark:text-slate-400">
              v{result.model.version}
            </span>
            <span className="flex items-center gap-1 rounded-full border border-emerald-300/70 bg-emerald-500/10 px-3 py-1 text-xs font-semibold text-emerald-800 dark:border-emerald-500/35 dark:bg-emerald-500/15 dark:text-emerald-300">
              <Gauge className="h-3.5 w-3.5" />
              {result.meta.latency_ms}ms
            </span>
          </div>

          <ul className="flex max-h-[340px] flex-col gap-4 overflow-y-auto pr-1 [scrollbar-width:thin] [scrollbar-color:rgba(99,102,241,0.25)_transparent] dark:[scrollbar-color:rgba(255,255,255,0.15)_transparent]">
            <AnimatePresence initial={false}>
              {result.predictions.map((p, i) => {
                const pct = (p.prob * 100).toFixed(1);
                const topThree = i < 3;

                return (
                  <Motion.li
                    key={`${p.label}-${i}`}
                    initial={{ opacity: 0, x: -14 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{
                      ...spring.soft,
                      delay: i * 0.052,
                    }}
                    className={[
                      "rounded-xl border p-4",
                      topThree && i === 0
                        ? "border-violet-400/55 bg-gradient-to-br from-violet-500/[0.14] via-white/80 to-sky-400/[0.12] shadow-[0_12px_40px_-24px_rgba(99,102,241,0.35)] ring-2 ring-violet-400/20 dark:from-violet-500/12 dark:via-black/25 dark:to-cyan-500/8 dark:shadow-none dark:ring-violet-400/25"
                        : topThree
                          ? "border-slate-200/90 bg-white/70 dark:border-white/[0.08] dark:bg-black/22"
                          : "border-slate-200/70 bg-white/55 dark:border-white/[0.06] dark:bg-black/18",
                    ].join(" ")}
                  >
                    <div className="mb-3 flex flex-wrap items-end justify-between gap-3">
                      <div className="flex min-w-0 flex-1 items-center gap-3">
                        <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-violet-600 to-sky-500 text-xs font-bold text-white shadow-md shadow-indigo-500/25 dark:from-violet-600/70 dark:to-cyan-600/50">
                          {i + 1}
                        </span>
                        <div className="min-w-0">
                          <p className="truncate text-[11px] font-bold uppercase tracking-wider text-violet-600/90 dark:text-violet-300/90">
                            {i === 0 ? "Dự đoán chính" : `Hạng ${i + 1}`}
                          </p>
                          <p className="truncate capitalize text-base font-semibold text-slate-900 dark:text-slate-100">
                            {p.label}
                          </p>
                        </div>
                      </div>
                      <div className="text-right">
                        <p className="text-[10px] font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-500">
                          Độ tin cậy
                        </p>
                        <p
                          className={
                            i === 0
                              ? "bg-gradient-to-r from-violet-600 to-sky-600 bg-clip-text text-3xl font-bold tabular-nums tracking-tight text-transparent dark:from-violet-300 dark:to-cyan-300"
                              : "text-xl font-bold tabular-nums text-slate-800 dark:text-cyan-200"
                          }
                        >
                          {pct}%
                        </p>
                      </div>
                    </div>
                    <div className="h-2 overflow-hidden rounded-full bg-slate-200/90 dark:bg-black/40">
                      <Motion.div
                        initial={{ width: 0 }}
                        animate={{
                          width: `${Math.max((p.prob / max) * 100, p.prob > 0 ? 4 : 0)}%`,
                        }}
                        transition={{
                          ...spring.bar,
                          delay: 0.06 + i * 0.042,
                        }}
                        className="h-full rounded-full bg-gradient-to-r from-violet-600 via-indigo-500 to-sky-500 opacity-[calc(1-i*0.07)] shadow-[0_0_12px_rgba(99,102,241,0.35)] dark:from-violet-500 dark:via-indigo-400 dark:to-cyan-400 dark:shadow-[0_0_12px_rgba(139,92,246,0.45)]"
                      />
                    </div>
                  </Motion.li>
                );
              })}
            </AnimatePresence>
          </ul>
        </div>
      </div>
    </Motion.div>
  );
}
