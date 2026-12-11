# FarmTrust AI - Smart Agricultural Assistant

FarmTrust AI is an end-to-end smart agriculture platform combining crop disease computer vision, explainable AI (Grad-CAM), localized agronomic prescriptions, geospatial outbreak surveillance, weather-driven risk advisory, and a multilingual AI assistant.

## Core Features

- **Disease Detection & Explainable AI:** EfficientNet-B3 classifier trained across 38 crop-disease classes with Top-3 differential diagnoses, uncertainty gating, and real-time Grad-CAM saliency heatmaps (`model_compat.py` pure-PyTorch fallback included if `torchvision` C++ ops are unavailable).
- **Smart Treatments & Dosage Calculator:** Integrates [new_treatment.json](new_treatment.json) and the 38-class [agronomy_kb.py](agronomy_kb.py) knowledge base (with optional Ollama Cloud LLM enrichment) to provide 16L knapsack tank-mix dosages, Indian retail trade names, organic/chemical cost comparisons, and Pre-Harvest/Re-Entry Intervals (PHI/REI).
- **Multilingual & Voice-Enabled:** Full UI, disease names, treatment slips, browser Text-to-Speech readout, and Speech-to-Text chat input in **English**, **Hindi (`हिन्दी`)**, and **Bengali (`বাংলা`)**.
- **Interactive Outbreak Map:** Geospatial farm surveillance with cadastral parcel polygons, wind-driven spore dispersion cones, SQLite `ScanResult` + `FarmReport` integration, and a 7-day outbreak replay timeline (`agro_simulator.py`).
- **Live Weather Insights:** Real-time weather and fungal/bacterial disease risk alerts powered by Open-Meteo.
- **AI Agronomist Chat:** Streaming assistant (`/chat`) with context-aware agronomic guidance and full offline knowledge-base fallback.
- **Analytics Dashboard:** Live crop scan distribution, top detected conditions, and model telemetry (`StatsWidget.tsx` + `/stats`).

## Tech Stack

### Backend
- **Framework:** FastAPI (Python 3.10+)
- **Database:** SQLite with SQLAlchemy ORM (`ScanResult`, `FarmReport`)
- **AI / ML:** PyTorch (EfficientNet-B3 + Grad-CAM), Pillow, NumPy
- **LLM Integration:** LangChain (`langchain-ollama`)
- **Server:** Uvicorn

### Frontend
- **Framework:** React 19 (Vite 7, TypeScript)
- **UI & Styling:** Tailwind CSS v4, Framer Motion, Lucide Icons
- **Maps & Charts:** Leaflet / React-Leaflet, Recharts
- **State & i18n:** Zustand, i18next / react-i18next

## Getting Started

### Prerequisites
- Python 3.10+
- Node.js 18+ & npm
- Optional: Ollama API credentials for live LLM enrichment (works offline via `agronomy_kb.py` without an API key)

### Quick Start (Windows)
1. Set up `.env` from `.env.example` (and `frontend/.env` from `frontend/.env.example`).
2. Install Python and Node dependencies (see manual setup below), seed the database, and run:
   ```bat
   start_all.bat
   ```
   - Backend: `http://127.0.0.1:8000`
   - Frontend: `http://localhost:5173`

### Manual Setup

1. **Clone the repository:**
   ```bash
   git clone https://github.com/rahul2006malik/FarmTrust.git
   cd FarmTrust
   ```

2. **Backend Setup:**
   ```bash
   python -m venv venv
   # Windows: venv\Scripts\activate  |  Linux/Mac: source venv/bin/activate
   pip install -r requirements.txt
   cp .env.example .env
   python seed_db.py
   uvicorn backend:app --host 127.0.0.1 --port 8000 --reload
   ```

3. **Frontend Setup:**
   ```bash
   cd frontend
   npm install
   cp .env.example .env
   npm run dev
   ```

4. **Verification:**
   - Backend smoke check: `python diagnose_system.py` (with backend running)
   - Frontend typecheck, build & lint: `cd frontend && npm run build && npm run lint`

## License
[MIT License](LICENSE)
