import { useState } from "react";
import { motion as Motion, AnimatePresence } from "framer-motion";
import { spring } from "./motionPresets";

const tabs = [
  { id: "info", label: "Thông tin" },
  { id: "care", label: "Chăm sóc" },
  { id: "meaning", label: "Ý nghĩa" },
];

export default function FlowerTabs({ flower }) {
  const [tab, setTab] = useState("info");

  if (!flower) return null;

  const panels = {
    info: (
      <div className="space-y-5">
        <section>
          <h4 className="mb-2 text-[11px] font-bold uppercase tracking-[0.14em] text-violet-600 dark:text-cyan-300/90">
            Mô tả
          </h4>
          <p className="text-sm leading-relaxed text-slate-700 dark:text-slate-300">
            {flower.description || "—"}
          </p>
        </section>
        <section>
          <h4 className="mb-2 text-[11px] font-bold uppercase tracking-[0.14em] text-violet-600 dark:text-cyan-300/90">
            Môi trường sống
          </h4>
          <p className="text-sm leading-relaxed text-slate-700 dark:text-slate-300">
            {flower.habitat || "—"}
          </p>
        </section>
        {flower.name_en ? (
          <section>
            <h4 className="mb-2 text-[11px] font-bold uppercase tracking-[0.14em] text-violet-600 dark:text-cyan-300/90">
              Tên tiếng Anh
            </h4>
            <p className="text-sm leading-relaxed text-slate-700 dark:text-slate-300">{flower.name_en}</p>
          </section>
        ) : null}
        {flower.distribution?.length ? (
          <section>
            <h4 className="mb-2 text-[11px] font-bold uppercase tracking-[0.14em] text-violet-600 dark:text-cyan-300/90">
              Phân bố
            </h4>
            <ul className="flex flex-wrap gap-2">
              {flower.distribution.map((r) => (
                <li
                  key={r}
                  className="rounded-full border border-slate-200/85 bg-white/70 px-3 py-1 text-xs font-medium text-slate-700 dark:border-white/[0.12] dark:bg-black/25 dark:text-slate-200"
                >
                  {r}
                </li>
              ))}
            </ul>
          </section>
        ) : null}
      </div>
    ),
    care: (
      <div className="grid gap-5 sm:grid-cols-3">
        {[
          ["Tưới nước", flower.care?.watering],
          ["Ánh sáng", flower.care?.sunlight],
          ["Đất", flower.care?.soil],
        ].map(([title, body]) => (
          <section
            key={title}
            className="rounded-xl border border-slate-200/80 bg-white/60 p-4 dark:border-white/[0.08] dark:bg-black/20"
          >
            <h4 className="mb-2 text-[11px] font-bold uppercase tracking-[0.12em] text-sky-700 dark:text-sky-300/90">
              {title}
            </h4>
            <p className="text-sm leading-relaxed text-slate-700 dark:text-slate-300">{body || "—"}</p>
          </section>
        ))}
      </div>
    ),
    meaning: (
      <p className="text-sm leading-relaxed text-slate-700 dark:text-slate-300">{flower.meaning || "—"}</p>
    ),
  };

  return (
    <div className="w-full">
      <div
        role="tablist"
        aria-label="Chi tiết loài hoa"
        className="relative mb-5 flex gap-1 rounded-xl bg-slate-100/90 p-1 dark:bg-black/25"
      >
        {tabs.map((t) => {
          const selected = tab === t.id;
          return (
            <button
              key={t.id}
              type="button"
              role="tab"
              aria-selected={selected}
              id={`flower-tab-${t.id}`}
              onClick={() => setTab(t.id)}
              className={`relative flex-1 rounded-lg py-2.5 text-xs font-semibold transition-colors sm:text-sm ${
                selected
                  ? "text-slate-900 dark:text-white"
                  : "text-slate-500 hover:text-violet-600 dark:text-slate-400 dark:hover:text-cyan-300"
              }`}
            >
              {selected && (
                <Motion.span
                  layoutId="flowerTabGlow"
                  className="absolute inset-0 rounded-lg bg-white shadow-md shadow-indigo-500/10 ring-1 ring-slate-200/80 dark:bg-white/10 dark:shadow-none dark:ring-white/10"
                  transition={spring.layout}
                />
              )}
              <span className="relative z-10">{t.label}</span>
            </button>
          );
        })}
      </div>

      <AnimatePresence mode="wait">
        <Motion.div
          key={tab}
          role="tabpanel"
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -8 }}
          transition={spring.soft}
          className="min-h-[140px]"
        >
          {panels[tab] ?? panels.info}
        </Motion.div>
      </AnimatePresence>
    </div>
  );
}
