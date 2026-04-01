"""
Xuất file .pth ngẫu nhiên (chưa train) để test luồng API end-to-end.
Chạy từ thư mục backend:

    python scripts/export_dummy_weights.py
"""
import json
import os
import sys

import torch
import torch.nn as nn
from torchvision.models import resnet18

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
if ROOT not in sys.path:
    sys.path.insert(0, ROOT)

from services.model_arch import SmallCNN  # noqa: E402

ARTIFACTS_ROOT = os.path.abspath(os.environ.get("MODEL_ARTIFACTS_ROOT", ROOT))


def main():
    reg_path = os.path.join(ROOT, "config", "models_registry.json")
    with open(reg_path, encoding="utf-8") as f:
        registry = json.load(f)

    cls_path = os.path.join(ARTIFACTS_ROOT, "artifacts", "class_names.json")
    with open(cls_path, encoding="utf-8") as f:
        n_cls = len(json.load(f))

    for m in registry["models"]:
        arch = m["architecture"]
        if arch == "resnet18":
            model = resnet18(weights=None)
            model.fc = nn.Linear(model.fc.in_features, n_cls)
        elif arch == "small_cnn":
            model = SmallCNN(n_cls)
        else:
            print("skip unknown arch", arch)
            continue

        out = os.path.join(ARTIFACTS_ROOT, m["weights_path"].replace("/", os.sep))
        os.makedirs(os.path.dirname(out), exist_ok=True)
        torch.save(model.state_dict(), out)
        print("saved", out)

    print("Done. Predict sẽ chạy được nhưng kết quả là ngẫu nhiên (chưa train).")


if __name__ == "__main__":
    main()
