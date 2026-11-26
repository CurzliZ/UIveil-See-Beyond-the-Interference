from pathlib import Path

BASE_DIR = Path(__file__).resolve().parent.parent
ARTIFACTS_DIR = BASE_DIR / "artifacts"
MODEL_PATH = ARTIFACTS_DIR / "ui_classifier.joblib"

ARTIFACTS_DIR.mkdir(exist_ok=True, parents=True)
