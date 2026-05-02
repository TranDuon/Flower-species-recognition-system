import { useMemo } from "react";
import { motion as Motion, useTransform } from "framer-motion";

const driftEase = [0.42, 0, 0.58, 1];

/** Subtle drifting dots + parallax from pointer motion values */
export default function ParticleField({ x, y, reduce }) {
  const dots = useMemo(
    () =>
      Array.from({ length: 36 }, (_, i) => ({
        id: i,
        x: ((i * 47) % 92) + 4,
        y: ((i * 61) % 88) + 6,
        size: 2 + (i % 3),
        duration: 16 + (i % 11),
        delay: (i % 9) * 0.35,
      })),
    [],
  );

  const tx = useTransform(x, (v) => v * 0.38);
  const ty = useTransform(y, (v) => v * 0.38);

  if (reduce) return null;

  return (
    <Motion.div
      className="pointer-events-none absolute inset-0 overflow-hidden"
      style={{ x: tx, y: ty }}
    >
      {dots.map((d) => (
        <Motion.span
          key={d.id}
          className="absolute rounded-full bg-indigo-400/25 shadow-sm shadow-indigo-400/10 dark:bg-cyan-400/15 dark:shadow-cyan-500/10"
          style={{
            left: `${d.x}%`,
            top: `${d.y}%`,
            width: d.size,
            height: d.size,
          }}
          animate={{
            opacity: [0.12, 0.38, 0.12],
            y: [0, -10, 0],
            x: [0, d.id % 2 === 0 ? 6 : -5, 0],
          }}
          transition={{
            duration: d.duration,
            repeat: Infinity,
            ease: driftEase,
            delay: d.delay,
          }}
        />
      ))}
    </Motion.div>
  );
}
