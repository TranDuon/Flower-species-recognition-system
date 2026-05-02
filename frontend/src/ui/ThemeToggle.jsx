import { Moon, Sun } from "lucide-react";
import { motion as Motion } from "framer-motion";
import { useTheme } from "../hooks/useTheme";
import { spring } from "./motionPresets";

export default function ThemeToggle() {
  const { theme, toggleTheme } = useTheme();
  const dark = theme === "dark";

  return (
    <button
      type="button"
      role="switch"
      aria-checked={dark}
      aria-label={dark ? "Bật chế độ sáng" : "Bật chế độ tối"}
      onClick={toggleTheme}
      className={[
        "relative inline-flex h-9 w-[3.35rem] shrink-0 items-center rounded-full border p-0.5 shadow-inner outline-none transition-colors",
        "focus-visible:ring-2 focus-visible:ring-violet-400/70 focus-visible:ring-offset-2 focus-visible:ring-offset-transparent",
        "border-slate-200/90 bg-gradient-to-r from-sky-50 via-white to-violet-50",
        "dark:border-white/12 dark:from-slate-900 dark:via-indigo-950 dark:to-slate-950",
      ].join(" ")}
    >
      <Motion.span
        className={[
          "absolute top-1 flex h-7 w-7 items-center justify-center rounded-full shadow-md",
          "bg-white text-amber-500 dark:bg-slate-700 dark:text-amber-300",
          "dark:shadow-[0_0_14px_rgba(129,140,248,0.35)]",
        ].join(" ")}
        initial={false}
        animate={{ left: dark ? "calc(100% - 1.875rem)" : "0.125rem" }}
        transition={spring.snappy}
      >
        {dark ? <Moon className="h-4 w-4" strokeWidth={2} /> : <Sun className="h-4 w-4" strokeWidth={2} />}
      </Motion.span>
      <span className="sr-only">{dark ? "Dark" : "Light"}</span>
    </button>
  );
}
