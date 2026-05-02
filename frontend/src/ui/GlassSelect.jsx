import { motion as Motion } from "framer-motion";
import { ChevronDown } from "lucide-react";
import { spring } from "./motionPresets";

export default function GlassSelect({
  label,
  value,
  onChange,
  options,
  disabled,
  hint,
}) {
  const hasOptions = options?.length > 0;

  return (
    <Motion.div
      layout
      className="flex min-w-0 flex-col gap-2"
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{
        layout: spring.layout,
        opacity: spring.soft,
        y: spring.soft,
      }}
    >
      <label className="text-[11px] font-bold uppercase tracking-[0.14em] text-violet-700/85 dark:text-cyan-100/75">
        {label}
      </label>
      <div className="group relative">
        <select
          value={hasOptions ? value : ""}
          onChange={(e) => onChange(e.target.value)}
          disabled={disabled || !hasOptions}
          className={[
            "w-full appearance-none rounded-xl border py-3 pl-4 pr-11 text-sm font-medium shadow-inner outline-none backdrop-blur-md",
            "transition-[border-color,box-shadow,transform] duration-300",
            "border-slate-200/90 bg-white/75 text-slate-800",
            "hover:border-sky-300 focus:border-violet-400 focus:shadow-[0_0_0_3px_rgba(139,92,246,0.18),0_8px_24px_-8px_rgba(56,189,248,0.15)]",
            "dark:border-white/[0.14] dark:bg-black/25 dark:text-slate-100",
            "dark:hover:border-cyan-400/35 dark:focus:border-violet-400/70 dark:focus:shadow-[0_0_0_3px_rgba(139,92,246,0.25),0_0_24px_-4px_rgba(34,211,238,0.35)]",
            "disabled:cursor-not-allowed disabled:opacity-45",
          ].join(" ")}
        >
          {!hasOptions && (
            <option value="" disabled>
              {hint ?? "—"}
            </option>
          )}
          {options?.map((opt) => (
            <option key={opt.value} value={opt.value} className="bg-white text-slate-900 dark:bg-slate-900 dark:text-slate-100">
              {opt.label}
            </option>
          ))}
        </select>
        <ChevronDown
          className="pointer-events-none absolute right-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-violet-500/70 group-focus-within:text-sky-600 dark:text-cyan-300/70 dark:group-focus-within:text-violet-300"
          aria-hidden
        />
      </div>
      {hasOptions && (
        <p className="truncate text-[11px] text-emerald-700/90 dark:text-emerald-300/90">
          Đã chọn:{" "}
          <span className="font-semibold text-slate-800 dark:text-white">
            {options.find((o) => o.value === value)?.label ?? value}
          </span>
        </p>
      )}
    </Motion.div>
  );
}
