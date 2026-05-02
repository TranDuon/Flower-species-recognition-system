"""Tạo danh sách nhãn khớp thứ tự lớp của tensorflow.keras image_dataset_from_directory.

Thư mục train có tên \"1\"..\"102\" (Oxford labels). TF gán class index theo sort *từ điển*
của tên folder: 1, 10, 100, 101, 102, 11, ... — không phải 1, 2, 3, ...

Chạy: python aitraining/scripts/build_tf_folder_class_names.py
"""
import json
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]  # aitraining
ART = ROOT / "artifacts"
SRC = ART / "class_names.json"
OUT = ART / "class_names_tf_image_dataset_order.json"


def main() -> None:
    canonical = json.loads(SRC.read_text(encoding="utf-8"))
    if len(canonical) != 102:
        raise SystemExit(f"Expected 102 classes in {SRC}, got {len(canonical)}")
    folder_ids = sorted(map(str, range(1, 103)))
    ordered = [canonical[int(fid) - 1] for fid in folder_ids]
    OUT.write_text(json.dumps(ordered, indent=2, ensure_ascii=False) + "\n", encoding="utf-8")
    print(f"Wrote {OUT}")
    print("First 12 (TF class index -> folder name -> label): ")
    for i, fid in enumerate(folder_ids[:12]):
        print(f"  index {i}: folder {fid} -> {ordered[i][:40]}")


if __name__ == "__main__":
    main()
