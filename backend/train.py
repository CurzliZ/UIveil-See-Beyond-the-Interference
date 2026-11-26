from __future__ import annotations

import json
from pathlib import Path

import joblib
from sklearn.feature_extraction.text import TfidfVectorizer
from sklearn.neural_network import MLPClassifier
from sklearn.pipeline import Pipeline

from app.config import ARTIFACTS_DIR, MODEL_PATH

DATASET = [
    ("The product is delivered in three to five business days.", "normal"),
    ("This item has standard shipping and no urgency cues.", "normal"),
    ("The interface is clean and easy to understand.", "normal"),
    ("You can compare plans without any pressure.", "normal"),
    ("The page explains the service clearly and directly.", "normal"),
    ("A quick summary helps you choose the right option.", "normal"),
    ("ONLY 2 LEFT in stock.", "scarcity"),
    ("Only a few units remain in the cart.", "scarcity"),
    ("Limited availability — this deal is almost gone.", "scarcity"),
    ("The last few items are selling quickly.", "scarcity"),
    ("There are only a couple left at this price.", "scarcity"),
    ("Almost sold out — secure yours before stock disappears.", "scarcity"),
    ("Offer ends in 04:21.", "urgency"),
    ("Buy now before midnight to lock in the discount.", "urgency"),
    ("This deal expires today.", "urgency"),
    ("Hurry, your timer is running out.", "urgency"),
    ("Act now before the promotion disappears.", "urgency"),
    ("The checkout window closes soon.", "urgency"),
    ("Add premium protection to your order.", "sneaking"),
    ("You may also need this add-on for full coverage.", "sneaking"),
    ("Recommended for your purchase.", "sneaking"),
    ("We think this upgrade may be valuable.", "sneaking"),
    ("Most buyers add protection at checkout.", "sneaking"),
    ("Protect your purchase with this extra feature.", "sneaking"),
    ("No thanks, continue without protection.", "obstruction"),
    ("Skip this step and keep shopping.", "obstruction"),
    ("Decline the add-on to continue.", "obstruction"),
    ("Continue without the upgrade.", "obstruction"),
    ("No thanks, I prefer not to add this.", "obstruction"),
    ("You can skip this if you do not want it.", "obstruction"),
]


def build_model():
    texts = [sample[0] for sample in DATASET]
    labels = [sample[1] for sample in DATASET]

    model = Pipeline(
        steps=[
            (
                "tfidf",
                TfidfVectorizer(
                    stop_words="english",
                    ngram_range=(1, 2),
                    min_df=1,
                    strip_accents="unicode",
                ),
            ),
            (
                "mlp",
                MLPClassifier(
                    hidden_layer_sizes=(128, 64, 32),
                    activation="relu",
                    solver="adam",
                    alpha=1e-4,
                    max_iter=600,
                    random_state=42,
                ),
            ),
        ]
    )
    model.fit(texts, labels)
    return model


def train_model():
    model = build_model()
    ARTIFACTS_DIR.mkdir(exist_ok=True, parents=True)
    joblib.dump(model, MODEL_PATH)
    metadata_path = ARTIFACTS_DIR / "dataset_metadata.json"
    metadata_path.write_text(
        json.dumps(
            {
                "source": "Synthetic demo dataset created for the UIveil hackathon product.",
                "labels": ["normal", "scarcity", "urgency", "sneaking", "obstruction"],
                "sample_count": len(DATASET),
                "model_type": "TF-IDF + MLP deep neural network",
            },
            indent=2,
        ),
        encoding="utf-8",
    )
    return str(MODEL_PATH)


if __name__ == "__main__":
    train_model()
    print(f"Trained UIveil model saved to {MODEL_PATH}")
