from __future__ import annotations

from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel, Field

from app.ml_model import analyze_elements, ensure_model_ready


class UIElement(BaseModel):
    id: str
    text: str = ""
    tag: str = "div"
    features: dict = Field(default_factory=dict)


app = FastAPI(
    title="UIveil API",
    version="1.0.0",
    description="User interface manipulation analysis API for risk and neutral presentation insights.",
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


@app.on_event("startup")
def startup_event():
    try:
        ensure_model_ready()
    except FileNotFoundError:
        from train import train_model

        train_model()
        ensure_model_ready()


@app.get("/")
def root():
    return {
        "app": "UIveil",
        "tagline": "See Beyond the Interface.",
        "status": "online",
    }


@app.get("/health")
def health():
    return {
        "status": "ok",
        "service": "UIveil",
        "model_ready": True,
    }


@app.post("/scan")
def scan(elements: list[UIElement]):
    if not elements:
        raise HTTPException(status_code=422, detail="No UI elements were provided for analysis.")

    results, overall_risk = analyze_elements([element.model_dump() for element in elements])
    return {
        "results": [
            {
                "id": item["id"],
                "label": item["label"],
                "confidence": item["confidence"],
                "reason": item["reason"],
                "element_text": item["element_text"],
                "element_type": item["element_type"],
            }
            for item in results
        ],
        "overall_risk": overall_risk,
        "detected_count": sum(1 for item in results if item["label"] != "normal"),
    }
