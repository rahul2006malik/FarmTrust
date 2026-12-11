# FarmTrust AI - Technical Documentation

## 1. Overview
FarmTrust AI is an end-to-end smart agricultural platform combining Computer Vision (EfficientNet-B3), Explainable AI (Grad-CAM), structured agronomic knowledge + optional LLM enrichment, and geospatial outbreak intelligence.

---

## 2. System Architecture

### 2.1 High-Level Flow
1. **Input:** User uploads a crop leaf photo via the React frontend (`DiagnosisTool.tsx`, compressed client-side by `imageOptimizer.ts`).
2. **Inference & Explainability:** FastAPI (`backend.py`) runs EfficientNet-B3 (`FarmTrustModel`), returning Top-1 prediction, Top-3 differential candidates, confidence gating (`>= 0.45`), and a base64 Grad-CAM saliency overlay.
3. **Agronomic Prescription:** Combines `new_treatment.json` and `agronomy_kb.py` (covering all 38 PlantVillage classes in EN/HI/BN plus 16L knapsack dosage, Indian brands, PHI/REI, and cost estimates), optionally enriched via `ChatOllama`.
4. **Persistence:** Predictions are saved to SQLite (`farmtrust.db`) in `scan_results` and surfaced alongside `farm_reports` and simulated regional clusters.
5. **Visualization & Chat:** Users inspect results (`ResultsPanel.tsx`), explore the geospatial surveillance map (`MapWidget.tsx`), review analytics (`StatsWidget.tsx`), and chat with the AI agronomist (`ChatWidget.tsx`).

---

## 3. Backend (FastAPI)

### 3.1 Core Modules
- `backend.py`: FastAPI application, lifespan loader, Grad-CAM generator, and REST/streaming endpoints.
- `model_compat.py`: Pure-PyTorch EfficientNet-B3 + PIL/Tensor preprocessing fallback used automatically if `torchvision` native C++ ops are unavailable on the host.
- `agronomy_kb.py`: Structured 38-class agronomic database, multilingual chat fallback engine, and knapsack dosage/brand calculator.
- `agro_simulator.py`: Deterministic regional farm cluster, cadastral polygon, wind vector, and 7-day contagion simulator.
- `database.py` & `seed_db.py`: SQLAlchemy models (`ScanResult`, `FarmReport`) and synthetic demo seeder.

### 3.2 API Endpoints
- `GET /health` — Database, model load status, device, class count, and Ollama configuration status.
- `POST /predict` — Leaf image classification, Top-3 differentials, Grad-CAM heatmap, dosage guide, EN/HI/BN treatments, and nearby community alerts.
- `GET /treatment` — On-demand localized treatment plan lookup (`disease`, `lang`).
- `GET /weather` — Real-time weather and humidity/rain disease risk advisory via Open-Meteo.
- `GET /map-data` — Combined `ScanResult`, `FarmReport`, and simulated regional farm clusters (supports optional `lat`, `lon`, and bounding-box filters `north`, `south`, `east`, `west`).
- `GET /map-stats` — Regional outbreak summary and wind-vector metadata.
- `GET /stats` — Scan totals, crop category counts, top detected diseases, average confidence, and model telemetry.
- `POST /chat` — Server-sent streaming agricultural Q&A (`ChatOllama` with `agronomy_kb.generate_expert_chat_response` fallback).

---

## 4. Frontend (React 19 + TypeScript + Vite)

### 4.1 Key Components & State
- `App.tsx`: Root dashboard shell, geolocation detection, and tab routing (`home`, `diagnose`, `map`, `stats`).
- `LandingPage.tsx`: Entry hero page with demo/start actions.
- `Home.tsx`: Live weather metrics, forecast advisory, and recent regional alerts.
- `DiagnosisTool.tsx` & `ResultsPanel.tsx`: Image upload, scanning state, Grad-CAM toggle, Top-3 differential bars, knapsack dosage calculator, checklist, voice TTS readout, and TXT/DOC/JSON/PDF export.
- `MapWidget.tsx`: Multi-basemap Leaflet map with crop/status/threat filters, spore dispersion cones, halos, live alert ticker, and 7-day outbreak playback.
- `StatsWidget.tsx`: Recharts analytics dashboard wired to `/stats`.
- `ChatWidget.tsx` & `hooks/useVoice.ts`: Streaming markdown chat assistant with Web Speech API voice input.
- `store/useStore.ts`: Zustand store with selective `localStorage` persistence.

---

## 5. Dataset & Training Assets
- `train_model_ultimate.py`: EfficientNet training pipeline.
- `generate_dataset_visualizations.py`: Generates dataset charts in `outputs/` (`augmentation_pipeline.png`, `class_distribution_38.png`, `dataset_overview_charts.png`).
- `download_samples.py`: Downloads PlantVillage test samples into `sample_images/` (gitignored).
