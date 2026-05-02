import { useCallback, useState } from "react";
import { motion as Motion, AnimatePresence, useReducedMotion } from "framer-motion";
import { ImagePlus, Trash2, Sparkles } from "lucide-react";
import { spring } from "./motionPresets";

export default function UploadBox({ previewUrl, onFile, onClear }) {
  const [drag, setDrag] = useState(false);
  const reduce = useReducedMotion();

  const handleDrop = useCallback(
    (e) => {
      e.preventDefault();
      setDrag(false);
      const f = e.dataTransfer.files?.[0];
      if (f?.type.startsWith("image/")) onFile(f);
    },
    [onFile],
  );

  return (
    <div className="flex w-full flex-col items-center gap-4">
      <Motion.div
        layout
        transition={{
          layout: spring.layout,
          ...spring.gentle,
        }}
        onDragOver={(e) => {
          e.preventDefault();
          setDrag(true);
        }}
        onDragLeave={() => setDrag(false)}
        onDrop={handleDrop}
        onClick={() => document.getElementById("flower-file-input")?.click()}
        role="button"
        tabIndex={0}
        onKeyDown={(e) => {
          if (e.key === "Enter" || e.key === " ") {
            e.preventDefault();
            document.getElementById("flower-file-input")?.click();
          }
        }}
        whileHover={reduce ? {} : { scale: 1.012 }}
        whileTap={reduce ? {} : { scale: 0.992 }}
        className={[
          "group relative flex aspect-square w-[min(100%,320px)] max-w-full cursor-pointer flex-col items-center justify-center overflow-hidden rounded-2xl border-2 border-dashed",
          "bg-gradient-to-b from-white/90 to-sky-50/40 transition-[border-color,box-shadow] duration-300 dark:from-white/[0.07] dark:to-transparent",
          drag
            ? "border-sky-400 shadow-[0_0_44px_-10px_rgba(56,189,248,0.55)] dark:border-cyan-400/80 dark:shadow-[0_0_50px_-8px_rgba(34,211,238,0.55)]"
            : "border-slate-300/90 hover:border-violet-400/55 hover:shadow-[0_12px_40px_-16px_rgba(99,102,241,0.22)] dark:border-white/20 dark:hover:border-violet-400/50 dark:hover:shadow-[0_0_40px_-12px_rgba(139,92,246,0.45)]",
        ].join(" ")}
      >
        <input
          id="flower-file-input"
          type="file"
          accept="image/*"
          className="hidden"
          onChange={(e) => {
            const f = e.target.files?.[0];
            if (f) onFile(f);
          }}
        />

        <AnimatePresence mode="wait">
          {previewUrl ? (
            <Motion.img
              key="prev"
              src={previewUrl}
              alt="Preview"
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.94 }}
              transition={spring.smooth}
              className="h-full w-full object-contain p-2"
            />
          ) : (
            <Motion.div
              key="empty"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={spring.soft}
              className="flex flex-col items-center gap-3 px-6 text-center"
            >
              <Motion.div
                animate={reduce ? {} : { y: [0, -6, 0] }}
                transition={{
                  repeat: Infinity,
                  repeatType: "mirror",
                  duration: 3.2,
                  ease: [0.42, 0, 0.58, 1],
                }}
                className="flex h-16 w-16 items-center justify-center rounded-2xl border border-slate-200/90 bg-white/80 shadow-md shadow-indigo-500/10 dark:border-white/15 dark:bg-white/5 dark:shadow-violet-500/10"
              >
                <ImagePlus className="h-8 w-8 text-sky-600 dark:text-cyan-300" />
              </Motion.div>
              <p className="text-sm font-medium text-slate-700 dark:text-slate-200">
                Kéo thả ảnh hoặc click để chọn
              </p>
              <p className="flex items-center gap-1 text-xs text-slate-500 dark:text-slate-500">
                <Sparkles className="h-3.5 w-3.5 text-violet-500 dark:text-violet-400" />
                JPG · PNG · WEBP
              </p>
            </Motion.div>
          )}
        </AnimatePresence>

        {!reduce && (
          <Motion.div
            className="pointer-events-none absolute inset-0 rounded-2xl bg-gradient-to-t from-violet-500/10 to-transparent opacity-0 transition-opacity duration-300 group-hover:opacity-100 dark:from-violet-600/10"
            style={{ opacity: drag ? 1 : undefined }}
          />
        )}
      </Motion.div>

      <AnimatePresence>
        {previewUrl && (
          <Motion.button
            type="button"
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 8 }}
            transition={{
              opacity: spring.soft,
              y: spring.soft,
              scale: spring.snappy,
            }}
            whileHover={{ scale: 1.04 }}
            whileTap={{ scale: 0.96 }}
            onClick={(e) => {
              e.stopPropagation();
              onClear();
              const inp = document.getElementById("flower-file-input");
              if (inp) inp.value = "";
            }}
            className="flex items-center gap-2 rounded-xl border border-rose-300/70 bg-rose-500/[0.08] px-5 py-2.5 text-sm font-semibold text-rose-700 backdrop-blur-sm transition-colors hover:bg-rose-500/15 hover:shadow-[0_8px_28px_-8px_rgba(244,63,94,0.35)] dark:border-rose-400/40 dark:bg-rose-500/10 dark:text-rose-200 dark:hover:bg-rose-500/20 dark:hover:shadow-[0_0_24px_-4px_rgba(244,63,94,0.4)]"
          >
            <Trash2 className="h-4 w-4" />
            Xoá ảnh
          </Motion.button>
        )}
      </AnimatePresence>
    </div>
  );
}
