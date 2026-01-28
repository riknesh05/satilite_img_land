from fastapi import FastAPI, UploadFile, File
from fastapi.middleware.cors import CORSMiddleware
import cv2, base64, numpy as np
from change_detector import analyze
import os
from dotenv import load_dotenv

load_dotenv()

app = FastAPI()

# Configure CORS - use environment variable for frontend URL in production
frontend_url = os.getenv("FRONTEND_URL", "http://localhost:5173")
allowed_origins = [frontend_url, "http://localhost:5173", "http://127.0.0.1:5173"]

# In production, FRONTEND_URL should be set to your Vercel deployment URL
if os.getenv("FRONTEND_URL"):
    allowed_origins.append(os.getenv("FRONTEND_URL"))

app.add_middleware(
    CORSMiddleware,
    allow_origins=allowed_origins,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

def decode(data):
    return cv2.imdecode(np.frombuffer(data, np.uint8), cv2.IMREAD_COLOR)

def encode(img):
    if img is None: return ""
    _, buf = cv2.imencode(".png", img)
    return base64.b64encode(buf).decode()

@app.post("/analyze")
async def analyze_images(
    image_t1: UploadFile = File(...),
    image_t2: UploadFile = File(...)
):
    try:
        before = decode(await image_t1.read())
        after = decode(await image_t2.read())

        result = analyze(before, after)
        
        # Helper to encode dictionary of layers
        encoded_layers = {}
        if "layers" in result:
             for key, img in result["layers"].items():
                 encoded_layers[key] = encode(img)

        return {
            "before": encode(before),
            "after": encode(after),
            "annotated": encode(result["annotated_result"]),
            "overlay": encode(result["overlay_mask"]),
            "grayscale": encode(result["grayscale_diff"]),
            "stats": result["stats"],
            "verdict": result["verdict"],
            "layers": encoded_layers # { flood: "...", fire: "..." }
        }
    except Exception as e:
        import traceback
        traceback.print_exc()
        return {"error": str(e)}
