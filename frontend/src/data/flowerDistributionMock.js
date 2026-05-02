/**
 * Mock phân bố — không gọi API. Khớp `common_name` (từ MongoDB qua props parent).
 * @typedef {{ regions: string[], blurb: string }} FlowerDistributionRecord
 */

/** @type {Record<string, FlowerDistributionRecord>} */
export const FLOWER_DISTRIBUTION_MAP = {
  "Hoa hồng": {
    regions: ["Châu Âu", "Châu Á", "Bắc Mỹ"],
    blurb:
      "Loài hoa này phổ biến ở khí hậu ôn đới — được nhân giống và trồng rộng khắp ba khu vực nhờ giống lai đa dạng và giá trị thương mại.",
  },
  "Hoa lan": {
    regions: ["Đông Nam Á"],
    blurb:
      "Nhiều loài lan đặc hữu và được thương mại hóa mạnh tại Đông Nam Á — khí hậu ẩm ấm và tán rừng phù hợp sinh thái phụ sinh.",
  },
  "Hoa hướng dương": {
    regions: ["Bắc Mỹ"],
    blurb:
      "Nguồn gốc Bắc Mỹ — cánh đồng nắng và thảo nguyên; sau đó được du nhập khắp thế giới làm cây một năm và hạt lương thực.",
  },
  "Hoa tulip": {
    regions: ["Châu Âu"],
    blurb:
      "Trung tâm nhân giống hiện đại gắn với ôn đới châu Âu — củ ngủ đông và luống hoa nổi tiếng (đặc biệt Hà Lan).",
  },
  "Hoa cúc": {
    regions: ["Châu Á"],
    blurb:
      "Nhiều loài cúc và họ Cúc thích nghi vùng ôn đới đến cận nhiệt đới châu Á — phổ biến trong vườn và thảm cỏ đô thị.",
  },
};

/** Ánh xạ tên hiển thị khác → khóa trong FLOWER_DISTRIBUTION_MAP */
export const DISTRIBUTION_NAME_ALIASES = {
  "Hoa cúc họng đồng": "Hoa cúc",
};

/** Gradient stops cho vùng active (SVG linearGradient) */
export const REGION_GRADIENT_STOPS = {
  "Châu Âu": [
    { offset: "0%", color: "#faf5ff", opacity: 0.96 },
    { offset: "38%", color: "#c4b5fd", opacity: 0.92 },
    { offset: "72%", color: "#8b5cf6", opacity: 0.88 },
    { offset: "100%", color: "#5b21b6", opacity: 0.62 },
  ],
  "Châu Á": [
    { offset: "0%", color: "#eff6ff", opacity: 0.96 },
    { offset: "40%", color: "#93c5fd", opacity: 0.9 },
    { offset: "75%", color: "#2563eb", opacity: 0.85 },
    { offset: "100%", color: "#1e3a8a", opacity: 0.58 },
  ],
  "Bắc Mỹ": [
    { offset: "0%", color: "#ecfeff", opacity: 0.96 },
    { offset: "42%", color: "#67e8f9", opacity: 0.9 },
    { offset: "78%", color: "#0891b2", opacity: 0.84 },
    { offset: "100%", color: "#164e63", opacity: 0.58 },
  ],
  "Đông Nam Á": [
    { offset: "0%", color: "#ecfdf5", opacity: 0.96 },
    { offset: "45%", color: "#6ee7b7", opacity: 0.9 },
    { offset: "100%", color: "#047857", opacity: 0.62 },
  ],
};

/** Viền phát sáng / halo — khớp label */
export const REGION_GLOW_RGB = {
  "Châu Âu": "167, 139, 250",
  "Châu Á": "96, 165, 250",
  "Bắc Mỹ": "34, 211, 238",
  "Đông Nam Á": "52, 211, 153",
};

/** Theme khu vực — legend UI */
export const REGION_THEME = {
  "Châu Âu": {
    legendClass:
      "border-violet-300/70 bg-violet-500/15 text-violet-900 dark:border-violet-500/35 dark:bg-violet-950/35 dark:text-violet-100",
    dotClass: "bg-violet-500 shadow-[0_0_12px_rgba(139,92,246,0.85)]",
  },
  "Châu Á": {
    legendClass:
      "border-blue-300/75 bg-blue-500/14 text-blue-950 dark:border-blue-500/35 dark:bg-blue-950/35 dark:text-blue-100",
    dotClass: "bg-blue-500 shadow-[0_0_12px_rgba(59,130,246,0.85)]",
  },
  "Bắc Mỹ": {
    legendClass:
      "border-cyan-300/75 bg-cyan-500/14 text-cyan-950 dark:border-cyan-500/35 dark:bg-cyan-950/35 dark:text-cyan-100",
    dotClass: "bg-cyan-500 shadow-[0_0_12px_rgba(6,182,212,0.85)]",
  },
  "Đông Nam Á": {
    legendClass:
      "border-emerald-300/75 bg-emerald-500/14 text-emerald-950 dark:border-emerald-500/35 dark:bg-emerald-950/35 dark:text-emerald-100",
    dotClass: "bg-emerald-500 shadow-[0_0_12px_rgba(16,185,129,0.85)]",
  },
};

/** Vùng không active — gradient slate (ổn trên nền sáng/tối) */
export const REGION_INACTIVE_GRADIENT_STOPS = [
  { offset: "0%", color: "#94a3b8", opacity: 0.14 },
  { offset: "55%", color: "#64748b", opacity: 0.22 },
  { offset: "100%", color: "#334155", opacity: 0.36 },
];

/** id SVG ↔ nhãn tiếng Việt */
export const SVG_REGION_DEFS = [
  {
    id: "north-america",
    label: "Bắc Mỹ",
    path: "M 72 142 L 248 88 L 292 168 L 268 268 L 156 292 L 72 236 Z",
  },
  {
    id: "europe",
    label: "Châu Âu",
    path: "M 418 118 L 492 96 L 518 156 L 486 206 L 428 196 Z",
  },
  {
    id: "asia",
    label: "Châu Á",
    path: "M 498 82 L 798 104 L 832 218 L 786 314 L 548 298 L 472 176 Z",
  },
  {
    id: "south-east-asia",
    label: "Đông Nam Á",
    path: "M 628 254 L 738 238 L 762 318 L 684 342 L 598 312 Z",
  },
];

/**
 * @param {string | null | undefined} commonName tên tiếng Việt (MongoDB / props)
 * @param {string | null | undefined} rawLabel nhãn model
 * @returns {{ flowerKey: string, regions: string[], blurb: string } | null}
 */
export function resolveDistributionEntry(commonName, rawLabel) {
  const aliasResolved =
    commonName && DISTRIBUTION_NAME_ALIASES[commonName]
      ? DISTRIBUTION_NAME_ALIASES[commonName]
      : commonName;

  if (aliasResolved && FLOWER_DISTRIBUTION_MAP[aliasResolved]) {
    const rec = FLOWER_DISTRIBUTION_MAP[aliasResolved];
    return { flowerKey: aliasResolved, regions: rec.regions, blurb: rec.blurb };
  }

  const tryKeys = [commonName, rawLabel].filter(Boolean);
  for (const k of tryKeys) {
    if (k && FLOWER_DISTRIBUTION_MAP[k]) {
      const rec = FLOWER_DISTRIBUTION_MAP[k];
      return { flowerKey: k, regions: rec.regions, blurb: rec.blurb };
    }
  }

  const lower = (aliasResolved || rawLabel || "").toLowerCase().trim();
  if (lower.length < 3) return null;

  for (const key of Object.keys(FLOWER_DISTRIBUTION_MAP)) {
    const short = key.toLowerCase().replace(/^hoa\s+/u, "");
    if (
      lower.includes(short) ||
      (short.length >= 4 && lower.slice(0, 16).length >= 4 && short.includes(lower.slice(0, 12)))
    ) {
      const rec = FLOWER_DISTRIBUTION_MAP[key];
      return { flowerKey: key, regions: rec.regions, blurb: rec.blurb };
    }
  }

  return null;
}
