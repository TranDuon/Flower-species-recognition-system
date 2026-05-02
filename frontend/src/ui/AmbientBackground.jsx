import { motion as Motion, useReducedMotion, useTransform } from "framer-motion";
import usePointerParallax from "../hooks/usePointerParallax";
import ParticleField from "./ParticleField";

const driftEase = [0.42, 0, 0.58, 1];

export default function AmbientBackground() {
  const reduce = useReducedMotion();
  const { x, y } = usePointerParallax(18, { stiffness: 48, damping: 24 });

  const bx = useTransform(x, (v) => -v * 0.52);
  const by = useTransform(y, (v) => -v * 0.52);

  return (
    <div className="fixed inset-0 -z-20 overflow-hidden">
      <div
        className="absolute inset-0 bg-gradient-to-br from-slate-50 via-sky-50/95 to-violet-100/95 dark:hidden"
        aria-hidden
      />
      <div
        className="absolute inset-0 hidden bg-gradient-to-br from-[#060a14] via-[#0f172a] to-[#140828] dark:block"
        aria-hidden
      />

      {!reduce && (
        <>
          <Motion.div
            className="pointer-events-none absolute inset-0 dark:hidden"
            style={{ x: bx, y: by }}
          >
            <Motion.div
              className="absolute -left-32 top-1/4 h-[460px] w-[460px] rounded-full bg-sky-300/40 blur-[100px]"
              animate={{ x: [0, 32, 0], y: [0, -22, 0], scale: [1, 1.05, 1] }}
              transition={{ duration: 18, repeat: Infinity, ease: driftEase }}
            />
            <Motion.div
              className="absolute -right-28 bottom-1/4 h-[420px] w-[420px] rounded-full bg-violet-300/45 blur-[92px]"
              animate={{ x: [0, -26, 0], y: [0, 20, 0], scale: [1.03, 1, 1.03] }}
              transition={{ duration: 15, repeat: Infinity, ease: driftEase, delay: 1 }}
            />
            <Motion.div
              className="absolute left-1/2 top-[58%] h-[280px] w-[280px] -translate-x-1/2 rounded-full bg-indigo-200/30 blur-[80px]"
              animate={{ opacity: [0.45, 0.75, 0.45] }}
              transition={{ duration: 10, repeat: Infinity, ease: driftEase }}
            />
          </Motion.div>

          <Motion.div
            className="pointer-events-none absolute inset-0 hidden dark:block"
            style={{ x: bx, y: by }}
          >
            <Motion.div
              className="absolute -left-32 top-1/4 h-[520px] w-[520px] rounded-full bg-cyan-500/18 blur-[120px]"
              animate={{ x: [0, 40, 0], y: [0, -30, 0], scale: [1, 1.08, 1] }}
              transition={{ duration: 14, repeat: Infinity, ease: driftEase }}
            />
            <Motion.div
              className="absolute -right-24 bottom-1/4 h-[480px] w-[480px] rounded-full bg-violet-500/22 blur-[110px]"
              animate={{ x: [0, -36, 0], y: [0, 28, 0], scale: [1.05, 1, 1.05] }}
              transition={{ duration: 11, repeat: Infinity, ease: driftEase, delay: 1 }}
            />
            <Motion.div
              className="absolute left-1/3 top-1/2 h-[320px] w-[320px] -translate-x-1/2 rounded-full bg-blue-600/14 blur-[90px]"
              animate={{ opacity: [0.35, 0.55, 0.35] }}
              transition={{ duration: 8, repeat: Infinity, ease: driftEase }}
            />
          </Motion.div>

          <ParticleField x={x} y={y} reduce={reduce} />
        </>
      )}

      <div className="noise-overlay fixed inset-0 z-0 opacity-[0.028] dark:opacity-[0.04]" aria-hidden />
    </div>
  );
}
