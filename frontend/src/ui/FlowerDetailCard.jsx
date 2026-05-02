import { useMemo } from "react";
import { motion as Motion, AnimatePresence } from "framer-motion";
import { BookOpen } from "lucide-react";
import { useFlowerDetail } from "../hooks/useFlowerDetail";
import FlowerTabs from "./FlowerTabs";
import FlowerDetailSkeleton from "./FlowerDetailSkeleton";
import { spring } from "./motionPresets";

const sourceBadge = {
  cache: {
    label: "Cache (MongoDB)",
    className:
      "border-sky-300/70 bg-sky-500/12 text-sky-900 dark:border-sky-500/35 dark:bg-sky-500/12 dark:text-sky-100",
  },
  empty: {
    label: "—",
    className:
      "border-slate-300/70 bg-slate-500/12 text-slate-900 dark:border-slate-500/35 dark:bg-slate-500/12 dark:text-slate-100",
  },
  fallback: {
    label: "Lỗi",
    className:
      "border-amber-300/70 bg-amber-500/12 text-amber-950 dark:border-amber-500/35 dark:bg-amber-950/35 dark:text-amber-100",
  },
  mongodb: {
    label: "MongoDB",
    className:
      "border-teal-300/70 bg-teal-500/12 text-teal-950 dark:border-teal-500/35 dark:bg-teal-950/35 dark:text-teal-100",
  },
};

export default function FlowerDetailCard({
  flowerName,
  rankedAlternatives = [],
  onSelectFlower,
  mongoByLabel = {},
}) {
  const { status, flower, source, error } = useFlowerDetail(flowerName);

  const badge = sourceBadge[source] ?? sourceBadge.fallback;

  const pills = useMemo(
    () =>
      rankedAlternatives.slice(0, 3).map((p, i) => ({
        label: p.label,
        rank: i + 1,
        prob: p.prob,
        active: p.label === flowerName,
      })),
    [rankedAlternatives, flowerName],
  );

  if (!flowerName) return null;

  return (
    <section
      id="flower-detail"
      className="scroll-mt-28 space-y-3"
      aria-labelledby="flower-detail-heading"
    >
      <div className="flex flex-wrap items-center justify-center gap-2 text-center md:justify-between">
        <div className="flex items-center justify-center gap-2">
          <BookOpen className="h-4 w-4 text-violet-600 dark:text-violet-400" aria-hidden />
          <h3
            id="flower-detail-heading"
            className="text-xs font-bold uppercase tracking-[0.16em] text-slate-600 dark:text-slate-400"
          >
            Chi tiết loài hoa
          </h3>
        </div>
      </div>

      {pills.length > 1 && (
        <div className="flex flex-wrap justify-center gap-2">
          {pills.map((p) => {
            const displayLabel = mongoByLabel[p.label]?.common_name ?? p.label;
            return (
              <button
                key={p.label}
                type="button"
                onClick={() => onSelectFlower?.(p.label)}
                className={[
                  "rounded-full border px-4 py-2 text-xs font-semibold transition-colors sm:text-sm",
                  p.active
                    ? "border-violet-400/70 bg-gradient-to-r from-violet-500/18 to-sky-400/15 text-slate-900 shadow-md shadow-indigo-500/15 dark:border-violet-400/45 dark:text-white"
                    : "border-slate-200/90 bg-white/70 text-slate-600 hover:border-violet-300 hover:text-violet-700 dark:border-white/12 dark:bg-black/25 dark:text-slate-400 dark:hover:text-cyan-200",
                ].join(" ")}
              >
                #{p.rank}{" "}
                <span>{displayLabel}</span>
                <span className="ml-1 tabular-nums opacity-70">{(p.prob * 100).toFixed(1)}%</span>
              </button>
            );
          })}
        </div>
      )}

      <AnimatePresence mode="wait">
        {status === "loading" && <FlowerDetailSkeleton key="sk" />}
        {status === "error" && error && (
          <Motion.article
            key="err"
            initial={{ opacity: 0, y: 22 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 16 }}
            transition={spring.smooth}
            className="rounded-[22px] border border-amber-200/85 bg-white/70 p-6 shadow-[0_18px_60px_-28px_rgba(79,70,229,0.22)] backdrop-blur-xl dark:border-amber-500/25 dark:bg-white/[0.06] dark:shadow-[0_20px_70px_-28px_rgba(0,0,0,0.55)] sm:p-8"
          >
            <header className="mb-4 flex flex-col gap-3 border-b border-slate-200/70 pb-4 dark:border-white/10 md:flex-row md:items-start md:justify-between">
              <div className="min-w-0 text-center md:text-left">
                <p className="text-[11px] font-bold uppercase tracking-[0.14em] text-violet-600 dark:text-cyan-300/85">
                  Chi tiết loài hoa
                </p>
                <h4 className="mt-1 text-xl font-semibold capitalize tracking-tight text-slate-900 dark:text-white">
                  {flowerName}
                </h4>
              </div>
              <div className="flex flex-wrap justify-center gap-2 md:justify-end">
                <span className={`rounded-full border px-3 py-1 text-[11px] font-semibold ${badge.className}`}>
                  {badge.label}
                </span>
              </div>
            </header>
            <p className="text-center text-sm leading-relaxed text-amber-950 dark:text-amber-100 md:text-left">
              {error}
            </p>
          </Motion.article>
        )}
        {status === "not_found" && (
          <Motion.article
            key="nf"
            initial={{ opacity: 0, y: 22 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 16 }}
            transition={spring.smooth}
            className="rounded-[22px] border border-slate-200/85 bg-white/70 p-6 shadow-[0_18px_60px_-28px_rgba(79,70,229,0.22)] backdrop-blur-xl dark:border-white/[0.1] dark:bg-white/[0.06] dark:shadow-[0_20px_70px_-28px_rgba(0,0,0,0.55)] sm:p-8"
          >
            <header className="mb-4 flex flex-col gap-3 border-b border-slate-200/70 pb-4 dark:border-white/10 md:flex-row md:items-start md:justify-between">
              <div className="min-w-0 text-center md:text-left">
                <p className="text-[11px] font-bold uppercase tracking-[0.14em] text-violet-600 dark:text-cyan-300/85">
                  Chi tiết loài hoa
                </p>
                <h4 className="mt-1 text-xl font-semibold capitalize tracking-tight text-slate-900 dark:text-white">
                  {flowerName}
                </h4>
              </div>
              <div className="flex flex-wrap justify-center gap-2 md:justify-end">
                <span className={`rounded-full border px-3 py-1 text-[11px] font-semibold ${badge.className}`}>
                  {badge.label}
                </span>
              </div>
            </header>
            <p className="text-center text-sm leading-relaxed text-slate-700 dark:text-slate-300 md:text-left">
              Hiện chưa có dữ liệu về loài hoa này
            </p>
          </Motion.article>
        )}
        {status === "success" && flower && (
          <Motion.article
            key={flower.common_name + flowerName}
            initial={{ opacity: 0, y: 22 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 16 }}
            transition={spring.smooth}
            className="rounded-[22px] border border-slate-200/85 bg-white/70 p-6 shadow-[0_18px_60px_-28px_rgba(79,70,229,0.22)] backdrop-blur-xl dark:border-white/[0.1] dark:bg-white/[0.06] dark:shadow-[0_20px_70px_-28px_rgba(0,0,0,0.55)] sm:p-8"
          >
            <header className="mb-6 flex flex-col gap-3 border-b border-slate-200/70 pb-5 dark:border-white/10 md:flex-row md:items-start md:justify-between">
              <div className="min-w-0 text-center md:text-left">
                <p className="text-[11px] font-bold uppercase tracking-[0.14em] text-violet-600 dark:text-cyan-300/85">
                  Hồ sơ chi tiết
                </p>
                <h4 className="mt-1 capitalize text-2xl font-bold tracking-tight text-slate-900 dark:text-white">
                  {flower.common_name || flowerName}
                </h4>
                {flower.scientific_name && (
                  <p className="mt-1 font-serif text-sm italic text-slate-600 dark:text-slate-400">
                    {flower.scientific_name}
                  </p>
                )}
              </div>
              <div className="flex flex-wrap justify-center gap-2 md:justify-end">
                <span className={`rounded-full border px-3 py-1 text-[11px] font-semibold ${badge.className}`}>
                  {badge.label}
                </span>
              </div>
            </header>

            <FlowerTabs key={flowerName} flower={flower} />
          </Motion.article>
        )}
      </AnimatePresence>
    </section>
  );
}
