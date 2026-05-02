import { useState } from "react";
import { motion as Motion } from "framer-motion";
import { Heart } from "lucide-react";
import { spring } from "./motionPresets";

/**
 * Nút tim — outline khi chưa thích, đổ đỏ khi đã thích; click scale + bounce.
 */
export default function FavoriteHeartButton({
  active = false,
  disabled = false,
  onClick,
  className = "",
  "aria-label": ariaLabel,
}) {
  const [pulse, setPulse] = useState(0);

  function handleClick(e) {
    if (disabled) return;
    setPulse((n) => n + 1);
    onClick?.(e);
  }

  return (
    <Motion.button
      type="button"
      disabled={disabled}
      onClick={handleClick}
      whileTap={{ scale: 0.88 }}
      transition={spring.snappy}
      aria-label={ariaLabel ?? (active ? "Bỏ yêu thích" : "Thêm yêu thích")}
      aria-pressed={active}
      className={[
        "flex h-10 w-10 items-center justify-center rounded-xl border backdrop-blur-md transition-colors",
        active
          ? "border-rose-400/50 bg-rose-500/20 text-rose-600 shadow-[0_8px_24px_-8px_rgba(244,63,94,0.45)] dark:border-rose-500/40 dark:bg-rose-950/35 dark:text-rose-400"
          : "border-white/50 bg-black/35 text-white hover:bg-black/50 dark:border-white/20 dark:bg-black/45",
        disabled ? "cursor-not-allowed opacity-40" : "cursor-pointer",
        className,
      ].join(" ")}
    >
      <Motion.span
        key={pulse}
        initial={{ scale: 1 }}
        animate={{ scale: [1, 1.28, 1] }}
        transition={{
          type: "spring",
          stiffness: 520,
          damping: 14,
          mass: 0.65,
        }}
        className="inline-flex"
      >
        <Heart
          className="h-[1.35rem] w-[1.35rem]"
          strokeWidth={active ? 0 : 2}
          fill={active ? "currentColor" : "none"}
        />
      </Motion.span>
    </Motion.button>
  );
}
