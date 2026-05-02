import { useMemo, useState } from "react";
import { motion as Motion } from "framer-motion";
import {
  CloudSun,
  Droplets,
  Flower2,
  Gauge,
  Globe2,
  Heart,
  Layers,
  Palette,
  Scale,
  Sparkles,
  Sun,
  Trees,
} from "lucide-react";
import { spring } from "./motionPresets";

function truncate(str, max) {
  if (!str) return "";
  const t = str.trim();
  if (t.length <= max) return t;
  return `${t.slice(0, max - 1)}…`;
}

/** @typedef {{ keys: string[], label: string, dot: string, chipClass: string }} ColorSpec */
/** @type {ColorSpec[]} */
const COLOR_SPECS = [
  {
    keys: ["đỏ"],
    label: "Đỏ",
    dot: "bg-rose-500 shadow-[0_0_8px_rgba(244,63,94,0.65)]",
    chipClass:
      "border-rose-300/70 bg-rose-500/15 text-rose-900 dark:border-rose-500/35 dark:bg-rose-950/35 dark:text-rose-100",
  },
  {
    keys: ["hồng"],
    label: "Hồng",
    dot: "bg-pink-400 shadow-[0_0_8px_rgba(244,114,182,0.55)]",
    chipClass:
      "border-pink-300/70 bg-pink-500/12 text-pink-950 dark:border-pink-500/35 dark:bg-pink-950/30 dark:text-pink-100",
  },
  {
    keys: ["vàng"],
    label: "Vàng",
    dot: "bg-amber-400 shadow-[0_0_8px_rgba(251,191,36,0.55)]",
    chipClass:
      "border-amber-300/70 bg-amber-500/12 text-amber-950 dark:border-amber-500/35 dark:bg-amber-950/35 dark:text-amber-100",
  },
  {
    keys: ["trắng"],
    label: "Trắng",
    dot: "bg-slate-100 ring-1 ring-slate-300/80 dark:bg-slate-600 dark:ring-slate-500",
    chipClass:
      "border-slate-300/80 bg-white/90 text-slate-800 dark:border-white/15 dark:bg-white/10 dark:text-slate-100",
  },
  {
    keys: ["tím"],
    label: "Tím",
    dot: "bg-violet-500 shadow-[0_0_8px_rgba(139,92,246,0.55)]",
    chipClass:
      "border-violet-300/70 bg-violet-500/12 text-violet-950 dark:border-violet-500/35 dark:bg-violet-950/35 dark:text-violet-100",
  },
  {
    keys: ["lam"],
    label: "Lam",
    dot: "bg-sky-500 shadow-[0_0_8px_rgba(14,165,233,0.5)]",
    chipClass:
      "border-sky-300/70 bg-sky-500/12 text-sky-950 dark:border-sky-500/35 dark:bg-sky-950/35 dark:text-sky-100",
  },
  {
    keys: ["xanh"],
    label: "Xanh lá",
    dot: "bg-emerald-500 shadow-[0_0_8px_rgba(16,185,129,0.45)]",
    chipClass:
      "border-emerald-300/70 bg-emerald-500/12 text-emerald-950 dark:border-emerald-500/35 dark:bg-emerald-950/35 dark:text-emerald-100",
  },
  {
    keys: ["cam"],
    label: "Cam",
    dot: "bg-orange-500 shadow-[0_0_8px_rgba(249,115,22,0.5)]",
    chipClass:
      "border-orange-300/70 bg-orange-500/12 text-orange-950 dark:border-orange-500/35 dark:bg-orange-950/35 dark:text-orange-100",
  },
];

function detectColorSpecs(...textParts) {
  const blob = textParts.filter(Boolean).join(" ").toLowerCase();
  const seen = new Set();
  const out = [];
  for (const spec of COLOR_SPECS) {
    if (spec.keys.some((k) => blob.includes(k)) && !seen.has(spec.label)) {
      seen.add(spec.label);
      out.push(spec);
    }
  }
  return out;
}

/** @param {string} text */
function habitatMicroTags(text) {
  if (!text?.trim()) return [];
  const chunks = text
    .split(/\s*[.;]\s+|(?=\s*[—–-]\s)|\n+/u)
    .flatMap((s) => s.split(/\s*,\s*/u))
    .map((s) => s.replace(/^[—–-\s]+/, "").trim())
    .filter((s) => s.length >= 4 && s.length <= 52);
  const uniq = [...new Set(chunks)];
  return uniq.slice(0, 4).map((s) => truncate(s, 40));
}

/** @param {{ watering?: string, sunlight?: string, soil?: string }} care */
function careVisualTags(care) {
  /** @type {{ Icon: typeof Sun; label: string; cls: string }[]} */
  const tags = [];
  const sun = (care?.sunlight ?? "").toLowerCase();
  const water = (care?.watering ?? "").toLowerCase();
  const soil = (care?.soil ?? "").toLowerCase();

  if (sun) {
    if (sun.includes("trực tiếp") || sun.includes("nắng đầy") || sun.includes("đầy đủ"))
      tags.push({
        Icon: Sun,
        label: "Nắng trực tiếp",
        cls: "border-amber-300/75 bg-amber-500/14 text-amber-950 dark:border-amber-500/35 dark:bg-amber-950/25 dark:text-amber-100",
      });
    else if (sun.includes("gián tiếp") || sun.includes("trong nhà") || sun.includes("che"))
      tags.push({
        Icon: CloudSun,
        label: "Sáng vừa / gián tiếp",
        cls: "border-sky-300/75 bg-sky-500/12 text-sky-950 dark:border-sky-500/35 dark:bg-sky-950/25 dark:text-sky-100",
      });
    else
      tags.push({
        Icon: Sun,
        label: "Ánh sáng",
        cls: "border-yellow-300/75 bg-yellow-500/12 text-yellow-950 dark:border-yellow-500/30 dark:bg-yellow-950/25 dark:text-yellow-100",
      });
  }

  if (water) {
    if (water.includes("khô") || water.includes("hạn") || water.includes("ráo"))
      tags.push({
        Icon: Droplets,
        label: "Ít tưới / ráo",
        cls: "border-cyan-300/75 bg-cyan-500/12 text-cyan-950 dark:border-cyan-500/35 dark:bg-cyan-950/25 dark:text-cyan-100",
      });
    else if (water.includes("ẩm") || water.includes("đều") || water.includes("tưới"))
      tags.push({
        Icon: Droplets,
        label: "Giữ ẩm đều",
        cls: "border-blue-300/75 bg-blue-500/12 text-blue-950 dark:border-blue-500/35 dark:bg-blue-950/25 dark:text-blue-100",
      });
    else
      tags.push({
        Icon: Droplets,
        label: "Nước",
        cls: "border-teal-300/75 bg-teal-500/12 text-teal-950 dark:border-teal-500/35 dark:bg-teal-950/25 dark:text-teal-100",
      });
  }

  if (soil) {
    if (soil.includes("thoát") || soil.includes("cát") || soil.includes("giá thể"))
      tags.push({
        Icon: Layers,
        label: "Đất thoát nước",
        cls: "border-stone-300/75 bg-stone-500/12 text-stone-900 dark:border-stone-500/35 dark:bg-stone-900/35 dark:text-stone-100",
      });
    else if (soil.includes("mùn") || soil.includes("giàu"))
      tags.push({
        Icon: Layers,
        label: "Đất giàu dinh dưỡng",
        cls: "border-lime-300/75 bg-lime-500/12 text-lime-950 dark:border-lime-500/35 dark:bg-lime-950/25 dark:text-lime-100",
      });
    else
      tags.push({
        Icon: Layers,
        label: "Đất / giá thể",
        cls: "border-neutral-300/75 bg-neutral-500/12 text-neutral-900 dark:border-neutral-500/35 dark:bg-neutral-900/35 dark:text-neutral-100",
      });
  }

  return tags.slice(0, 3);
}

function meaningMicro(meaning) {
  if (!meaning?.trim()) return null;
  const one = meaning.split(/[.!?]| — | – /u)[0]?.trim();
  return truncate(one || meaning, 72);
}

function ChipRow({ title, icon: TitleIcon, children }) {
  return (
    <div className="space-y-1.5">
      <div className="flex items-center gap-1 text-[9px] font-bold uppercase tracking-[0.14em] text-slate-500 dark:text-slate-500">
        {TitleIcon ? <TitleIcon className="h-3 w-3 text-violet-500 dark:text-violet-400" aria-hidden /> : null}
        {title}
      </div>
      <div className="flex flex-wrap gap-1">{children}</div>
    </div>
  );
}

export default function FlowerComparisonSection({
  predictions = [],
  previewUrl,
  onSelectFlower,
  mongoByLabel = {},
}) {
  const [detailed, setDetailed] = useState(false);

  const top3 = useMemo(() => predictions.slice(0, 3), [predictions]);

  const maxProb = top3[0]?.prob ?? 1;

  if (top3.length < 2) return null;

  return (
    <section
      id="flower-comparison"
      className="scroll-mt-28 space-y-4 pt-2"
      aria-labelledby="flower-comparison-heading"
    >
      <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div className="flex items-center gap-2">
          <Scale className="h-5 w-5 shrink-0 text-violet-600 dark:text-violet-400" aria-hidden />
          <div>
            <h3
              id="flower-comparison-heading"
              className="text-xs font-bold uppercase tracking-[0.16em] text-slate-600 dark:text-slate-400"
            >
              So sánh top&nbsp;{top3.length}
            </h3>
            <p className="text-[11px] text-slate-500 dark:text-slate-500">
              Tag &amp; màu — nhìn nhanh khác biệt; mở chi tiết để đọc đầy đủ.
            </p>
          </div>
        </div>

        <label className="flex cursor-pointer items-center gap-2 self-start rounded-xl border border-slate-200/90 bg-white/70 px-3 py-2 text-xs font-semibold text-slate-700 backdrop-blur-md dark:border-white/12 dark:bg-black/25 dark:text-slate-200 sm:self-auto">
          <input
            type="checkbox"
            checked={detailed}
            onChange={(e) => setDetailed(e.target.checked)}
            className="h-3.5 w-3.5 rounded border-violet-400 text-violet-600 focus:ring-violet-500"
          />
          Thêm gợi ý chữ
        </label>
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-3">
        {top3.map((p, i) => {
          const rec = mongoByLabel[p.label];
          const flowerNameVi = rec?.common_name ?? p.label;
          const sci = rec?.scientific_name ?? truncate(p.label, 36);
          const desc = rec?.description ?? "";
          const habitat = rec?.habitat ?? "";
          const pct = (p.prob * 100).toFixed(1);
          const isTop = i === 0;
          const badgeLabel = isTop ? "Kết quả chính" : "Gần giống";

          const colorSpecs = detectColorSpecs(desc, rec?.meaning ?? "");
          const habitatTags = habitatMicroTags(habitat);
          const careTags = careVisualTags(rec?.care);
          const meaningShort = meaningMicro(rec?.meaning ?? "");

          return (
            <Motion.article
              key={`${p.label}-${i}`}
              layout
              initial={{ opacity: 0, y: 18, scale: 0.96 }}
              animate={{
                opacity: 1,
                y: 0,
                scale: isTop ? 1.02 : 1,
              }}
              transition={{ ...spring.soft, delay: i * 0.07 }}
              whileHover={{
                y: -6,
                scale: isTop ? 1.03 : 1.02,
                transition: spring.snappy,
              }}
              className={[
                "relative flex flex-col overflow-hidden rounded-2xl border bg-white/70 text-left shadow-[0_14px_44px_-26px_rgba(79,70,229,0.35)] backdrop-blur-xl transition-shadow duration-300 hover:shadow-[0_22px_50px_-22px_rgba(79,70,229,0.42)] dark:bg-white/[0.06] dark:shadow-[0_18px_56px_-28px_rgba(0,0,0,0.6)] dark:hover:shadow-[0_24px_60px_-24px_rgba(129,140,248,0.2)]",
                isTop
                  ? "border-violet-400/55 ring-2 ring-violet-400/35 dark:border-violet-500/40 dark:ring-violet-500/25"
                  : "border-slate-200/85 dark:border-white/[0.1]",
              ].join(" ")}
            >
              <button
                type="button"
                onClick={() => {
                  onSelectFlower?.(p.label);
                  requestAnimationFrame(() => {
                    document
                      .getElementById("flower-detail")
                      ?.scrollIntoView({ behavior: "smooth", block: "start" });
                  });
                }}
                className="flex flex-1 flex-col text-left outline-none focus-visible:ring-2 focus-visible:ring-violet-400/70 focus-visible:ring-offset-2 ring-offset-white dark:ring-offset-slate-950"
              >
                <div
                  className={[
                    "flex items-start gap-2 px-3 pt-3",
                    isTop
                      ? "bg-gradient-to-r from-violet-500/15 via-transparent to-sky-500/10"
                      : "",
                  ].join(" ")}
                >
                  <span
                    className={[
                      "inline-flex shrink-0 items-center gap-1 rounded-full border px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-wider",
                      isTop
                        ? "border-violet-400/50 bg-violet-500/15 text-violet-900 dark:border-violet-400/35 dark:bg-violet-500/12 dark:text-violet-100"
                        : "border-slate-200/90 bg-white/80 text-slate-600 dark:border-white/12 dark:bg-black/30 dark:text-slate-400",
                    ].join(" ")}
                  >
                    {isTop ? (
                      <Sparkles className="h-3 w-3" aria-hidden />
                    ) : (
                      <Flower2 className="h-3 w-3 opacity-70" aria-hidden />
                    )}
                    {badgeLabel}
                  </span>
                  <span className="ml-auto inline-flex items-center gap-0.5 rounded-full bg-slate-900/08 px-2 py-0.5 text-[10px] font-bold tabular-nums text-slate-600 dark:bg-white/10 dark:text-slate-300">
                    #{i + 1}
                  </span>
                </div>

                {previewUrl ? (
                  <div className="relative mx-3 mt-2 aspect-square overflow-hidden rounded-xl border border-slate-200/80 bg-slate-100 dark:border-white/10 dark:bg-black/30">
                    <img
                      src={previewUrl}
                      alt=""
                      className="h-full w-full object-cover"
                    />
                    <span className="absolute left-2 top-2 flex items-center gap-1 rounded-full bg-black/55 px-2 py-0.5 text-[10px] font-bold tabular-nums text-white backdrop-blur-sm">
                      <Gauge className="h-3 w-3 text-emerald-300" aria-hidden />
                      {pct}%
                    </span>
                    {colorSpecs.length > 0 && (
                      <div className="absolute bottom-2 left-2 flex gap-1 rounded-full bg-black/45 px-2 py-1 backdrop-blur-md">
                        {colorSpecs.map((c) => (
                          <span
                            key={c.label}
                            title={c.label}
                            className={["h-3 w-3 rounded-full ring-2 ring-white/35", c.dot].join(" ")}
                          />
                        ))}
                      </div>
                    )}
                  </div>
                ) : null}

                <div className="flex flex-1 flex-col gap-3 p-4">
                  <div>
                    <p className="line-clamp-2 text-lg font-bold leading-snug text-slate-900 dark:text-white">
                      {flowerNameVi}
                    </p>
                    <p className="mt-1 line-clamp-2 font-serif text-xs italic text-slate-600 dark:text-slate-400">
                      {sci}
                    </p>
                  </div>

                  <div className="space-y-1.5">
                    <div className="flex items-center justify-between text-[10px] font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-500">
                      <span>Độ tin cậy</span>
                      <span className="tabular-nums text-violet-700 dark:text-violet-300">{pct}%</span>
                    </div>
                    <div className="h-2 overflow-hidden rounded-full bg-slate-200/90 dark:bg-black/40">
                      <Motion.div
                        initial={{ width: 0 }}
                        animate={{
                          width: `${Math.max((p.prob / maxProb) * 100, p.prob > 0 ? 5 : 0)}%`,
                        }}
                        transition={{ ...spring.bar, delay: 0.08 + i * 0.06 }}
                        className="h-full rounded-full bg-gradient-to-r from-violet-600 via-indigo-500 to-sky-500 opacity-[calc(1-i*0.08)] dark:from-violet-500 dark:via-indigo-400 dark:to-cyan-400"
                      />
                    </div>
                  </div>

                  <ChipRow title="Sắc & đặc điểm" icon={Palette}>
                    {colorSpecs.length ? (
                      colorSpecs.map((c) => (
                        <span
                          key={c.label}
                          className={[
                            "inline-flex items-center gap-1 rounded-full border px-2 py-0.5 text-[10px] font-semibold",
                            c.chipClass,
                          ].join(" ")}
                        >
                          <span className={["h-2 w-2 shrink-0 rounded-full", c.dot].join(" ")} />
                          {c.label}
                        </span>
                      ))
                    ) : (
                      <span className="inline-flex items-center gap-1 rounded-full border border-slate-200/90 bg-slate-500/10 px-2 py-0.5 text-[10px] font-medium text-slate-600 dark:border-white/12 dark:bg-white/5 dark:text-slate-400">
                        <Palette className="h-3 w-3 opacity-70" aria-hidden />
                        Không rút được màu — xem ảnh
                      </span>
                    )}
                  </ChipRow>

                  <ChipRow title="Loài (khoa học)" icon={Flower2}>
                    <span className="inline-flex max-w-full items-center gap-1 rounded-full border border-indigo-300/70 bg-indigo-500/12 px-2 py-0.5 text-[10px] font-semibold text-indigo-950 dark:border-indigo-500/35 dark:bg-indigo-950/30 dark:text-indigo-100">
                      <Flower2 className="h-3 w-3 shrink-0 opacity-80" aria-hidden />
                      <span className="truncate italic">{truncate(sci, 44)}</span>
                    </span>
                  </ChipRow>

                  <ChipRow title="Môi trường" icon={Globe2}>
                    {habitatTags.length ? (
                      habitatTags.map((t, hi) => (
                        <span
                          key={`${p.label}-h-${hi}`}
                          className="inline-flex max-w-full items-center gap-1 rounded-full border border-emerald-300/75 bg-emerald-500/12 px-2 py-0.5 text-[10px] font-semibold text-emerald-950 dark:border-emerald-500/35 dark:bg-emerald-950/28 dark:text-emerald-100"
                        >
                          <Trees className="h-3 w-3 shrink-0 opacity-85" aria-hidden />
                          <span className="truncate">{t}</span>
                        </span>
                      ))
                    ) : (
                      <span className="inline-flex items-center gap-1 rounded-full border border-slate-200/90 bg-slate-500/10 px-2 py-0.5 text-[10px] font-medium text-slate-500 dark:border-white/12 dark:bg-white/5">
                        —
                      </span>
                    )}
                  </ChipRow>

                  <ChipRow title="Chăm sóc (gợi ý)" icon={Droplets}>
                    {careTags.length ? (
                      careTags.map(({ Icon, label, cls }, ci) => (
                        <span
                          key={`${p.label}-c-${ci}`}
                          className={[
                            "inline-flex items-center gap-1 rounded-full border px-2 py-0.5 text-[10px] font-semibold",
                            cls,
                          ].join(" ")}
                        >
                          <Icon className="h-3 w-3 shrink-0 opacity-90" aria-hidden />
                          {label}
                        </span>
                      ))
                    ) : (
                      <span className="inline-flex items-center gap-1 rounded-full border border-slate-200/90 bg-slate-500/10 px-2 py-0.5 text-[10px] font-medium text-slate-500 dark:border-white/12 dark:bg-white/5">
                        —
                      </span>
                    )}
                  </ChipRow>

                  {meaningShort ? (
                    <ChipRow title="Ý nghĩa (tóm)" icon={Heart}>
                      <span className="inline-flex max-w-full items-center gap-1 rounded-full border border-rose-300/75 bg-rose-500/10 px-2 py-0.5 text-[10px] font-semibold leading-snug text-rose-950 dark:border-rose-500/35 dark:bg-rose-950/25 dark:text-rose-100">
                        <Heart className="h-3 w-3 shrink-0 fill-rose-500/40 text-rose-600 dark:fill-rose-500/25 dark:text-rose-300" aria-hidden />
                        <span className="line-clamp-2 text-left">{meaningShort}</span>
                      </span>
                    </ChipRow>
                  ) : null}

                  {detailed && (
                    <Motion.div
                      layout
                      initial={{ opacity: 0 }}
                      animate={{ opacity: 1 }}
                      transition={spring.soft}
                      className="space-y-2 rounded-xl border border-dashed border-slate-300/80 bg-white/45 px-3 py-2.5 dark:border-white/12 dark:bg-black/20"
                    >
                      <p className="text-[9px] font-bold uppercase tracking-[0.14em] text-slate-500 dark:text-slate-500">
                        Gợi ý chữ ngắn
                      </p>
                      {desc ? (
                        <p className="line-clamp-3 text-[11px] leading-relaxed text-slate-600 dark:text-slate-400">
                          {desc}
                        </p>
                      ) : (
                        <p className="text-[11px] text-slate-500 dark:text-slate-500">
                          Chưa có trong thư viện cục bộ — chạm card để mở chi tiết / AI.
                        </p>
                      )}
                    </Motion.div>
                  )}

                  <p className="flex items-center justify-center gap-1 pt-1 text-center text-[10px] font-semibold text-violet-600 dark:text-cyan-400">
                    <Sparkles className="h-3 w-3" aria-hidden />
                    Chi tiết đầy đủ →
                  </p>
                </div>
              </button>
            </Motion.article>
          );
        })}
      </div>
    </section>
  );
}
