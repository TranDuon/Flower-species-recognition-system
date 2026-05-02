import { motion as Motion } from "framer-motion";
import { spring } from "./motionPresets";

function Bar({ delay = 0 }) {
  return (
    <Motion.div
      initial={{ opacity: 0.35 }}
      animate={{ opacity: [0.35, 0.85, 0.35] }}
      transition={{ duration: 1.25, repeat: Infinity, ease: "easeInOut", delay }}
      className="h-3 rounded-lg bg-slate-200/90 dark:bg-white/10"
    />
  );
}

export default function FlowerDetailSkeleton() {
  return (
    <Motion.div
      initial={{ opacity: 0, y: 14 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: 10 }}
      transition={spring.soft}
      className="rounded-2xl border border-slate-200/80 bg-white/65 p-6 backdrop-blur-xl dark:border-white/[0.1] dark:bg-white/[0.05]"
      aria-busy="true"
      aria-label="Đang tải chi tiết loài hoa"
    >
      <div className="mb-6 flex gap-2">
        <Bar delay={0} />
        <Bar delay={0.12} />
      </div>
      <div className="mb-5 flex gap-2 border-b border-slate-200/70 pb-3 dark:border-white/10">
        {[0, 0.08, 0.16].map((d) => (
          <Motion.div
            key={d}
            initial={{ opacity: 0.4 }}
            animate={{ opacity: [0.4, 1, 0.4] }}
            transition={{ duration: 1.4, repeat: Infinity, ease: "easeInOut", delay: d }}
            className="h-8 flex-1 rounded-lg bg-violet-200/60 dark:bg-violet-500/15"
          />
        ))}
      </div>
      <div className="space-y-3">
        <Bar delay={0.05} />
        <Bar delay={0.1} />
        <Bar delay={0.15} />
        <div className="pt-2">
          <Bar delay={0.2} />
        </div>
      </div>
    </Motion.div>
  );
}
