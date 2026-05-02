import mongoose from "mongoose";

const careSchema = new mongoose.Schema(
  {
    watering: { type: String, default: "" },
    sunlight: { type: String, default: "" },
    soil: { type: String, default: "" },
  },
  { _id: false }
);

function norm(s) {
  if (s == null || typeof s !== "string") return "";
  return s.trim().toLowerCase();
}

const flowerSchema = new mongoose.Schema(
  {
    name_vi: { type: String, required: true },
    name_en: { type: String, required: true },
    scientific_name: { type: String, required: true },
    description: { type: String, default: "" },
    habitat: { type: String, default: "" },
    care: { type: careSchema, default: () => ({}) },
    meaning: { type: String, default: "" },
    distribution: { type: [String], default: [] },
    name_vi_norm: { type: String, required: true, index: true },
    name_en_norm: { type: String, required: true, index: true },
    scientific_norm: { type: String, required: true, index: true },
  },
  { timestamps: false }
);

flowerSchema.pre("save", function saveNorms() {
  this.name_vi_norm = norm(this.name_vi);
  this.name_en_norm = norm(this.name_en);
  this.scientific_norm = norm(this.scientific_name);
});

/** Public JSON: no internal norm fields */
flowerSchema.methods.toPublicJSON = function toPublicJSON() {
  const o = this.toObject();
  delete o.name_vi_norm;
  delete o.name_en_norm;
  delete o.scientific_norm;
  return o;
};

export const Flower = mongoose.model("Flower", flowerSchema);
