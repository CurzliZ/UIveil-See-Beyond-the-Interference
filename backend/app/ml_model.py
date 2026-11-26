import re
from pathlib import Path

import joblib
import numpy as np

from app.config import MODEL_PATH

LABELS = ["normal", "scarcity", "urgency", "sneaking", "obstruction"]

LABEL_REASONS = {
    "normal": "The text is neutral and does not strongly resemble a persuasive pattern.",
    "scarcity": "The model identified language associated with limited availability or scarcity pressure.",
    "urgency": "The model identified timing or urgency language that may prompt faster action.",
    "sneaking": "The model identified an add-on or hidden preference pattern designed to influence a purchasing choice.",
    "obstruction": "The model identified a framing pattern that reduces the visibility of alternative actions.",
}

KEYWORD_MAP = {
    "scarcity": [
        "only 2 left",
        "limited stock",
        "almost gone",
        "sell out",
        "few left",
        "last few",
        "limited time",
        "low stock",
    ],
    "urgency": [
        "offer ends",
        "expires in",
        "hurry",
        "before midnight",
        "today only",
        "buy now",
        "time sensitive",
    ],
    "sneaking": [
        "add premium protection",
        "recommended",
        "you may also need",
        "extra coverage",
        "protect your order",
        "add-on",
    ],
    "obstruction": [
        "no thanks",
        "continue without",
        "skip this",
        "decline",
        "not required",
        "optional",
    ],
}


def clean_text(text: str) -> str:
    if not text:
        return ""
    text = str(text).lower()
    text = re.sub(r"[^a-z0-9\s]+", " ", text)
    text = re.sub(r"\s+", " ", text).strip()
    return text


def element_text(item: dict) -> str:
    if isinstance(item, dict):
        for key in ("text", "label", "content", "value"):
            value = item.get(key)
            if value:
                return str(value)
        return str(item.get("id", ""))
    return str(item)


def predict_from_text(raw_text: str):
    model = joblib.load(MODEL_PATH)
    text = clean_text(raw_text)
    if not text:
        return {"label": "normal", "confidence": 0.15, "reason": LABEL_REASONS["normal"]}
    proba = model.predict_proba([text])[0]
    index = int(np.argmax(proba))
    label = LABELS[index]
    confidence = float(proba[index])
    return {"label": label, "confidence": confidence, "reason": LABEL_REASONS[label]}


def ensure_model_ready():
    if not MODEL_PATH.exists():
        raise FileNotFoundError("Model artifact is missing. Run the training script first.")
    try:
        joblib.load(MODEL_PATH)
    except Exception as exc:  # pragma: no cover - defensive guard
        raise RuntimeError(f"Unable to load model: {exc}") from exc


def analyze_elements(elements):
    if not elements:
        return [], 12

    predicted = []
    risk_scores = []

    for item in elements:
        text = element_text(item)
        prediction = predict_from_text(text)
        label = prediction["label"]
        confidence = float(prediction["confidence"])
        confidence_pct = round(confidence * 100)

        if label != "normal":
            risk_scores.append(confidence)

        tag = (item or {}).get("tag") or "div"
        features = (item or {}).get("features") or {}
        if label == "normal":
            reason = LABEL_REASONS["normal"]
        else:
            reason = prediction["reason"]

        predicted.append(
            {
                "id": str((item or {}).get("id") or "element"),
                "label": label,
                "confidence": round(confidence, 2),
                "confidence_pct": confidence_pct,
                "element_text": text,
                "element_type": tag,
                "reason": reason,
                "features": features,
            }
        )

    if risk_scores:
        avg_signal = float(np.mean(risk_scores))
        detected_count = sum(1 for item in predicted if item["label"] != "normal")
        overall_risk = min(96, max(16, int(round(avg_signal * 100 * 0.75 + detected_count * 9))))
    else:
        overall_risk = 14

    return predicted, overall_risk
