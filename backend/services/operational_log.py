"""Ghi log vận hành (MongoDB) và tùy chọn lưu ảnh upload dưới var/uploads/."""

from __future__ import annotations

import json
import logging
import os
from datetime import datetime, timezone
from typing import Any, Dict, List, Optional
from uuid import uuid4

from pymongo import MongoClient
from pymongo.collection import Collection

logger = logging.getLogger(__name__)


def _utc_now() -> datetime:
    return datetime.now(timezone.utc)


def save_upload_bytes(upload_root: str, raw: bytes, ext: str) -> str:
    """Lưu bytes vào ``upload_root``/YYYY/MM/DD/<uuid>.<ext>; trả đường dẫn tương đối dùng /."""
    now = _utc_now()
    rel = f"{now.year:04d}/{now.month:02d}/{now.day:02d}/{uuid4().hex}.{ext}"
    full = os.path.join(upload_root, *rel.split("/"))
    os.makedirs(os.path.dirname(full), exist_ok=True)
    with open(full, "wb") as f:
        f.write(raw)
    return rel


class OperationalLogger:
    """
    Nếu khởi tạo thất bại kết nối Mongo, ``enabled`` tắt và mọi log thành no-op.
    Lỗi insert được nuốt (log exception) để không ảnh hưởng response predict.
    """

    def __init__(
        self,
        mongo_uri: str,
        database: str,
        collection_name: str,
        upload_root: str,
        save_uploads: bool,
    ) -> None:
        self._mongo_uri = mongo_uri
        self._database = database
        self._collection_name = collection_name
        self._save_uploads = save_uploads
        self._upload_root = os.path.abspath(upload_root)
        self._client: Optional[MongoClient] = None
        self._coll: Optional[Collection] = None
        self.enabled = False
        self._reconnect_attempted = False

        self._connect_or_disable()

    def _connect_or_disable(self) -> None:
        try:
            if self._client is not None:
                self._client.close()
            self._client = MongoClient(self._mongo_uri, serverSelectionTimeoutMS=8000)
            self._client.admin.command("ping")
            self._coll = self._client[self._database][self._collection_name]
            self._coll.create_index([("created_at", -1)])
            self.enabled = True
            os.makedirs(self._upload_root, exist_ok=True)
            logger.info(
                "OperationalLogger OK → db=%s coll=%s",
                self._database,
                self._collection_name,
            )
        except Exception as e:
            logger.warning("OperationalLogger disabled (Mongo unavailable): %s", e)
            self._client = None
            self._coll = None
            self.enabled = False

    def close(self) -> None:
        if self._client is not None:
            self._client.close()
            self._client = None
            self._coll = None
            self.enabled = False

    def log_success(
        self,
        *,
        predictions: List[Dict[str, Any]],
        model_name: str,
        model_version: str,
        latency_ms: int,
        top_k: int,
        raw_bytes: bytes,
        ext: str,
        original_filename: str,
        client_ip: Optional[str],
    ) -> None:
        if not self.enabled and not self._reconnect_attempted:
            self._reconnect_attempted = True
            logger.info("OperationalLogger: retrying Mongo connection once before insert")
            self._connect_or_disable()

        if not self.enabled or self._coll is None:
            return

        image_rel: Optional[str] = None
        if self._save_uploads and raw_bytes:
            try:
                image_rel = save_upload_bytes(self._upload_root, raw_bytes, ext)
            except OSError as e:
                logger.warning("save upload failed: %s", e)

        try:
            safe_predictions: Any = json.loads(json.dumps(predictions))
        except (TypeError, ValueError):
            safe_predictions = predictions

        doc: Dict[str, Any] = {
            "created_at": _utc_now(),
            "status": "success",
            "model_name": model_name,
            "model_version": model_version,
            "top_k": top_k,
            "predictions": safe_predictions,
            "latency_ms": latency_ms,
            "client_ip": client_ip,
            "image_storage_path": image_rel,
            "original_filename": (original_filename or "")[:512],
            "size_bytes": len(raw_bytes),
        }

        try:
            self._coll.insert_one(doc)
        except Exception:
            logger.exception("operational log insert_one failed")


def build_operational_logger_from_env(base_dir: str) -> Optional[OperationalLogger]:
    """Đọc biến môi trường; trả ``None`` nếu tắt hoặc thiếu cấu hình."""
    flag = os.environ.get("ENABLE_OPERATIONAL_LOG", "").strip().lower()
    if flag not in ("1", "true", "yes", "on"):
        return None

    uri = os.environ.get("MONGODB_URI", "").strip()
    if not uri:
        logger.warning("ENABLE_OPERATIONAL_LOG is set but MONGODB_URI is empty; skipping operational log.")
        return None

    database = os.environ.get("MONGODB_DATABASE", "deep_learning_app").strip()
    collection = os.environ.get("MONGODB_COLLECTION", "prediction_logs").strip()
    upload_root = os.environ.get(
        "UPLOAD_STORAGE_DIR",
        os.path.join(base_dir, "var", "uploads"),
    )
    save_flag = os.environ.get("SAVE_UPLOADED_IMAGES", "").strip().lower()
    save_uploads = save_flag in ("1", "true", "yes", "on")

    return OperationalLogger(uri, database, collection, upload_root, save_uploads)
