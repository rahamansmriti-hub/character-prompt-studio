import base64
import json
import os
import urllib.error
import urllib.request
import uuid
from pathlib import Path

from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from fastapi.staticfiles import StaticFiles
from pydantic import BaseModel, Field
from starlette.responses import FileResponse

BACKEND_DIR = Path(__file__).resolve().parent
FRONTEND_DIR = BACKEND_DIR.parent / "fronend"
GENERATED_DIR = BACKEND_DIR / "generated"
GENERATED_DIR.mkdir(parents=True, exist_ok=True)

app = FastAPI(title="Character Studio API")
app.add_middleware(
    CORSMiddleware,
    allow_origins=[
        "http://127.0.0.1:5500",
        "http://localhost:5500",
        "http://127.0.0.1:5501",
        "http://localhost:5501",
    ],
    allow_methods=["GET", "POST"],
    allow_headers=["Content-Type"],
)

ASSETS_DIR = BACKEND_DIR.parent / "assets"
app.mount(
    "/assets",
    StaticFiles(directory=str(ASSETS_DIR)),
    name="assets"
)
class ImageGenerationRequest(BaseModel):
    prompt: str = Field(min_length=1, max_length=5000)


@app.get("/api/health")
def health():
    return {"status": "ok"}
CHARACTER_FILE = BACKEND_DIR / "character.json"


@app.get("/api/characters")
def get_characters():
    if not CHARACTER_FILE.exists():
        raise HTTPException(
            status_code=404,
            detail="character.json file not found."
        )

    try:
        with open(CHARACTER_FILE, "r", encoding="utf-8") as file:
            characters = json.load(file)

        if not isinstance(characters, list):
            raise HTTPException(
                status_code=500,
                detail="Character data must be a list."
            )

        return characters

    except json.JSONDecodeError:
        raise HTTPException(
            status_code=500,
            detail="character.json contains invalid JSON."
        )

@app.post("/api/images/generate")
def generate_image(request: ImageGenerationRequest):
    api_key = os.environ.get("GEMINI_API_KEY")
    if not api_key:
        raise HTTPException(
            status_code=503,
            detail="Google image generation is not configured. Set GEMINI_API_KEY in the server environment and restart the app.",
        )

    model = os.environ.get("GEMINI_IMAGE_MODEL", "gemini-3.1-flash-image")
    payload = json.dumps({"model": model, "input": request.prompt}).encode("utf-8")

    api_request = urllib.request.Request(
        "https://generativelanguage.googleapis.com/v1beta/interactions",
        data=payload,
        headers={
            "x-goog-api-key": api_key,
            "Content-Type": "application/json",
        },
        method="POST",
    )

    try:
        with urllib.request.urlopen(api_request, timeout=180) as response:
            result = json.loads(response.read().decode("utf-8"))
    except urllib.error.HTTPError as error:
        detail = "Google rejected the image request. Check the API key and model access."
        try:
            raw_error = error.read().decode("utf-8")
            error_body = json.loads(raw_error)
            detail = error_body.get("error", {}).get("message", detail)
        except (json.JSONDecodeError, UnicodeDecodeError, AttributeError):
            pass
        raise HTTPException(status_code=502, detail=detail) from error
    except urllib.error.URLError as error:
        raise HTTPException(status_code=502, detail="Could not connect to Google image generation.") from error
    except (json.JSONDecodeError, UnicodeDecodeError) as error:
        raise HTTPException(status_code=502, detail="Google returned an invalid response.") from error

    try:
        b64_data = result["output_image"]["data"]
        image_data = base64.b64decode(b64_data, validate=True)
    except (KeyError, IndexError, TypeError, ValueError) as error:
        raise HTTPException(status_code=502, detail="Google did not return an image. Check that the selected model supports image output.") from error

    mime_type = result.get("output_image", {}).get("mime_type", "image/png")
    extension = "jpg" if mime_type == "image/jpeg" else "png"
    image_name = f"{uuid.uuid4().hex}.{extension}"
    image_path = GENERATED_DIR / image_name
    image_path.write_bytes(image_data)
    return {"image_url": f"/generated/{image_name}"}


@app.get("/")
def home():
    index_file = FRONTEND_DIR / "index.html"
    if not index_file.exists():
        raise HTTPException(status_code=404, detail="frontend/index.html not found.")
    return FileResponse(index_file)


app.mount("/generated", StaticFiles(directory=GENERATED_DIR), name="generated")

if FRONTEND_DIR.exists():
    app.mount("/", StaticFiles(directory=FRONTEND_DIR, html=True), name="frontend")
