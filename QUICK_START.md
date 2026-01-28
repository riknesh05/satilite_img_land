# 🚀 Quick Start - Satellite Change Detector

## Local Development

### Backend Setup

1. Navigate to backend directory:
```bash
cd backend
```

2. Create and activate virtual environment (if not already done):
```bash
python -m venv venv
venv\Scripts\activate  # Windows
```

3. Install dependencies:
```bash
pip install -r requirements.txt
```

4. Create `.env` file (optional for local development):
```bash
cp .env.example .env
```

5. Run the backend:
```bash
uvicorn main:app --reload --port 8000
```

Backend will be available at: `http://127.0.0.1:8000`

---

### Frontend Setup

1. Navigate to frontend directory:
```bash
cd frontend
```

2. Install dependencies:
```bash
npm install
```

3. Create `.env` file (optional for local development):
```bash
cp .env.example .env
```

4. Run the frontend:
```bash
npm run dev
```

Frontend will be available at: `http://localhost:5173`

---

## 🌐 Production Deployment

See **[DEPLOYMENT_GUIDE.md](DEPLOYMENT_GUIDE.md)** for complete instructions on deploying to:
- **Frontend**: Vercel
- **Backend**: Render

---

## 📁 Project Structure

```
satellite-change-detector-v2/
├── backend/
│   ├── main.py                 # FastAPI application
│   ├── change_detector.py      # Image analysis logic
│   ├── requirements.txt        # Python dependencies
│   ├── .env.example           # Environment variables template
│   └── render.yaml            # Render deployment config
├── frontend/
│   ├── src/
│   │   ├── App.jsx            # Main React component
│   │   └── components/        # UI components
│   ├── package.json           # Node dependencies
│   ├── .env.example          # Environment variables template
│   └── vercel.json           # Vercel deployment config
└── README.md
```

---

## 🔧 Environment Variables

### Backend (`.env`)
```
PORT=8000
FRONTEND_URL=http://localhost:5173
```

### Frontend (`.env`)
```
VITE_API_URL=http://127.0.0.1:8000
```

---

## 📖 Documentation

- **[HOW_IT_WORKS.md](HOW_IT_WORKS.md)** - Technical explanation of the change detection algorithm
- **[DEPLOYMENT_GUIDE.md](DEPLOYMENT_GUIDE.md)** - Complete deployment instructions
- **[README.md](README.md)** - Project overview

---

## 🛠️ Tech Stack

**Frontend:**
- React + Vite
- TailwindCSS
- Framer Motion
- Lucide Icons

**Backend:**
- FastAPI
- OpenCV
- NumPy
- scikit-image

---

## 💡 Tips

- Use the batch script `start_app.bat` to run both frontend and backend simultaneously on Windows
- For production deployment, always use environment variables for API URLs
- The backend uses `opencv-python-headless` for server environments (no GUI dependencies)
