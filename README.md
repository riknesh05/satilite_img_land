# 🛰️ Orbital Insight - AI Satellite Change Detector

**Orbital Insight** is a production-grade web application designed to analyze temporal satellite imagery and detect environmental and urban changes with high precision. Using advanced computer vision and AI, it identifies afforestation, deforestation, urbanization, flood risks, and more in seconds.

![App Screenshot](frontend/public/vite.svg) *Note: Add a real screenshot here.*

## 🚀 Key Features

-   **Multi-Layer Change Detection**: Automatically detects and isolates:
    -   🌲 **Afforestation & Deforestation**
    -   🏙️ **Urban Sprawl & Vertical Growth**
    -   🛣️ **New Road Infrastructure**
    -   🌊 **Flood & Drought Impact**
    -   🔥 **Fire/Burn Scars**
    -   🏜️ **Desertification**
    -   🏗️ **Active Construction Sites**
-   **Interactive Dashboard**:
    -   **Comparison Slider**: Seamlessly slide between "Before" and "After" states.
    -   **Smart Lightbox**: Click any detection layer to inspect it in high resolution.
    -   **Detailed Metrics**: Real-time percentage breakdowns of land cover changes.
-   **AI Verdict Engine**: Generates a natural language summary of the landscape transformation (e.g., "Critical deforestation with rapid urban expansion").
-   **Visual Annotations**: Draws color-coded bounding boxes around detected changes for instant visual verification.
-   **Modern Tech Stack**: Built with React (Vite), Tailwind CSS (Glassmorphism UI), and Python (FastAPI/OpenCV).

## 🛠️ Installation & Setup

### Prerequisites
-   **Python 3.8+**
-   **Node.js & npm**

### Quick Start (Windows)
Simply run the included batch file:
```bash
./start_app.bat
```
This script will automatically:
1.  Start the FastAPI backend server on port `8000`.
2.  Start the React frontend server on port `5173`.
3.  Launch your default browser.

### Manual Setup

**Backend:**
```bash
cd backend
python -m venv venv
.\venv\Scripts\activate
pip install -r requirements.txt
uvicorn main:app --reload
```

**Frontend:**
```bash
cd frontend
npm install
npm run dev
```

## 💻 Usage Guide

1.  **Upload Images**: Drag and drop two satellite images (Time T1 and Time T2) into the upload zone.
2.  **Wait for Analysis**: The AI pipeline processes the images (usually < 2 seconds).
3.  **Explore Results**:
    -   Use the **Slider** to visually compare the raw changes.
    -   Read the **AI Verdict** for a quick summary.
    -   Check the **Grid** for specific layers (e.g., click "Fire Scars" to see only burn areas).
    -   Review **Statistics** cards for quantitative data.

## 🏗️ Tech Stack

-   **Frontend**: React 19, Vite, Tailwind CSS v3, Framer Motion, Lucide React.
-   **Backend**: Python 3.10, FastAPI, OpenCV (Computer Vision), NumPy, Scikit-Image.
-   **Algorithms**: HSV Color Thresholding, Morphological Operations, Structural Similarity Index (SSIM), Contour Approximation.

---

*Verified locally on Windows environment.*
