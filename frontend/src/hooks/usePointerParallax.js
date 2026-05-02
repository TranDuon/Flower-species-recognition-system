import { useEffect } from "react";
import { useMotionValue, useSpring } from "framer-motion";

/**
 * Smooth mouse parallax (normalized −1…1). Strength scales pixel offset.
 */
export default function usePointerParallax(strength = 14, springOptions = {}) {
  const mx = useMotionValue(0);
  const my = useMotionValue(0);
  const stiffness = springOptions.stiffness ?? 52;
  const damping = springOptions.damping ?? 22;
  const mass = springOptions.mass ?? 0.85;

  const sx = useSpring(mx, { stiffness, damping, mass });
  const sy = useSpring(my, { stiffness, damping, mass });

  useEffect(() => {
    const onMove = (e) => {
      const nx = (e.clientX / window.innerWidth - 0.5) * 2;
      const ny = (e.clientY / window.innerHeight - 0.5) * 2;
      mx.set(nx * strength);
      my.set(ny * strength);
    };

    window.addEventListener("mousemove", onMove, { passive: true });
    return () => window.removeEventListener("mousemove", onMove);
  }, [mx, my, strength]);

  return { x: sx, y: sy };
}
