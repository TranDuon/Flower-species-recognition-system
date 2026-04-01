import os
import time

from flask import current_app, jsonify, request

from api import api_blueprint
from utils.image_utils import read_image_rgb

ALLOWED_EXT = {"jpg", "jpeg", "png", "webp"}
MAX_BYTES = 10 * 1024 * 1024


def _model_svc():
    return current_app.config["MODEL_SERVICE"]


@api_blueprint.route("/health", methods=["GET"])
def health():
    return jsonify({"status": "ok"})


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

    model_name = request.form.get("model_name", "resnet18_v1")
    try:
        top_k = int(request.form.get("top_k", 3))
    except ValueError:
        return jsonify({"error": {"code": "INVALID_TOP_K", "message": "top_k must be an integer."}}), 400

    svc = _model_svc()
    if not svc.is_known_model(model_name):
        return jsonify({"error": {"code": "UNKNOWN_MODEL", "message": f"Model '{model_name}' is not registered."}}), 400

    try:
        image = read_image_rgb(file)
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

    return jsonify(
        {
            "model": {"name": model_name, "version": version},
            "predictions": predictions,
            "meta": {"latency_ms": latency_ms, "top_k": len(predictions), "image_size": [224, 224]},
        }
    )
