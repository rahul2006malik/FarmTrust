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

### Frontend
- **Framework:** React 19 (Vite, TypeScript)
- **UI Libraries:** Material UI (MUI), Tailwind CSS, Framer Motion
- **Maps:** Leaflet, React-Leaflet
- **Charts:** Recharts
- **State Management:** Zustand

## Getting Started

### Prerequisites
- Python 3.10+
- Node.js & npm
- Ollama (for LLM features)

### Installation

1. **Clone the repository:**
   ```bash
   git clone https://github.com/your-username/farmtrust-ai.git
   cd farmtrust-ai
   ```

2. **Backend Setup:**
   - Create a virtual environment: `python -m venv venv`
   - Activate it: `venv\Scripts\activate` (Windows) or `source venv/bin/activate` (Linux/Mac)
   - Install dependencies: `pip install -r requirements.txt`
   - Copy `.env.example` to `.env` and fill in your details.
   - Seed the database: `python seed_db.py`
   - Run the server: `python backend.py`

3. **Frontend Setup:**
   - Navigate to the frontend: `cd frontend`
   - Install dependencies: `npm install`
   - Copy `.env.example` to `.env` and set `VITE_API_URL`.
   - Run the development server: `npm run dev`

## License
[MIT License](LICENSE)
