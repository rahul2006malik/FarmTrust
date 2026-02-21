# FarmTrust AI - Smart Agricultural Assistant

FarmTrust AI is a comprehensive solution for smart agriculture, providing disease detection, treatment recommendations, community intelligence, and an AI-powered chatbot to assist farmers.

## Core Features

- **Disease Detection:** Uses an EfficientNet-based deep learning model to identify crop diseases from images.
- **Smart Treatments:** Combines a local knowledge base with LLM (Llama 3 via Ollama) to provide detailed treatment plans.
- **Community Intelligence:** Real-time monitoring of disease outbreaks in nearby areas with "Community Alerts".
- **Weather Insights:** Real-time weather forecasting and disease risk assessment based on humidity and rain probability.
- **AI Chatbot:** An interactive assistant for agricultural queries, capable of offline fallback.
- **Interactive Map:** Visualizes disease reports geographically to track spread.
- **Analytics Dashboard:** Provides statistics on detected diseases and model performance.

## Tech Stack

### Backend
- **Framework:** FastAPI (Python)
- **Database:** SQLite with SQLAlchemy ORM
- **AI/ML:** PyTorch (EfficientNet), Torchvision
- **LLM Integration:** LangChain, Ollama
- **Server:** Uvicorn

### Frontend
- **Framework:** React 19 (Vite, TypeScript)
- **UI Libraries:** Material UI (MUI), Tailwind CSS, Framer Motion
- **Maps:** Leaflet, React-Leaflet
- **Charts:** Recharts
- **State Management:** Zustand
- **Internationalization:** i18next

## Project Structure

- `backend.py`: The main FastAPI application containing all API endpoints and logic.
- `database.py`: SQLAlchemy database models and session management.
- `seed_db.py`: Script to initialize and seed the database with sample data.
- `train_model_ultimate.py`: Script for training or fine-tuning the disease detection model.
- `new_treatment.json`: Knowledge base for disease treatments.
- `frontend/`: The React application.
  - `src/components/`: Reusable UI components (Map, Chat, Diagnosis Tool, etc.)
  - `src/services/api.ts`: API client for backend communication.
  - `src/store/`: Zustand state management.
- `outputs/`: Contains the trained model (`farmtrust_model.pth`) and class mapping (`class_mapping.json`).

## Getting Started

### Prerequisites
- Python 3.10+
- Node.js & npm
- Ollama (for LLM features)

### Backend Setup
1. Create and activate a virtual environment.
2. Install dependencies: `pip install -r requirements.txt` (Note: ensure you have torch, fastapi, sqlalchemy, etc.)
3. Set up environment variables in a `.env` file.
4. Seed the database: `python seed_db.py`
5. Run the server: `python backend.py`

### Frontend Setup
1. Navigate to the `frontend` directory.
2. Install dependencies: `npm install`
3. Run the development server: `npm run dev`

## Environment Variables (.env)

### Backend
- `MODEL_PATH`: Path to the .pth model file.
- `CLASS_MAPPING_PATH`: Path to the class mapping JSON.
- `OLLAMA_CLOUD_URL`: URL for the Ollama API.
- `OLLAMA_API_KEY`: API key for Ollama (if applicable).
- `CHAT_MODEL`: The LLM model to use (e.g., `llama3`).

### Frontend
- `VITE_API_URL`: The URL of the backend API (default: `http://localhost:8000`).
