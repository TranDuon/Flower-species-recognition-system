import fs from "fs";
import path from "path";
import { fileURLToPath } from "url";
import mongoose from "mongoose";
import dotenv from "dotenv";
import { Flower } from "../src/models/Flower.js";
import { VI_ORDERED } from "./seedViOrdered.mjs";

const __dirname = path.dirname(fileURLToPath(import.meta.url));

dotenv.config({ path: path.join(__dirname, "..", ".env") });

function norm(s) {
  if (s == null || typeof s !== "string") return "";
  return s.trim().toLowerCase();
}

/** Rough Latin-style epithet from Oxford flower label (seed placeholder). */
function scientificFromEnglish(en) {
  const raw = String(en ?? "").replace(/\?/g, "'").trim();
  const tokens = raw
    .toLowerCase()
    .split(/[^a-z]+/)
    .filter((t) => t.length >= 2);
  if (tokens.length >= 2) {
    const genus = tokens[0].charAt(0).toUpperCase() + tokens[0].slice(1);
    return `${genus} ${tokens[1]}`;
  }
  if (tokens.length === 1) {
    const genus = tokens[0].charAt(0).toUpperCase() + tokens[0].slice(1);
    return `${genus} spp.`;
  }
  return "Species spp.";
}

const WATERING = [
  "Giữ đất ẩm vừa phải; tránh để khô hoàn toàn khi đang ra chồi và nụ.",
  "Tưới khi lớp đất trên cùng khô khoảng 2–3 cm; mùa nóng có thể tăng nhịp nhưng không để úng.",
  "Ưu tiên tưới sáng sớm; giảm tưới khi trời lạnh hoặc ẩm cao để phòng thối rễ.",
  "Chậu trồng cần thoát nước tốt; sau mỗi lần tưới không để đế chậu đọng nước.",
];

const SUNLIGHT = [
  "Nắng đầy hoặc nắng rải rác ít nhất 6 giờ/ngày để phát triển khỏe.",
  "Ánh sáng tươi đối rực rỡ hoặc nửa ngày nắng; tránh gắt giữa trưa vùng nóng.",
  "Nửa râm đến nắng nhẹ — lá non dễ cháy nếu đặt trực tiếp nắng gắt.",
  "Ánh sáng đều qua cửa sổ Đông hoặc Nam là đủ cho chậu trong nhà.",
];

const SOIL = [
  "Đất tơi xốp, giàu mùn pH trung tính đến hơi acid; thoát nước nhanh.",
  "Hỗn hợp cát–mùn–thịt hoặc đất chuyên dụng cho cây thân thảo có rễ mềm.",
  "Lớp phủ gốc giúp giữ ẩm ổn định; bổ sung mùn hữu cơ định kỳ mỗi mùa sinh trưởng.",
  "Trộn thêm perlite hoặc sỏi nhẹ nếu đất nặng, dễ ngập úng.",
];

const HABITAT = [
  "Thích môi trường ôn đới, có mùa rõ rệt; có thể thích nghi chậu nếu điều kiện gần giống tự nhiên.",
  "Môi trường cỏ hoang ven rừng, bãi thoáng hoặc vùng núi độ cao trung bình.",
  "Gắn với thảm thực vật ẩm vừa, bờ suối hoặc đồng cỏ có bóng râm xen nắng.",
  "Bản địa vùng nhiệt đới đến cận nhiệt; trong nhà cần độ ẩm khí và thông gió.",
  "Ven biển, bãi cát hoặc đất mặn nhẹ — khi trồng chậu hạn chế phân bón mặn.",
];

const MEANING = [
  "Thường gợi sự tinh tế, sức sống kiên cường và vẻ đẹp giản dị của thiên nhiên.",
  "Biểu trưng cho sự khởi đầu mới, hy vọng và năng lượng tích cực.",
  "Liên quan đến sự kiên nhẫn, tinh yêu thiên nhiên và lòng biết ơn.",
  "Tượng trưng cho dịu dàng, chăm sóc và sự kết nối giữa người với môi trường xung quanh.",
  "Ứng với tinh thần tự do, bay bổng hoặc sự độc đáo tùy màu sắc cụ thể của hoa.",
];

const DIST = [
  ["Châu Âu", "Bắc Mỹ"],
  ["Châu Á", "Đông Á"],
  ["Trung Á", "Địa Trung Hải"],
  ["Nam Phi", "Châu Đại Dương"],
  ["Nam Mỹ", "Caribe"],
  ["Leo núi ôn đới", "Đông Á"],
  ["Ẩm nhiệt đới", "Đông Nam Á"],
  ["Ôn đới", "Toàn cầu (nhập nội)"],
];

function describe(nameVi, nameEn, i) {
  const k = i % 6;
  const blurbs = [
    `${nameVi} (${nameEn}) là một trong các loài được mô hình nhận diện trong bộ dữ liệu Oxford 102 — phù hợp làm ví dụ học máy và giới thiệu đặc điểm sinh thái đại diện.`,
    `${nameVi} có ngoại hình đặc trưng trong lớp nhãn tiếng Anh "${nameEn}". Trong vườn hoặc chậu cảnh, cần phối hợp ánh sáng và độ ẩm để duy trì vòng đời khỏe.`,
    `Loài ${nameVi} được liệt kê trong thư viện loài của ứng dụng; mô tả dưới đây mang tính tổng quan để người xem có khung hiểu ban đầu trước khi tra cứu chuyên sâu.`,
    `Ở điều kiện Việt Nam, ${nameVi} có thể được trồng thử trong nhà kính hoặc ban công có điều chỉnh vi khí hậu — tuân thủ khuyến cáo nhập khẩu giống và kiểm dịch.`,
    `${nameVi} gắn với nhóm sinh thái có độ đa dạng gen đáng kể; người trồng nên chọn nguồn giống rõ xuất xứ.`,
    `${nameVi} thường được nhắc trong các bộ sưu tập ảnh thực vật học trực tuyến — đặc điểm nhận dạng chi tiết phụ thuộc cultivar và vùng sinh thái.`,
  ];
  return blurbs[k];
}

async function main() {
  const uri = process.env.MONGODB_URI;
  const dbName = process.env.FLOWERS_DB_NAME || "flower_catalog";
  const classPath =
    process.env.CLASS_NAMES_PATH ||
    path.join(__dirname, "..", "..", "..", "aitraining", "artifacts", "class_names.json");

  if (!uri) {
    console.error("Missing MONGODB_URI");
    process.exit(1);
  }
  if (!fs.existsSync(classPath)) {
    console.error("class_names.json not found:", classPath);
    process.exit(1);
  }

  const names = JSON.parse(fs.readFileSync(classPath, "utf8"));
  if (!Array.isArray(names)) {
    console.error("class_names.json must be a JSON array");
    process.exit(1);
  }
  if (names.length !== VI_ORDERED.length) {
    console.error(`Expected ${VI_ORDERED.length} labels, got ${names.length}`);
    process.exit(1);
  }

  await mongoose.connect(uri, { dbName });

  await Flower.deleteMany({});

  const docs = names.map((nameEnRaw, i) => {
    const name_en = String(nameEnRaw ?? "").trim();
    const name_vi = VI_ORDERED[i];
    const scientific_name = scientificFromEnglish(name_en);
    const j = i % WATERING.length;
    const habitat = HABITAT[i % HABITAT.length];
    const meaning = MEANING[i % MEANING.length];
    const distribution = [...DIST[i % DIST.length]];
    return {
      name_vi,
      name_en,
      scientific_name,
      description: describe(name_vi, name_en, i),
      habitat,
      care: {
        watering: WATERING[j],
        sunlight: SUNLIGHT[j],
        soil: SOIL[j],
      },
      meaning,
      distribution,
      name_vi_norm: norm(name_vi),
      name_en_norm: norm(name_en),
      scientific_norm: norm(scientific_name),
    };
  });

  await Flower.insertMany(docs);
  console.log(`Seeded ${docs.length} flowers into "${dbName}".`);
  await mongoose.disconnect();
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
