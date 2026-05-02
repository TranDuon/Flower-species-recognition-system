import { Flower2 } from "lucide-react";
import ThemeToggle from "./ThemeToggle";

const linkClass =
  "text-sm font-medium text-slate-600 transition-colors hover:text-violet-600 dark:text-slate-400 dark:hover:text-cyan-300";

export default function Navbar() {
  return (
    <header
      className={[
        "fixed left-0 right-0 top-0 z-50 border-b backdrop-blur-xl",
        "border-slate-200/70 bg-white/75 shadow-[0_1px_0_rgba(255,255,255,0.8)_inset]",
        "dark:border-white/[0.08] dark:bg-slate-950/65 dark:shadow-[0_0_40px_-12px_rgba(79,70,229,0.25)_inset]",
      ].join(" ")}
    >
      <div className="mx-auto flex h-14 max-w-6xl items-center justify-between gap-4 px-4 sm:h-[3.75rem] sm:px-6">
        <a
          href="#flower-workspace"
          className="group flex items-center gap-2.5 rounded-xl outline-none focus-visible:ring-2 focus-visible:ring-violet-400/70"
        >
          <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-br from-sky-500 to-violet-600 text-white shadow-lg shadow-indigo-500/25 transition-transform duration-300 group-hover:scale-[1.03] dark:shadow-indigo-500/35">
            <Flower2 className="h-[1.15rem] w-[1.15rem]" strokeWidth={2} aria-hidden />
          </span>
          <span className="flex flex-col leading-tight">
            <span className="text-sm font-bold tracking-tight text-slate-800 dark:text-white">
              BloomLab
            </span>
            <span className="text-[10px] font-medium uppercase tracking-[0.12em] text-slate-500 dark:text-slate-500">
              Flower AI
            </span>
          </span>
        </a>

        <nav
          className="flex min-w-0 flex-1 justify-center gap-4 overflow-hidden text-xs sm:gap-10 sm:text-sm"
          aria-label="Main"
        >
          <a href="#flower-workspace" className={linkClass}>
            Thử nghiệm
          </a>
          <a href="#flower-results" className={linkClass}>
            Kết quả
          </a>
          <a href="#flower-comparison" className={linkClass}>
            So sánh
          </a>
          <a href="#flower-distribution" className={`${linkClass} hidden lg:inline`}>
            Phân bố
          </a>
          <a href="#flower-history" className={linkClass}>
            Lịch sử
          </a>
          <a href="#flower-favorites" className={linkClass}>
            Yêu thích
          </a>
        </nav>

        <div className="flex shrink-0 items-center gap-3">
          <ThemeToggle />
        </div>
      </div>
    </header>
  );
}
