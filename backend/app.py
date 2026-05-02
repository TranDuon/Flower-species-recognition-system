import atexit
import os

from flask import Flask
from flask_cors import CORS

from api import api_blueprint
from services.model_service import ModelService
from services.operational_log import build_operational_logger_from_env

BASE = os.path.dirname(os.path.abspath(__file__))
REGISTRY = os.path.join(BASE, "config", "models_registry.json")

_REPO_ROOT = os.path.dirname(BASE)
_AITRAINING = os.path.join(_REPO_ROOT, "aitraining")
if os.environ.get("MODEL_ARTIFACTS_ROOT"):
    ARTIFACTS_ROOT = os.path.abspath(os.environ["MODEL_ARTIFACTS_ROOT"])
elif os.path.isdir(os.path.join(_AITRAINING, "artifacts")):
    ARTIFACTS_ROOT = os.path.abspath(_AITRAINING)
else:
    ARTIFACTS_ROOT = os.path.abspath(BASE)

app = Flask(__name__)
CORS(app)
app.config["MODEL_SERVICE"] = ModelService(REGISTRY, ARTIFACTS_ROOT)

_olog = build_operational_logger_from_env(BASE)
app.config["OPERATIONAL_LOGGER"] = _olog
if _olog is not None:
    atexit.register(_olog.close)

app.register_blueprint(api_blueprint, url_prefix="/api")

if __name__ == "__main__":
    app.run(debug=True, port=5000)
