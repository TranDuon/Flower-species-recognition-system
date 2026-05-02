import os
import time
from io import BytesIO

from flask import current_app, jsonify, request
from werkzeug.datastructures import FileStorage

from api import api_blueprint
from services.gemini_flower_info import fetch_flower_from_gemini
from utils.image_utils import read_image_rgb

ALLOWED_EXT = {"jpg", "jpeg", "png", "webp"}
MAX_BYTES = 10 * 1024 * 1024


def _model_svc():
    return current_app.config["MODEL_SERVICE"]


def _operational_logger():
    return current_app.config.get("OPERATIONAL_LOGGER")


@api_blueprint.route("/health", methods=["GET"])
def health():
    olog = current_app.config.get("OPERATIONAL_LOGGER")
    mongo_log_active = bool(olog is not None and getattr(olog, "enabled", False))
    return jsonify(
        {
            "status": "ok",
            "mongo_operational_log_active": mongo_log_active,
            "mongo_log_db": os.environ.get("MONGODB_DATABASE", "deep_learning_app"),
            "mongo_log_collection": os.environ.get("MONGODB_COLLECTION", "prediction_logs"),
        }
    )


@api_blueprint.route("/models", methods=["GET"])
def get_models():
    return jsonify(_model_svc().list_public_models())


@api_blueprint.route("/predict", methods=["POST"])
def predict():
    if "file" not in request.files:
        return jsonify({"error": {"code": "MISSING_FILE", "message": "No file provided."}}), 400

    file = request.files["file"]
    if file.filename == "":
        return jsonify({"error": {"code": "EMPTY_FILE", "message": "File name is empty."}}), 400

    ext = file.filename.rsplit(".", 1)[-1].lower() if "." in file.filename else ""
    if ext not in ALLOWED_EXT:
        return jsonify(
            {"error": {"code": "INVALID_FORMAT", "message": f"Allowed: {', '.join(sorted(ALLOWED_EXT))}."}}
        ), 400

    file.stream.seek(0, os.SEEK_END)
    size = file.stream.tell()
    file.stream.seek(0)
    if size > MAX_BYTES:
        return jsonify({"error": {"code": "FILE_TOO_LARGE", "message": "Max upload 10MB."}}), 400

    svc = _model_svc()
    model_name = request.form.get("model_name") or svc.default_model_name()
    try:
        top_k = int(request.form.get("top_k", 3))
    except ValueError:
        return jsonify({"error": {"code": "INVALID_TOP_K", "message": "top_k must be an integer."}}), 400

    if not svc.is_known_model(model_name):
        return jsonify({"error": {"code": "UNKNOWN_MODEL", "message": f"Model '{model_name}' is not registered."}}), 400

    file.stream.seek(0)
    raw_bytes = file.stream.read()
    wrapped = FileStorage(
        stream=BytesIO(raw_bytes),
        filename=file.filename,
        content_type=file.content_type,
    )
    try:
        image = read_image_rgb(wrapped)
        image.load()
    except Exception:
        return jsonify({"error": {"code": "INVALID_IMAGE", "message": "File is not a valid image."}}), 400

    t0 = time.perf_counter()
    try:
        predictions = svc.predict(image, model_name, top_k)
    except FileNotFoundError as e:
        return jsonify(
            {"error": {"code": "MODEL_WEIGHTS_MISSING", "message": str(e)}}
        ), 503
    except ValueError as e:
        return jsonify({"error": {"code": "PREDICT_ERROR", "message": str(e)}}), 400
    except RuntimeError as e:
        return jsonify({"error": {"code": "MODEL_LOAD_ERROR", "message": str(e)}}), 500

    latency_ms = round((time.perf_counter() - t0) * 1000)
    version = svc.get_model_version(model_name)

    olog = _operational_logger()
    if olog is not None and olog.enabled:
        olog.log_success(
            predictions=predictions,
            model_name=model_name,
            model_version=version,
            latency_ms=latency_ms,
            top_k=len(predictions),
            raw_bytes=raw_bytes,
            ext=ext,
            original_filename=file.filename or "",
            client_ip=request.remote_addr,
        )

    return jsonify(
        {
            "model": {"name": model_name, "version": version},
            "predictions": predictions,
            "meta": {"latency_ms": latency_ms, "top_k": len(predictions), "image_size": [224, 224]},
        }
    )


@api_blueprint.route("/flower-info", methods=["POST"])
def flower_info():
    """
    Proxy to Gemini for structured flower encyclopedia data.
    Frontend handles local DB + localStorage cache first to minimize calls.
    """
    payload = request.get_json(silent=True) or {}
    name = (payload.get("flower_name") or payload.get("name") or "").strip()
    if not name:
        return jsonify({"error": {"code": "MISSING_NAME", "message": "flower_name is required."}}), 400

    if not os.environ.get("GEMINI_API_KEY"):
        return jsonify(
            {
                "error": {
                    "code": "GEMINI_UNAVAILABLE",
                    "message": "Flower info API is not configured (missing GEMINI_API_KEY).",
                }
            }
        ), 503

    try:
        flower = fetch_flower_from_gemini(name)
        return jsonify({"flower": flower, "source": "gemini"})
    except ValueError as e:
        return jsonify({"error": {"code": "GEMINI_PARSE_ERROR", "message": str(e)}}), 502
    except RuntimeError as e:
        return jsonify({"error": {"code": "GEMINI_CONFIG_ERROR", "message": str(e)}}), 503
    except Exception as e:  # pragma: no cover
        return jsonify({"error": {"code": "GEMINI_ERROR", "message": str(e)}}), 502
