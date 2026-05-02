import { motion as Motion, useReducedMotion } from "framer-motion";
import { spring } from "./motionPresets";

export default function GlowButton({
  children,
  onClick,
  disabled,
  loading,
  type = "button",
  className = "",
}) {
  const reduce = useReducedMotion();

  return (
    <Motion.button
      type={type}
      onClick={onClick}
      disabled={disabled || loading}
      whileHover={reduce || disabled || loading ? {} : { scale: 1.02 }}
      whileTap={reduce || disabled || loading ? {} : { scale: 0.97 }}
      transition={spring.snappy}
      className={[
        "relative w-full overflow-hidden rounded-2xl px-6 py-4 text-base font-semibold tracking-wide text-white",
        "bg-gradient-to-r from-violet-600 via-indigo-600 to-sky-500",
        "shadow-[0_12px_40px_-12px_rgba(99,102,241,0.45),0_4px_16px_-4px_rgba(15,23,42,0.12)]",
        "ring-1 ring-white/25 transition-shadow duration-300",
        "before:absolute before:inset-0 before:bg-gradient-to-t before:from-transparent before:to-white/18",
        "hover:shadow-[0_16px_48px_-8px_rgba(56,189,248,0.35),0_8px_24px_-8px_rgba(79,70,229,0.2)]",
        "dark:shadow-[0_0_44px_-6px_rgba(139,92,246,0.55),0_14px_44px_-14px_rgba(15,23,42,0.85)]",
        "dark:hover:shadow-[0_0_52px_-4px_rgba(34,211,238,0.45),0_14px_44px_-14px_rgba(15,23,42,0.85)]",
        "disabled:pointer-events-none disabled:opacity-45",
        className,
      ].join(" ")}
    >
      <span className="relative z-10 flex items-center justify-center gap-2">
        {loading && (
          <Motion.span
            className="inline-block h-5 w-5 rounded-full border-2 border-white/35 border-t-white"
            animate={{ rotate: 360 }}
            transition={{ duration: 0.75, repeat: Infinity, ease: "linear" }}
          />
        )}
        {children}
      </span>
    </Motion.button>
  );
}
