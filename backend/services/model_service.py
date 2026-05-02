import json
import os
from typing import Any, Dict, List, Tuple

import numpy as np
import torch
import torch.nn as nn
import torch.nn.functional as F
from PIL import Image
from torchvision import transforms
from torchvision.models import resnet18

from services.model_arch import SmallCNN

# Type alias: torch pack = (model, class_names, transform)
# keras pack = (model, class_names, input_size, keras_preprocess)


class ModelService:
    """
    Load model theo registry, cache trong RAM, chạy inference trả list [{label, prob}, ...].
    ``artifacts_root``: thư mục gốc để resolve ``weights_path`` / ``class_names_path`` trong registry
    (vd. ``artifacts/cnn_v1.pth`` → ``{artifacts_root}/artifacts/cnn_v1.pth``).
    Mặc định: thư mục backend; hoặc ``MODEL_ARTIFACTS_ROOT``; hoặc ``../aitraining`` nếu có ``aitraining/artifacts``.
    """

    def __init__(self, registry_path: str, artifacts_root: str):
        self._artifacts_root = os.path.abspath(artifacts_root)
        with open(registry_path, encoding="utf-8") as f:
            raw = json.load(f)
        self._default_name = raw.get("default", "")
        self._by_name: Dict[str, Dict[str, Any]] = {}
        for m in raw["models"]:
            self._by_name[m["name"]] = m
        self._cache_torch: Dict[str, Tuple[nn.Module, List[str], transforms.Compose]] = {}
        self._cache_keras: Dict[str, Tuple[Any, List[str], int, str]] = {}

    def list_public_models(self) -> Dict[str, Any]:
        models = [
            {"name": m["name"], "version": m["version"], "framework": m["framework"]}
            for m in self._by_name.values()
        ]
        return {"models": models, "default": self._default_name}

    def is_known_model(self, name: str) -> bool:
        return name in self._by_name

    def get_model_version(self, name: str) -> str:
        return self._by_name[name].get("version", "1.0.0")

    def default_model_name(self) -> str:
        """Tên model mặc định khi client không gửi model_name (theo registry hoặc model đầu tiên)."""
        if self._default_name and self._default_name in self._by_name:
            return self._default_name
        if not self._by_name:
            raise RuntimeError("models_registry.json has no models.")
        return next(iter(self._by_name))

    def _abs(self, rel: str) -> str:
        return os.path.join(self._artifacts_root, rel.replace("/", os.sep))

    def _load_class_names(self, rel_path: str) -> List[str]:
        path = self._abs(rel_path)
        if not os.path.isfile(path):
            raise FileNotFoundError(f"Missing class names file: {path}")
        low = path.lower()
        if low.endswith(".txt"):
            with open(path, encoding="utf-8") as f:
                names = [ln.strip() for ln in f.readlines()]
            names = [n for n in names if n]
            if not names:
                raise ValueError("class_names.txt must contain at least one non-empty line.")
            return names
        with open(path, encoding="utf-8") as f:
            data = json.load(f)
        if not isinstance(data, list) or not data:
            raise ValueError("class_names JSON must be a non-empty list of strings.")
        return [str(x) for x in data]

    def _build_model(self, arch: str, num_classes: int) -> nn.Module:
        if arch == "resnet18":
            m = resnet18(weights=None)
            m.fc = nn.Linear(m.fc.in_features, num_classes)
            return m
        if arch == "small_cnn":
            return SmallCNN(num_classes)
        raise ValueError(f"Unknown architecture: {arch}")

    def _load_weights(self, model: nn.Module, weights_path: str) -> nn.Module:
        if not os.path.isfile(weights_path):
            raise FileNotFoundError(f"Missing weights file: {weights_path}")
        try:
            ckpt = torch.load(weights_path, map_location="cpu", weights_only=False)
        except TypeError:
            ckpt = torch.load(weights_path, map_location="cpu")
        if isinstance(ckpt, nn.Module):
            return ckpt.eval()
        if isinstance(ckpt, dict) and "state_dict" in ckpt:
            ckpt = ckpt["state_dict"]
        model.load_state_dict(ckpt, strict=True)
        return model.eval()

    def _ensure_loaded_torch(self, model_name: str) -> Tuple[nn.Module, List[str], transforms.Compose]:
        if model_name in self._cache_torch:
            return self._cache_torch[model_name]

        cfg = self._by_name[model_name]
        class_names = self._load_class_names(cfg["class_names_path"])
        n_cls = len(class_names)
        arch = cfg["architecture"]
        input_size = int(cfg.get("input_size", 224))

        model = self._build_model(arch, n_cls)
        wpath = self._abs(cfg["weights_path"])
        model = self._load_weights(model, wpath)

        tfm = transforms.Compose(
            [
                transforms.Resize((input_size, input_size)),
                transforms.ToTensor(),
                transforms.Normalize(
                    mean=[0.485, 0.456, 0.406],
                    std=[0.229, 0.224, 0.225],
                ),
            ]
        )

        self._cache_torch[model_name] = (model, class_names, tfm)
        return self._cache_torch[model_name]

    def _keras_preprocess_mode(self, cfg: Dict[str, Any]) -> str:
        """scale: resize + /255. imagenet_resnet50 / imagenet_resnet: preprocess_input ImageNet (ảnh RGB 0–255),
        khớp train_resnet50.py + predict.py và train_variants.py (v7)."""
        v = str(cfg.get("keras_preprocess", "scale")).strip().lower()
        if v in ("scale", "imagenet_resnet50", "imagenet_resnet"):
            return v
        raise ValueError(
            "Unsupported keras_preprocess. Dùng 'scale', 'imagenet_resnet50', hoặc 'imagenet_resnet'."
        )

    def _ensure_loaded_keras(self, model_name: str) -> Tuple[Any, List[str], int, str]:
        if model_name in self._cache_keras:
            return self._cache_keras[model_name]

        try:
            import tensorflow as tf
        except ImportError as e:
            raise RuntimeError(
                "Cần cài TensorFlow để chạy model Keras: pip install tensorflow"
            ) from e

        cfg = self._by_name[model_name]
        class_names = self._load_class_names(cfg["class_names_path"])
        wpath = self._abs(cfg["weights_path"])
        if not os.path.isfile(wpath):
            raise FileNotFoundError(f"Missing Keras model file: {wpath}")

        model = tf.keras.models.load_model(wpath, compile=False)
        input_size = int(cfg.get("input_size", 224))
        pre = self._keras_preprocess_mode(cfg)
        self._cache_keras[model_name] = (model, class_names, input_size, pre)
        return self._cache_keras[model_name]

    def _framework(self, cfg: Dict[str, Any]) -> str:
        return str(cfg.get("framework", "pytorch")).lower()

    def predict(self, image: Image.Image, model_name: str, top_k: int) -> List[Dict[str, Any]]:
        if model_name not in self._by_name:
            raise ValueError(f"Unknown model: {model_name}")

        cfg = self._by_name[model_name]
        fw = self._framework(cfg)

        if fw == "keras":
            return self._predict_keras(image, model_name, top_k)

        model, class_names, tfm = self._ensure_loaded_torch(model_name)
        x = tfm(image).unsqueeze(0)

        with torch.no_grad():
            logits = model(x)
            probs = F.softmax(logits, dim=1)[0]

        k = max(1, min(int(top_k), len(class_names)))
        vals, idxs = torch.topk(probs, k)
        return [
            {"label": class_names[i.item()], "prob": round(float(v.item()), 4)}
            for v, i in zip(vals, idxs)
        ]

    def _predict_keras(self, image: Image.Image, model_name: str, top_k: int) -> List[Dict[str, Any]]:
        import tensorflow as tf

        model, class_names, input_size, pre_mode = self._ensure_loaded_keras(model_name)
        img = image.convert("RGB").resize((input_size, input_size))
        hwc = np.asarray(img, dtype=np.float32)
        if pre_mode == "scale":
            batch = np.expand_dims(hwc / 255.0, axis=0)
        elif pre_mode == "imagenet_resnet50":
            from tensorflow.keras.applications.resnet50 import preprocess_input as keras_preprocess_input

            batch = keras_preprocess_input(np.expand_dims(hwc, axis=0))
        else:
            # train_variants.py: tf.keras.applications.resnet.preprocess_input
            from tensorflow.keras.applications.resnet import preprocess_input as keras_preprocess_input

            batch = keras_preprocess_input(np.expand_dims(hwc, axis=0))

        out = model(batch, training=False).numpy()[0]
        s = float(out.sum())
        if 0.99 <= s <= 1.01:
            probs = out.astype(np.float64)
        else:
            probs = tf.nn.softmax(out).numpy()

        k = max(1, min(int(top_k), len(class_names)))
        idxs = np.argsort(-probs)[:k]
        return [
            {"label": class_names[int(i)], "prob": round(float(probs[int(i)]), 4)}
            for i in idxs
        ]
