import { useEffect, useId, useMemo, useRef, useState } from "react";
import { motion as Motion, AnimatePresence } from "framer-motion";
import { Globe2, Info, MapPin } from "lucide-react";
import {
  REGION_THEME,
  REGION_GLOW_RGB,
  REGION_GRADIENT_STOPS,
  REGION_INACTIVE_GRADIENT_STOPS,
  SVG_REGION_DEFS,
  resolveDistributionEntry,
} from "../data/flowerDistributionMock";
import { spring } from "./motionPresets";

export default function FlowerDistributionMap({ flowerLabel, mongoCommonName }) {
  const fid = useId().replace(/:/g, "");
  const wrapRef = useRef(null);

  const commonName = mongoCommonName?.trim() ? mongoCommonName.trim() : null;

  const entry = useMemo(
    () => resolveDistributionEntry(commonName, flowerLabel),
    [commonName, flowerLabel],
  );

  const activeLabels = useMemo(() => new Set(entry?.regions ?? []), [entry]);

  const [hoveredRegion, setHoveredRegion] = useState(null);
  const [pinnedRegion, setPinnedRegion] = useState(null);
  const [tooltipPos, setTooltipPos] = useState({ x: 120, y: 80 });

  const displayTooltipRegion = pinnedRegion ?? hoveredRegion;

  useEffect(() => {
    setPinnedRegion(null);
    setHoveredRegion(null);
  }, [flowerLabel, entry?.flowerKey]);

  const distributionLine = entry?.regions?.length ? entry.regions.join(", ") : "";

  const showTooltip =
    Boolean(displayTooltipRegion) &&
    activeLabels.has(displayTooltipRegion) &&
    entry &&
    distributionLine;

  function updateTooltipFromEvent(clientX, clientY) {
    const wrap = wrapRef.current;
    if (!wrap) return;
    const r = wrap.getBoundingClientRect();
    setTooltipPos({
      x: clientX - r.left,
      y: clientY - r.top,
    });
  }

  return (
    <section
      id="flower-distribution"
      className="scroll-mt-28 space-y-4 pt-4"
      aria-labelledby="flower-distribution-heading"
    >
      <div className="flex flex-wrap items-start gap-3">
        <Globe2 className="mt-0.5 h-5 w-5 shrink-0 text-sky-600 dark:text-cyan-400" aria-hidden />
        <div className="min-w-0 flex-1">
          <h3
            id="flower-distribution-heading"
            className="text-xs font-bold uppercase tracking-[0.16em] text-slate-600 dark:text-slate-400"
          >
            Phân bố phổ biến
          </h3>
          <p className="mt-1 text-[11px] leading-relaxed text-slate-500 dark:text-slate-500">
            Bản đồ minh họa — gradient &amp; halos động theo khu vực được chọn.
          </p>
        </div>
      </div>

      <Motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={spring.smooth}
        className={[
          "relative overflow-hidden rounded-2xl border border-slate-200/85 bg-gradient-to-br from-white/78 via-sky-50/45 to-violet-50/38 p-4 shadow-[0_22px_60px_-26px_rgba(79,70,229,0.42)] backdrop-blur-xl dark:border-white/[0.12] dark:from-white/[0.08] dark:via-slate-950/45 dark:to-indigo-950/4 dark:shadow-[0_26px_72px_-28px_rgba(0,0,0,0.72)] sm:p-5",
        ].join(" ")}
      >
        {/* Aurora mesh */}
        <Motion.div
          aria-hidden
          className="pointer-events-none absolute -left-1/2 -top-1/2 h-[140%] w-[140%] rounded-full opacity-[0.35] blur-3xl dark:opacity-[0.22]"
          animate={{ rotate: [0, 360] }}
          transition={{ duration: 52, repeat: Infinity, ease: "linear" }}
          style={{
            background:
              "conic-gradient(from 210deg at 50% 50%, rgba(139,92,246,0.35), rgba(56,189,248,0.28), rgba(16,185,129,0.25), rgba(244,114,182,0.2), rgba(139,92,246,0.35))",
          }}
        />
        <Motion.div
          aria-hidden
          className="pointer-events-none absolute -bottom-24 right-[-20%] h-72 w-72 rounded-full opacity-30 blur-[64px] dark:opacity-[0.18]"
          animate={{ scale: [1, 1.12, 1], opacity: [0.22, 0.38, 0.22] }}
          transition={{ duration: 7.5, repeat: Infinity, ease: "easeInOut" }}
          style={{
            background:
              "radial-gradient(circle at center, rgba(34,211,238,0.45), transparent 62%), radial-gradient(circle at 30% 70%, rgba(167,139,250,0.35), transparent 58%)",
          }}
        />

        <div
          aria-hidden
          className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_25%_15%,rgba(56,189,248,0.14),transparent_52%),radial-gradient(ellipse_at_85%_75%,rgba(139,92,246,0.14),transparent_48%)] dark:bg-[radial-gradient(ellipse_at_25%_15%,rgba(34,211,238,0.09),transparent_52%),radial-gradient(ellipse_at_85%_75%,rgba(167,139,250,0.1),transparent_48%)]"
        />

        {!flowerLabel ? (
          <div className="relative flex min-h-[220px] flex-col items-center justify-center gap-3 rounded-xl border border-dashed border-slate-300/80 bg-white/40 px-6 py-10 text-center dark:border-white/15 dark:bg-white/[0.04]">
            <MapPin className="h-10 w-10 text-slate-400 dark:text-slate-500" aria-hidden />
            <p className="max-w-xs text-sm font-medium text-slate-700 dark:text-slate-300">
              Chạy Predict hoặc chọn loài ở phần chi tiết để xem phân bố minh họa.
            </p>
          </div>
        ) : !entry ? (
          <div className="relative flex min-h-[200px] flex-col items-center justify-center gap-2 rounded-xl border border-dashed border-amber-300/60 bg-amber-500/[0.06] px-6 py-8 text-center dark:border-amber-500/25 dark:bg-amber-950/15">
            <Globe2 className="h-9 w-9 text-amber-600 dark:text-amber-400" aria-hidden />
            <p className="text-sm font-semibold text-slate-800 dark:text-slate-100">
              Chưa có bản đồ mẫu cho{" "}
              <span className="text-violet-700 dark:text-violet-300">
                {commonName || flowerLabel}
              </span>
            </p>
            <p className="max-w-sm text-xs text-slate-600 dark:text-slate-400">
              Thử loài trong thư viện demo (hoa hồng, lan, hướng dương, tulip, cúc…) hoặc mở chi tiết để đọc sinh thái đầy đủ.
            </p>
          </div>
        ) : (
          <>
            <div className="relative mb-4 flex flex-col gap-2 sm:flex-row sm:items-start sm:justify-between">
              <div>
                <p className="text-[10px] font-bold uppercase tracking-wider text-slate-500 dark:text-slate-500">
                  Đang xem
                </p>
                <Motion.p
                  key={entry.flowerKey}
                  initial={{ opacity: 0, x: -8 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={spring.soft}
                  className="text-lg font-bold text-slate-900 dark:text-white"
                >
                  {entry.flowerKey}
                </Motion.p>
                <p className="mt-1 flex flex-wrap items-center gap-1 text-xs text-slate-600 dark:text-slate-400">
                  <Info className="h-3.5 w-3.5 shrink-0 text-violet-500" aria-hidden />
                  <span>
                    Phân bố:{" "}
                    <span className="font-semibold text-slate-800 dark:text-slate-200">
                      {distributionLine}
                    </span>
                  </span>
                </p>
              </div>
            </div>

            <div ref={wrapRef} className="relative mx-auto max-w-full touch-manipulation">
              <Motion.div
                aria-hidden
                className="pointer-events-none absolute inset-2 rounded-[22px] opacity-70 blur-sm dark:opacity-40"
                animate={{
                  boxShadow: [
                    "inset 0 0 48px rgba(139,92,246,0.12)",
                    "inset 0 0 64px rgba(34,211,238,0.14)",
                    "inset 0 0 48px rgba(139,92,246,0.12)",
                  ],
                }}
                transition={{ duration: 6, repeat: Infinity, ease: "easeInOut" }}
              />

              <Motion.svg
                initial={{ opacity: 0, scale: 0.97 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ ...spring.smooth, delay: 0.05 }}
                viewBox="0 0 900 420"
                className="relative z-[1] h-auto max-h-[min(52vw,320px)] w-full select-none drop-shadow-[0_12px_40px_-16px_rgba(79,70,229,0.35)]"
                role="img"
                aria-label={`Bản đồ phân bố ${entry.flowerKey}`}
              >
                <defs>
                  <linearGradient id={`ocean-${fid}`} x1="8%" y1="6%" x2="92%" y2="94%">
                    <stop offset="0%" stopColor="#e0f2fe" stopOpacity="0.55">
                      <animate
                        attributeName="stop-opacity"
                        values="0.42;0.62;0.42"
                        dur="6s"
                        repeatCount="indefinite"
                      />
                    </stop>
                    <stop offset="48%" stopColor="#bfdbfe" stopOpacity="0.28">
                      <animate
                        attributeName="stop-opacity"
                        values="0.2;0.38;0.2"
                        dur="7s"
                        repeatCount="indefinite"
                      />
                    </stop>
                    <stop offset="100%" stopColor="#94a3b8" stopOpacity="0.22">
                      <animate
                        attributeName="stop-opacity"
                        values="0.15;0.3;0.15"
                        dur="8s"
                        repeatCount="indefinite"
                      />
                    </stop>
                  </linearGradient>

                  <linearGradient id={`vin-${fid}`} x1="100%" y1="0%" x2="0%" y2="100%">
                    <stop offset="0%" stopColor="#ffffff" stopOpacity="0.14" />
                    <stop offset="40%" stopColor="#ffffff" stopOpacity="0.03" />
                    <stop offset="100%" stopColor="#ffffff" stopOpacity="0.18" />
                  </linearGradient>

                  <linearGradient id={`inactive-${fid}`} x1="20%" y1="0%" x2="80%" y2="100%">
                    {REGION_INACTIVE_GRADIENT_STOPS.map((s, i) => (
                      <stop key={i} offset={s.offset} stopColor={s.color} stopOpacity={s.opacity} />
                    ))}
                  </linearGradient>

                  {SVG_REGION_DEFS.map(({ id, label }) => {
                    const stops = REGION_GRADIENT_STOPS[label];
                    if (!stops) return null;
                    return (
                      <linearGradient key={`lg-${id}`} id={`active-${fid}-${id}`} x1="10%" y1="5%" x2="95%" y2="92%">
                        {stops.map((s, si) => (
                          <stop key={si} offset={s.offset} stopColor={s.color} stopOpacity={s.opacity}>
                            <animate
                              attributeName="stop-opacity"
                              values={`${s.opacity * 0.82};${Math.min(0.99, s.opacity * 1.06)};${s.opacity * 0.82}`}
                              dur={`${3.2 + si * 0.45}s`}
                              repeatCount="indefinite"
                            />
                          </stop>
                        ))}
                      </linearGradient>
                    );
                  })}

                  <filter id={`bloom-${fid}`} x="-60%" y="-60%" width="220%" height="220%">
                    <feGaussianBlur stdDeviation="14" result="b" />
                    <feGaussianBlur in="SourceGraphic" stdDeviation="3" result="s" />
                    <feMerge>
                      <feMergeNode in="b" />
                      <feMergeNode in="s" />
                    </feMerge>
                  </filter>
                </defs>

                <rect width="900" height="420" rx="26" fill={`url(#ocean-${fid})`} opacity={0.92} />

                <rect
                  width="900"
                  height="420"
                  rx="26"
                  fill={`url(#vin-${fid})`}
                  className="pointer-events-none mix-blend-overlay"
                  opacity={0.85}
                />

                <rect
                  width="900"
                  height="420"
                  rx="26"
                  fill="none"
                  stroke="rgba(255,255,255,0.35)"
                  strokeWidth="1.25"
                  className="dark:stroke-white/15"
                />

                {SVG_REGION_DEFS.map(({ id, label, path }) => {
                  const active = activeLabels.has(label);
                  const isHover = hoveredRegion === label || pinnedRegion === label;
                  const rgb = REGION_GLOW_RGB[label];

                  const fillUrl = active ? `url(#active-${fid}-${id})` : `url(#inactive-${fid})`;

                  return (
                    <Motion.g
                      key={id}
                      style={{ transformOrigin: "450px 210px", transformBox: "fill-box" }}
                      initial={false}
                      animate={{
                        scale: active && isHover ? 1.058 : active ? 1.03 : 1,
                      }}
                      transition={{
                        scale: { type: "spring", stiffness: 420, damping: 28 },
                      }}
                    >
                      {active && rgb ? (
                        <Motion.path
                          d={path}
                          fill="none"
                          stroke={`rgba(${rgb}, 0.95)`}
                          strokeWidth={isHover ? 18 : 13}
                          strokeLinejoin="round"
                          strokeLinecap="round"
                          opacity={0.42}
                          pointerEvents="none"
                          filter={`url(#bloom-${fid})`}
                          animate={{
                            opacity: [0.32, 0.52, 0.36, 0.5, 0.32],
                          }}
                          transition={{
                            duration: 3.6,
                            repeat: Infinity,
                            ease: "easeInOut",
                          }}
                        />
                      ) : null}

                      <Motion.path
                        d={path}
                        data-region={label}
                        fill={fillUrl}
                        stroke={
                          active
                            ? isHover
                              ? "rgba(255,255,255,0.95)"
                              : "rgba(255,255,255,0.72)"
                            : "rgba(255,255,255,0.22)"
                        }
                        strokeWidth={active ? (isHover ? 2.15 : 1.65) : 1.15}
                        className="cursor-pointer outline-none"
                        initial={false}
                        animate={{
                          opacity: active ? [0.88, 1, 0.92, 0.98, 0.88] : [0.42, 0.5, 0.42],
                        }}
                        transition={{
                          opacity: {
                            duration: active ? 3.4 : 5,
                            repeat: Infinity,
                            ease: "easeInOut",
                          },
                        }}
                        onMouseEnter={() => {
                          if (!active) return;
                          setHoveredRegion(label);
                        }}
                        onMouseLeave={() => setHoveredRegion(null)}
                        onMouseMove={(e) => {
                          if (!active) return;
                          updateTooltipFromEvent(e.clientX, e.clientY);
                        }}
                        onClick={(e) => {
                          if (!active) return;
                          updateTooltipFromEvent(e.clientX, e.clientY);
                          setPinnedRegion((p) => (p === label ? null : label));
                        }}
                      />
                    </Motion.g>
                  );
                })}
              </Motion.svg>

              <AnimatePresence>
                {showTooltip ? (
                  <Motion.div
                    role="tooltip"
                    initial={{ opacity: 0, scale: 0.92, y: 10 }}
                    animate={{ opacity: 1, scale: 1, y: 0 }}
                    exit={{ opacity: 0, scale: 0.95, y: 8 }}
                    transition={spring.soft}
                    style={{
                      left: Math.min(
                        Math.max(tooltipPos.x + 10, 10),
                        wrapRef.current ? wrapRef.current.clientWidth - 270 : 10,
                      ),
                      top: Math.min(
                        Math.max(tooltipPos.y + 8, 8),
                        wrapRef.current ? wrapRef.current.clientHeight - 120 : 8,
                      ),
                    }}
                    className="pointer-events-none absolute z-10 max-w-[min(calc(100%-20px),288px)] rounded-xl border border-white/55 bg-gradient-to-br from-slate-900/92 via-violet-950/88 to-slate-950/92 px-3 py-2.5 text-[11px] leading-snug text-white shadow-[0_20px_50px_-12px_rgba(139,92,246,0.45),0_0_40px_-8px_rgba(34,211,238,0.25)] backdrop-blur-xl dark:border-white/18 dark:from-slate-950/95 dark:via-indigo-950/92 dark:to-slate-950/95"
                  >
                    <p className="bg-gradient-to-r from-emerald-200 via-cyan-200 to-violet-200 bg-clip-text font-bold text-transparent">
                      {displayTooltipRegion}
                    </p>
                    <p className="mt-1 text-white/92">Phân bố: {distributionLine}</p>
                    <p className="mt-1.5 border-t border-white/18 pt-1.5 text-[10px] leading-relaxed text-white/82">
                      {entry.blurb}
                    </p>
                  </Motion.div>
                ) : null}
              </AnimatePresence>
            </div>

            <div className="relative mt-5 space-y-2 border-t border-slate-200/70 pt-4 dark:border-white/10">
              <p className="text-[10px] font-bold uppercase tracking-[0.14em] text-slate-500 dark:text-slate-500">
                Chú thích màu vùng
              </p>
              <div className="flex flex-wrap gap-2">
                {Object.entries(REGION_THEME).map(([name, th]) => (
                  <Motion.span
                    key={name}
                    whileHover={{ scale: 1.04, y: -2 }}
                    transition={spring.snappy}
                    className={[
                      "inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 text-[10px] font-semibold shadow-sm",
                      th.legendClass,
                    ].join(" ")}
                  >
                    <span className={["h-2.5 w-2.5 shrink-0 rounded-full", th.dotClass].join(" ")} />
                    {name}
                  </Motion.span>
                ))}
              </div>
              <p className="text-[10px] text-slate-500 dark:text-slate-500">
                Hover hoặc chạm vùng gradient để xem tooltip — halo động báo khu vực khớp dữ liệu mẫu.
              </p>
            </div>

            <Motion.p
              key={entry.flowerKey}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={spring.soft}
              className="relative mt-3 line-clamp-3 rounded-xl border border-violet-300/45 bg-gradient-to-r from-violet-500/[0.09] via-white/40 to-cyan-500/[0.08] px-3 py-2 text-[11px] leading-relaxed text-slate-700 shadow-inner shadow-violet-500/10 dark:border-violet-500/28 dark:from-violet-950/35 dark:via-slate-950/40 dark:to-cyan-950/25 dark:text-slate-200 dark:shadow-none"
            >
              {entry.blurb}
            </Motion.p>
          </>
        )}
      </Motion.div>
    </section>
  );
}
