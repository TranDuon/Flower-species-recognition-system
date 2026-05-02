import { motion as Motion, useReducedMotion } from "framer-motion";
import { spring } from "./motionPresets";

export default function GlassCard({ children, className = "" }) {
  const reduce = useReducedMotion();

  return (
    <div className={`relative mx-auto w-full max-w-3xl px-4 pb-16 pt-[5.25rem] sm:px-6 ${className}`}>
      <Motion.div
        initial={{ opacity: 0, y: 36, scale: 0.94 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        transition={spring.smooth}
        className={[
          "relative rounded-[28px] border px-6 py-8 backdrop-blur-2xl sm:px-10 sm:py-11",
          "border-slate-200/80 bg-white/70 shadow-[0_24px_80px_-24px_rgba(79,70,229,0.15),0_8px_32px_-16px_rgba(15,23,42,0.08)]",
          "dark:border-white/[0.12] dark:bg-white/[0.06] dark:shadow-[0_20px_70px_-20px_rgba(0,0,0,0.65),0_0_80px_-24px_rgba(139,92,246,0.35)]",
          "before:pointer-events-none before:absolute before:inset-0 before:rounded-[28px] before:bg-gradient-to-b before:from-white/80 before:to-transparent before:to-35% dark:before:from-white/[0.08]",
        ].join(" ")}
      >
        {!reduce && (
          <Motion.div
            className="pointer-events-none absolute -inset-px rounded-[29px] opacity-70 blur-xl dark:opacity-60"
            style={{
              background:
                "linear-gradient(135deg, rgba(56,189,248,0.14), transparent 42%, rgba(139,92,246,0.12))",
            }}
            animate={{ opacity: [0.35, 0.52, 0.35] }}
            transition={{
              duration: 6.5,
              repeat: Infinity,
              ease: [0.42, 0, 0.58, 1],
            }}
          />
        )}
        <Motion.div
          animate={reduce ? {} : { y: [0, -7, 0] }}
          transition={{
            repeat: Infinity,
            repeatType: "mirror",
            duration: 11,
            ease: [0.4, 0, 0.35, 1],
          }}
          className="relative z-10 flex flex-col gap-9"
        >
          {children}
        </Motion.div>
      </Motion.div>
    </div>
  );
}
