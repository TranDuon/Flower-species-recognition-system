import { useRef } from "react";
import { motion as Motion, AnimatePresence } from "framer-motion";
import { Camera, ScanLine, Video, VideoOff } from "lucide-react";
import useWebcam from "../hooks/useWebcam";
import { spring } from "./motionPresets";

/** previewUrl do cha quản lý (createObjectURL) để đồng bộ khi đổi tab Upload/Webcam */
export default function WebcamPanel({ previewUrl, onCapture, onClear, hasCapture }) {
  const videoRef = useRef(null);
  const { isActive, error, startStream, stopStream, captureFrame } = useWebcam();

  async function handleStart() {
    onClear();
    await startStream(videoRef.current);
  }

  function handleStop() {
    stopStream(videoRef.current);
  }

  async function handleCapture() {
    const file = await captureFrame(videoRef.current);
    onCapture(file);
  }

  return (
    <div className="flex w-full flex-col items-center gap-4">
      <Motion.div
        layout
        transition={{ layout: spring.layout, ...spring.gentle }}
        className={[
          "relative flex aspect-square w-[min(100%,320px)] max-w-full items-center justify-center overflow-hidden rounded-2xl border shadow-inner backdrop-blur-md",
          "border-slate-200/90 bg-gradient-to-b from-white/85 to-sky-50/30 dark:border-white/15 dark:from-white/[0.06] dark:to-black/30",
        ].join(" ")}
      >
        <video
          ref={videoRef}
          className={`pointer-events-none absolute inset-0 h-full w-full object-cover ${isActive && !previewUrl ? "opacity-100" : "opacity-0"}`}
          playsInline
          muted
        />

        <AnimatePresence mode="wait">
          {previewUrl && (
            <Motion.img
              key="cap"
              src={previewUrl}
              alt="Captured"
              initial={{ opacity: 0, scale: 0.92 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.96 }}
              transition={spring.smooth}
              className="relative z-[1] h-full w-full object-contain p-2"
            />
          )}
        </AnimatePresence>

        {!isActive && !previewUrl && (
          <div className="relative z-[1] flex flex-col items-center gap-2 px-6 text-center opacity-80">
            <div className="flex h-14 w-14 items-center justify-center rounded-2xl border border-dashed border-slate-300/90 bg-white/60 dark:border-white/20 dark:bg-white/[0.04]">
              <Video className="h-7 w-7 text-slate-500 dark:text-slate-400" />
            </div>
            <span className="text-xs text-slate-600 dark:text-slate-500">Dùng nút bên dưới để bật camera</span>
          </div>
        )}
      </Motion.div>

      {error && (
        <Motion.p
          initial={{ opacity: 0, y: -8 }}
          animate={{ opacity: 1, y: 0 }}
          transition={spring.soft}
          className="w-full rounded-xl border border-rose-300/70 bg-rose-500/[0.08] px-4 py-2 text-center text-sm text-rose-800 dark:border-rose-500/30 dark:bg-rose-500/10 dark:text-rose-200"
        >
          {error}
        </Motion.p>
      )}

      <div className="grid w-full max-w-[320px] grid-cols-2 gap-3">
        {!isActive ? (
          <Motion.button
            type="button"
            transition={spring.snappy}
            whileHover={{ scale: 1.02 }}
            whileTap={{ scale: 0.98 }}
            onClick={handleStart}
            className="col-span-2 flex items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-emerald-600 to-teal-500 py-3 text-sm font-semibold text-white shadow-lg shadow-emerald-500/25"
          >
            <Camera className="h-4 w-4" />
            Bật camera
          </Motion.button>
        ) : (
          <>
            <Motion.button
              type="button"
              transition={spring.snappy}
              whileHover={{ scale: 1.02 }}
              whileTap={{ scale: 0.98 }}
              onClick={handleCapture}
              className="flex items-center justify-center gap-2 rounded-xl border border-sky-400/45 bg-sky-500/12 py-3 text-sm font-semibold text-sky-800 dark:border-cyan-400/40 dark:bg-cyan-500/15 dark:text-cyan-100"
            >
              <ScanLine className="h-4 w-4" />
              Chụp
            </Motion.button>
            <Motion.button
              type="button"
              transition={spring.snappy}
              whileHover={{ scale: 1.02 }}
              whileTap={{ scale: 0.98 }}
              onClick={handleStop}
              className="flex items-center justify-center gap-2 rounded-xl border border-rose-300/70 bg-rose-500/[0.08] py-3 text-sm font-semibold text-rose-800 dark:border-rose-400/40 dark:bg-rose-500/10 dark:text-rose-200"
            >
              <VideoOff className="h-4 w-4" />
              Tắt
            </Motion.button>
          </>
        )}
      </div>

      <AnimatePresence>
        {hasCapture && previewUrl && (
          <Motion.button
            type="button"
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 6 }}
            transition={{
              opacity: spring.soft,
              y: spring.soft,
              scale: spring.snappy,
            }}
            whileHover={{ scale: 1.04 }}
            whileTap={{ scale: 0.96 }}
            onClick={onClear}
            className="text-sm font-semibold text-rose-700 underline-offset-4 hover:text-rose-900 hover:underline dark:text-rose-300/90 dark:hover:text-rose-200"
          >
            Xoá ảnh đã chụp
          </Motion.button>
        )}
      </AnimatePresence>
    </div>
  );
}
