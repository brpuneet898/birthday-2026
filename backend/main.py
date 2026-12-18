"""Kamnaa and Puneet - Happy 24th  |  FastAPI backend.

Run from the project root:
    uvicorn backend.main:app --reload
"""
import json
from datetime import date
from pathlib import Path

from fastapi import FastAPI
from fastapi.responses import FileResponse, JSONResponse
from fastapi.staticfiles import StaticFiles

ROOT = Path(__file__).resolve().parent.parent
FRONTEND = ROOT / "frontend"
STORY_FILE = Path(__file__).resolve().parent / "story.json"

app = FastAPI(title="Kamnaa and Puneet - Happy 24th", docs_url=None, redoc_url=None)


@app.get("/api/health")
def health():
    return {"status": "ok", "message": "made with love"}


@app.get("/api/story")
def story():
    """All captions / texts / timings live in story.json - edit them freely."""
    with open(STORY_FILE, encoding="utf-8") as f:
        return JSONResponse(json.load(f), headers={"Cache-Control": "no-store"})


@app.get("/api/today")
def today():
    """Server date + days left until the birthday (negative once it has passed)."""
    birthday = date(2026, 12, 19)
    now = date.today()
    return {"today": now.isoformat(), "days_to_birthday": (birthday - now).days}


@app.get("/")
def index():
    return FileResponse(FRONTEND / "index.html", headers={"Cache-Control": "no-cache"})


app.mount("/", StaticFiles(directory=FRONTEND), name="frontend")
