import { useState, useEffect, useCallback, useMemo } from "react";
import { motion as Motion, AnimatePresence } from "framer-motion";
import { Bot, Flower2, ImageIcon, Sparkles, Video } from "lucide-react";
import { fetchFlowerFromMongo } from "../services/flowerDetailService";
import { usePredictionHistory } from "../hooks/usePredictionHistory";
import { useFavoriteFlowers } from "../hooks/useFavoriteFlowers";
import { dataURLToFile, fileToResizedDataURL } from "../services/predictionHistoryService";
import { getModels, predict } from "../services/apiClient";
import AmbientBackground from "../ui/AmbientBackground";
import GlassCard from "../ui/GlassCard";
import GlowButton from "../ui/GlowButton";
import GlassSelect from "../ui/GlassSelect";
import Navbar from "../ui/Navbar";
import UploadBox from "../ui/UploadBox";
import WebcamPanel from "../ui/WebcamPanel";
import PredictionPanel from "../ui/PredictionPanel";
import FlowerComparisonSection from "../ui/FlowerComparisonSection";
import FlowerDistributionMap from "../ui/FlowerDistributionMap";
import FlowerDetailCard from "../ui/FlowerDetailCard";
import PredictionHistoryPanel from "../ui/PredictionHistoryPanel";
import FavoritesPanel from "../ui/FavoritesPanel";
import { spring, springDelayed } from "../ui/motionPresets";

export default function HomePage() {
  const [modelList, setModelList] = useState([]);
  const [selectedModel, setSelectedModel] = useState("");
  const [topK, setTopK] = useState(3);
  const [previewUrl, setPreviewUrl] = useState(null);
  const [selectedImage, setSelectedImage] = useState(null);
  const [result, setResult] = useState(null);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState(null);
  const [modelsLoading, setModelsLoading] = useState(true);
  const [modelsError, setModelsError] = useState(null);
  const [inputMode, setInputMode] = useState("upload");
  const [detailFlower, setDetailFlower] = useState(null);
  const [favoriteToast, setFavoriteToast] = useState(null);
  const [mongoByLabel, setMongoByLabel] = useState({});

  const { items: historyItems, append: appendHistory, remove: removeHistoryItem, clear: clearHistory } =
    usePredictionHistory();

  const { items: favoriteItems, isFavorite, toggle: toggleFavorite, remove: removeFavorite } =
    useFavoriteFlowers();

  useEffect(() => {
    if (!favoriteToast) return;
    const t = window.setTimeout(() => setFavoriteToast(null), 2400);
    return () => window.clearTimeout(t);
  }, [favoriteToast]);

  useEffect(() => {
    const preds = result?.predictions;
    if (!preds?.length) {
      setMongoByLabel({});
      return;
    }
    let cancelled = false;
    Promise.all(
      preds.map(async (p) => {
        const r = await fetchFlowerFromMongo(p.label);
        return [p.label, r.ok ? r.flower : null];
      }),
    ).then((pairs) => {
      if (!cancelled) setMongoByLabel(Object.fromEntries(pairs));
    });
    return () => {
      cancelled = true;
    };
  }, [result]);

  useEffect(() => {
    if (result?.predictions?.length) {
      setDetailFlower(result.predictions[0].label);
    } else {
      setDetailFlower(null);
    }
  }, [result]);

  useEffect(() => {
    setModelsLoading(true);
    setModelsError(null);
    getModels()
      .then((data) => {
        setModelList(data.models ?? []);
        if (data.default) setSelectedModel(data.default);
      })
      .catch(() => {
        setModelsError(
          "Không tải được danh sách model. Hãy chạy backend (Flask cổng 5000) hoặc Docker Compose.",
        );
      })
      .finally(() => setModelsLoading(false));
  }, []);

  useEffect(() => {
    return () => {
      if (previewUrl?.startsWith?.("blob:")) URL.revokeObjectURL(previewUrl);
    };
  }, [previewUrl]);

  const handleImageSelect = useCallback((file) => {
    setResult(null);
    setError(null);
    if (!file) {
      setPreviewUrl((prev) => {
        if (prev?.startsWith?.("blob:")) URL.revokeObjectURL(prev);
        return null;
      });
      setSelectedImage(null);
      return;
    }
    setPreviewUrl((prev) => {
      if (prev?.startsWith?.("blob:")) URL.revokeObjectURL(prev);
      return URL.createObjectURL(file);
    });
    setSelectedImage(file);
  }, []);

  const loadHistoryEntry = useCallback(async (entry) => {
    setError(null);
    try {
      const file = await dataURLToFile(entry.image, `history-${entry.id}.jpg`);
      setPreviewUrl((prev) => {
        if (prev?.startsWith?.("blob:")) URL.revokeObjectURL(prev);
        return URL.createObjectURL(file);
      });
      setSelectedImage(file);
      const raw = String(entry.confidence).replace(",", ".").replace(/%/g, "").trim();
      const pct = parseFloat(raw);
      const safeProb = Number.isFinite(pct)
        ? Math.min(1, Math.max(0, pct / 100))
        : 0;
      const label = entry.label_raw || entry.flower_name;
      setResult({
        model: {
          name: entry.model_name ?? "—",
          version: entry.model_version ?? "—",
        },
        predictions: [{ label, prob: safeProb }],
        meta: { latency_ms: 0, top_k: 1, image_size: [224, 224] },
      });
      requestAnimationFrame(() => {
        document.getElementById("flower-results")?.scrollIntoView({
          behavior: "smooth",
          block: "start",
        });
      });
    } catch {
      setError("Không mở được ảnh từ lịch sử.");
    }
  }, []);

  const loadFavoriteEntry = useCallback(async (entry) => {
    setError(null);
    try {
      const file = await dataURLToFile(entry.image, `favorite-${entry.id}.jpg`);
      setPreviewUrl((prev) => {
        if (prev?.startsWith?.("blob:")) URL.revokeObjectURL(prev);
        return URL.createObjectURL(file);
      });
      setSelectedImage(file);
      const label = entry.label_raw || entry.flower_name;
      setResult({
        model: { name: "—", version: "—" },
        predictions: [{ label, prob: 1 }],
        meta: { latency_ms: 0, top_k: 1, image_size: [224, 224] },
      });
      requestAnimationFrame(() => {
        document.getElementById("flower-results")?.scrollIntoView({
          behavior: "smooth",
          block: "start",
        });
      });
    } catch {
      setError("Không mở được ảnh từ yêu thích.");
    }
  }, []);

  const handleToggleFavoriteTop = useCallback(async () => {
    const top = result?.predictions?.[0];
    if (!top || !selectedImage) return;
    const mongo = await fetchFlowerFromMongo(top.label);
    const flower = mongo.ok ? mongo.flower : null;
    const partial = {
      flower_name: flower?.common_name ?? top.label,
      scientific_name: flower?.scientific_name ?? "",
      label_raw: top.label,
    };
    let imagePayload = "";
    if (!isFavorite(partial)) {
      try {
        imagePayload = await fileToResizedDataURL(selectedImage);
      } catch {
        return;
      }
    }
    const r = toggleFavorite({ ...partial, image: imagePayload });
    if (r.action === "added") setFavoriteToast("Đã thêm vào yêu thích");
    else if (r.action === "removed") setFavoriteToast("Đã xoá khỏi yêu thích");
  }, [result, selectedImage, isFavorite, toggleFavorite]);

  const handleFavoriteFromHistory = useCallback(
    (entry) => {
      const partial = {
        flower_name: entry.flower_name,
        scientific_name: entry.scientific_name ?? "",
        label_raw: entry.label_raw,
        image: entry.image,
      };
      const r = toggleFavorite(partial);
      if (r.action === "added") setFavoriteToast("Đã thêm vào yêu thích");
      else if (r.action === "removed") setFavoriteToast("Đã xoá khỏi yêu thích");
    },
    [toggleFavorite],
  );

  const handleRemoveFavorite = useCallback((id) => {
    removeFavorite(id);
    setFavoriteToast("Đã xoá khỏi yêu thích");
  }, [removeFavorite]);

  function switchMode(mode) {
    setInputMode(mode);
    handleImageSelect(null);
    setResult(null);
    setError(null);
  }

  async function handlePredict() {
    if (!selectedImage) {
      setError("Vui lòng chọn hoặc chụp ảnh trước.");
      return;
    }
    setIsLoading(true);
    setError(null);
    setResult(null);
    try {
      const img = selectedImage;
      const data = await predict(img, selectedModel, topK);
      setResult(data);
      const top = data.predictions?.[0];
      if (top && img) {
        try {
          const mongo = await fetchFlowerFromMongo(top.label);
          const flower = mongo.ok ? mongo.flower : null;
          const imageDataUrl = await fileToResizedDataURL(img);
          appendHistory({
            image: imageDataUrl,
            flower_name: flower?.common_name ?? top.label,
            scientific_name: flower?.scientific_name ?? "",
            confidence: String((top.prob * 100).toFixed(1)),
            time: new Date().toISOString(),
            label_raw: top.label,
            model_name: data.model?.name,
            model_version: data.model?.version,
          });
        } catch {
          /* bỏ qua nếu resize/localStorage lỗi */
        }
      }
    } catch (err) {
      setError(err.response?.data?.error?.message || "Lỗi không xác định.");
    } finally {
      setIsLoading(false);
    }
  }

  const topFavoritePartial = useMemo(() => {
    const top = result?.predictions?.[0];
    if (!top) return null;
    const flower = mongoByLabel[top.label];
    return {
      flower_name: flower?.common_name ?? top.label,
      scientific_name: flower?.scientific_name ?? "",
      label_raw: top.label,
    };
  }, [result, mongoByLabel]);

  const topResultFavoriteActive = Boolean(
    topFavoritePartial && isFavorite(topFavoritePartial),
  );

  const modelOptions = modelList.map((m) => ({
    value: m.name,
    label: `${m.name} · v${m.version}`,
  }));

  const topKOptions = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10].map((k) => ({
    value: String(k),
    label: `${k} kết quả`,
  }));

  return (
    <div id="flower-workspace" className="relative min-h-screen scroll-mt-28 overflow-x-hidden pb-16">
      <Navbar />
      <AmbientBackground />

      <Motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={spring.smooth}
        className="relative z-10"
      >
        <GlassCard>
          <header className="flex flex-col items-center gap-3 text-center">
            <Motion.div
              initial={{ opacity: 0, scale: 0.92 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={springDelayed(spring.gentle, 0.05)}
              className="inline-flex items-center gap-2 rounded-full border border-violet-300/70 bg-gradient-to-r from-violet-500/12 via-white/80 to-sky-400/15 px-4 py-1.5 text-xs font-semibold uppercase tracking-wider text-violet-800 shadow-sm shadow-indigo-500/10 dark:border-violet-400/35 dark:from-violet-600/25 dark:via-transparent dark:to-cyan-600/20 dark:text-violet-100 dark:shadow-[0_0_24px_-4px_rgba(139,92,246,0.45)]"
            >
              <Sparkles className="h-3.5 w-3.5 text-sky-600 dark:text-cyan-300" />
              Deep Learning Demo
            </Motion.div>
            <Motion.h1
              initial={{ opacity: 0, y: 14 }}
              animate={{ opacity: 1, y: 0 }}
              transition={springDelayed(spring.smooth, 0.1)}
              className="bg-gradient-to-r from-slate-900 via-violet-800 to-sky-700 bg-clip-text text-3xl font-bold tracking-tight text-transparent dark:from-white dark:via-slate-100 dark:to-cyan-100 sm:text-4xl"
            >
              Nhận diện loài hoa
            </Motion.h1>
            <p className="max-w-md text-sm leading-relaxed text-slate-600 dark:text-slate-400">
              Chọn model AI · nhận top-K kết quả với độ tin cậy rõ ràng.
            </p>
          </header>

          <div className="grid gap-5 sm:grid-cols-[1fr_minmax(112px,140px)] sm:items-end">
            <GlassSelect
              label="Model"
              value={selectedModel}
              onChange={setSelectedModel}
              options={modelOptions}
              disabled={modelsLoading}
              hint={
                modelsLoading
                  ? "Đang tải model…"
                  : modelsError || "Chưa có model trong registry"
              }
            />
            <GlassSelect
              label="Top‑K"
              value={String(topK)}
              onChange={(v) => setTopK(Number(v))}
              options={topKOptions}
              disabled={modelsLoading || modelList.length === 0}
            />
          </div>

          <AnimatePresence>
            {modelsError && !modelsLoading && (
              <Motion.p
                initial={{ opacity: 0, y: -10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -8 }}
                transition={spring.soft}
                className="rounded-xl border border-amber-400/50 bg-amber-50/95 px-4 py-3 text-center text-xs text-amber-900 dark:border-amber-500/30 dark:bg-amber-950/30 dark:text-amber-200"
              >
                {modelsError}
              </Motion.p>
            )}
          </AnimatePresence>

          <div className="relative flex rounded-2xl border border-slate-200/90 bg-white/65 p-1.5 backdrop-blur-md dark:border-white/10 dark:bg-black/25">
            <button
              type="button"
              onClick={() => switchMode("upload")}
              className={`relative flex flex-1 items-center justify-center gap-2 rounded-xl py-3 text-sm font-semibold transition-colors ${
                inputMode === "upload"
                  ? "text-slate-900 dark:text-white"
                  : "text-slate-500 hover:text-violet-600 dark:text-slate-500 dark:hover:text-slate-300"
              }`}
            >
              {inputMode === "upload" && (
                <Motion.span
                  layoutId="inputTabGlow"
                  className="absolute inset-0 rounded-xl bg-gradient-to-r from-violet-500/35 via-indigo-500/28 to-sky-400/35 shadow-[inset_0_1px_0_rgba(255,255,255,0.55)] ring-1 ring-violet-400/25 dark:from-violet-600/45 dark:via-indigo-600/35 dark:to-cyan-600/35 dark:shadow-[inset_0_1px_0_rgba(255,255,255,0.12)] dark:ring-white/15"
                  transition={spring.layout}
                />
              )}
              <ImageIcon className="relative z-10 h-4 w-4" />
              <span className="relative z-10">Upload ảnh</span>
            </button>
            <button
              type="button"
              onClick={() => switchMode("webcam")}
              className={`relative flex flex-1 items-center justify-center gap-2 rounded-xl py-3 text-sm font-semibold transition-colors ${
                inputMode === "webcam"
                  ? "text-slate-900 dark:text-white"
                  : "text-slate-500 hover:text-violet-600 dark:text-slate-500 dark:hover:text-slate-300"
              }`}
            >
              {inputMode === "webcam" && (
                <Motion.span
                  layoutId="inputTabGlow"
                  className="absolute inset-0 rounded-xl bg-gradient-to-r from-violet-500/35 via-indigo-500/28 to-sky-400/35 shadow-[inset_0_1px_0_rgba(255,255,255,0.55)] ring-1 ring-violet-400/25 dark:from-violet-600/45 dark:via-indigo-600/35 dark:to-cyan-600/35 dark:shadow-[inset_0_1px_0_rgba(255,255,255,0.12)] dark:ring-white/15"
                  transition={spring.layout}
                />
              )}
              <Video className="relative z-10 h-4 w-4" />
              <span className="relative z-10">Webcam</span>
            </button>
          </div>

          <AnimatePresence mode="wait">
            <Motion.div
              key={inputMode}
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -12 }}
              transition={spring.swap}
              className="flex justify-center"
            >
              {inputMode === "upload" ? (
                <UploadBox
                  previewUrl={previewUrl}
                  onFile={handleImageSelect}
                  onClear={() => handleImageSelect(null)}
                />
              ) : (
                <WebcamPanel
                  previewUrl={previewUrl}
                  onCapture={handleImageSelect}
                  onClear={() => handleImageSelect(null)}
                  hasCapture={Boolean(selectedImage)}
                />
              )}
            </Motion.div>
          </AnimatePresence>

          <GlowButton
            onClick={handlePredict}
            disabled={modelsLoading || modelList.length === 0 || !selectedModel}
            loading={isLoading}
          >
            <Bot className="h-5 w-5" />
            {isLoading ? "Đang suy luận…" : "Chạy Predict"}
          </GlowButton>

          <div className="h-px w-full bg-gradient-to-r from-transparent via-slate-300/80 to-transparent dark:via-white/20" />

          <section id="flower-results" className="scroll-mt-28 space-y-2">
            <div className="flex items-center justify-center gap-2 text-xs font-bold uppercase tracking-[0.16em] text-slate-600 dark:text-slate-500">
              <Flower2 className="h-4 w-4 text-violet-600 dark:text-violet-400" />
              Kết quả
            </div>
            <PredictionPanel
              result={result}
              isLoading={isLoading}
              error={error}
              previewUrl={previewUrl}
              favoriteHeartActive={topResultFavoriteActive}
              favoriteHeartDisabled={isLoading || !previewUrl || !selectedImage}
              onFavoriteHeartToggle={
                result && previewUrl ? handleToggleFavoriteTop : undefined
              }
            />

            {result && (result.predictions?.length ?? 0) >= 2 && (
              <>
                <div className="h-px w-full bg-gradient-to-r from-transparent via-slate-300/80 to-transparent dark:via-white/20" />
                <FlowerComparisonSection
                  predictions={result.predictions}
                  previewUrl={previewUrl}
                  mongoByLabel={mongoByLabel}
                  onSelectFlower={setDetailFlower}
                />
              </>
            )}

            <FlowerDetailCard
              flowerName={detailFlower}
              rankedAlternatives={result?.predictions ?? []}
              mongoByLabel={mongoByLabel}
              onSelectFlower={setDetailFlower}
            />

            <div className="h-px w-full bg-gradient-to-r from-transparent via-slate-300/80 to-transparent dark:via-white/20" />

            <FlowerDistributionMap
              flowerLabel={detailFlower}
              mongoCommonName={detailFlower ? mongoByLabel[detailFlower]?.common_name : null}
            />
          </section>

          <div className="h-px w-full bg-gradient-to-r from-transparent via-slate-300/80 to-transparent dark:via-white/20" />

          <PredictionHistoryPanel
            items={historyItems}
            onSelect={loadHistoryEntry}
            onDelete={removeHistoryItem}
            onClearAll={clearHistory}
            isFavoriteEntry={(entry) =>
              isFavorite({
                flower_name: entry.flower_name,
                scientific_name: entry.scientific_name ?? "",
                label_raw: entry.label_raw,
              })
            }
            onFavoriteToggle={handleFavoriteFromHistory}
          />

          <div className="h-px w-full bg-gradient-to-r from-transparent via-slate-300/80 to-transparent dark:via-white/20" />

          <FavoritesPanel
            items={favoriteItems}
            onSelect={loadFavoriteEntry}
            onRemove={handleRemoveFavorite}
          />
        </GlassCard>
      </Motion.div>

      <AnimatePresence>
        {favoriteToast && (
          <Motion.div
            role="status"
            initial={{ opacity: 0, y: 16, scale: 0.94 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 12, scale: 0.94 }}
            transition={spring.soft}
            className="pointer-events-none fixed bottom-6 left-1/2 z-[100] max-w-[min(92vw,22rem)] -translate-x-1/2 rounded-2xl border border-rose-200/90 bg-white/95 px-5 py-3 text-center text-sm font-semibold text-rose-950 shadow-[0_16px_48px_-12px_rgba(244,63,94,0.35)] backdrop-blur-xl dark:border-rose-500/35 dark:bg-slate-900/95 dark:text-rose-100 dark:shadow-[0_16px_48px_-12px_rgba(0,0,0,0.55)]"
          >
            {favoriteToast}
          </Motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
