# FarmTrust AI - Technical Documentation

## 1. Overview
FarmTrust AI is an end-to-end smart agricultural platform designed to empower farmers with AI-driven insights. It integrates Computer Vision for disease detection, Large Language Models (LLMs) for treatment planning, and Geospatial analysis for community outbreak monitoring.

---

## 2. System Architecture

### 2.1 High-Level Flow
1.  **Input:** User uploads an image of a crop via the React Frontend.
2.  **Processing:** The FastAPI backend receives the image and runs it through a pre-trained EfficientNet-B3 model.
3.  **Diagnosis:** The system identifies the disease and retrieves a "ground-truth" treatment from a local JSON knowledge base.
4.  **Enrichment:** If configured, the system uses LangChain + Ollama to generate a detailed, context-aware treatment plan.
5.  **Persistence:** Results are stored in a SQLite database for analytics and the live community map.
6.  **Output:** The user receives a comprehensive report with risk levels, treatments, and local spread data.

---

## 3. Backend (FastAPI)

### 3.1 AI Model (EfficientNet-B3)
- **Framework:** PyTorch
- **Architecture:** `FarmTrustModel` class wraps `efficientnet_b3`. It uses custom fully connected layers:
    - Dropout (0.3) -> Linear(512) -> ReLU -> BatchNorm
    - Dropout (0.4) -> Linear(256) -> ReLU -> BatchNorm
    - Final Linear layer for class prediction.
- **Inference Pipeline:** 
    - Resize to 224x224 (configurable).
    - Normalize using ImageNet standards.
    - Softmax for confidence scoring.

### 3.2 Database Schema (SQLAlchemy)
- **ScanResult:**
    - `filename`: Reference to the processed image.
    - `disease_detected`: Predicted class.
    - `confidence`: AI certainty score.
    - `risk_level`: Derived severity.
    - `location_lat/lon`: Geospatial coordinates of the scan.
- **FarmReport:**
    - Aggregated data for the "Live Map" feature, tracking regional outbreaks.

### 3.3 LLM Integration
- **Engine:** Ollama (defaulting to Llama 3).
- **Tooling:** LangChain (ChatOllama).
- **Purpose:** Enhances local treatment data with weather-specific or crop-specific advice.

---

## 4. Frontend (React + TypeScript)

### 4.1 UI Component Library
- **MUI (Material UI):** Core UI components (Buttons, Cards, Modals).
- **Tailwind CSS:** Utility-first styling for custom layouts.
- **Framer Motion:** Smooth transitions and micro-interactions.

### 4.2 Key Modules
- **DiagnosisTool.tsx:** Handles image uploads, camera access, and displays AI results.
- **MapWidget.tsx:** Uses `react-leaflet` to display `FarmReport` data points globally.
- **ChatWidget.tsx:** An interactive interface for agricultural queries.
- **StatsWidget.tsx:** Visualizes data trends using `recharts`.

### 4.3 State Management
- **Zustand:** Used for managing global state like user preferences, current diagnosis results, and UI themes.

---

## 5. Data & Configuration

### 5.1 Knowledge Base
- `new_treatment.json`: A structured database containing:
    - Disease names.
    - Organic/Chemical treatment options.
    - Prevention steps.
    - Severity indicators.

### 5.2 Environment Variables (.env)
- `MODEL_PATH`: Location of `.pth` weights.
- `OLLAMA_CLOUD_URL`: API endpoint for the LLM.
- `VITE_API_URL`: Backend connection string for the frontend.

---

## 6. Development & Deployment

### 6.1 Training Pipeline
- `train_model_ultimate.py`: Contains logic for training the EfficientNet model on custom datasets. Includes data augmentation and validation loops.

### 6.2 Seeding
- `seed_db.py`: Initializes the SQLite database with realistic mock data for testing the map and dashboard.

---

## 7. Future Roadmap
- Offline-first mobile application version.
- Integration with IoT soil sensors.
- Multi-spectral image analysis for early-stage disease detection (before visible symptoms).
