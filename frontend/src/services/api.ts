import axios from 'axios';

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:8000';

const api = axios.create({
  baseURL: API_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});

export interface FarmPlot {
  id: string;
  farm_name: string;
  farmer_name: string;
  crop: string;
  crop_category: string;
  growth_stage: string;
  acreage: number;
  soil_type: string;
  cluster_name: string;
  lat: number;
  lon: number;
  polygon?: [number, number][];
  disease: string;
  pathogen_type: string;
  is_healthy: boolean;
  is_epicenter?: boolean;
  is_real: boolean;
  severity: number;
  status: 'active_outbreak' | 'under_treatment' | 'monitored' | 'healthy';
  treatment?: string;
  contagion_vector?: string;
  days_ago: number;
  timestamp: string;
  timestamp_str?: string;
  reported_at?: string;
  distance_km: number;
  threat_level: 'critical' | 'elevated' | 'monitoring' | 'safe';
  confidence?: string;
}

export interface WindVector {
  speed_kmh: number;
  direction_deg: number;
  heading_label: string;
  spore_hazard_risk: string;
}

export interface DifferentialCandidate {
  disease: string;
  raw_disease: string;
  confidence: string;
  score: number;
}

export interface DosageGuide {
  dose_per_liter: string;
  dose_unit: string;
  tank_dose_16L: string;
  water_per_acre_liters: number;
  tanks_per_acre: number;
  phi_days: number;
  rei_hours: number;
  brands: string[];
  organic_cost_acre: string;
  chemical_cost_acre: string;
  safety_equipment: string[];
  citations: string[];
}

export interface WeatherData {
  temp?: number;
  humidity?: number;
  wind?: number;
  rain_prob?: number;
  risk_level?: 'Low' | 'Moderate' | 'High' | string;
  risk_message?: string;
  error?: string;
}

export interface TreatmentPlan {
  summary: string;
  steps: string[];
  ingredients: string[];
  organic_option: string;
  warnings: string[];
}

export interface ChatHistoryEntry {
  role: 'user' | 'assistant';
  content: string;
}

export interface ChatContextPayload {
  disease?: string;
  raw_disease?: string;
}

export interface StatsCategoryCount {
  name: string;
  count: number;
}

export interface SystemStats {
  total_diseases: number;
  unique_detected: number;
  total_scans_performed: number;
  total_outbreak_reports?: number;
  avg_confidence?: string;
  model_accuracy: string;
  avg_processing_time: string;
  device: string;
  model_loaded?: boolean;
  model_size: string;
  category_data: StatsCategoryCount[];
  top_diseases?: StatsCategoryCount[];
}

export interface ScanResult {
  disease: string;
  raw_disease: string;
  confidence: string;
  confidence_score?: number;
  differential_diagnoses?: DifferentialCandidate[];
  heatmap_image?: string;
  dosage_guide?: DosageGuide;
  is_reliable?: boolean;
  quality_note?: string | null;
  localized_treatments: Record<string, TreatmentPlan>;
  community_alert: string;
  location: { lat: number; lon: number };
}

export interface MapSummaryStats {
  region_center: { lat: number; lon: number };
  user_location: { lat: number; lon: number };
  total_farms: number;
  active_outbreaks: number;
  under_treatment: number;
  healthy_farms: number;
  wind_vector: WindVector;
  highest_risk_pathogen: string;
  generated_at: string;
}

export const FarmService = {
  // Weather
  getWeather: async (lat?: number, lon?: number): Promise<WeatherData> => {
    const params = lat !== undefined && lon !== undefined ? { lat, lon } : {};
    const response = await api.get<WeatherData>('/weather', { params });
    return response.data;
  },

  // Map Data
  getMapData: async (
    lat?: number,
    lon?: number,
    bounds?: { north: number; south: number; east: number; west: number }
  ): Promise<FarmPlot[]> => {
    let params: Record<string, number> = {};
    if (lat !== undefined && lon !== undefined) {
      params = { lat, lon };
    }
    if (bounds) {
      params = { ...params, ...bounds };
    }
    const response = await api.get<FarmPlot[]>('/map-data', { params });
    return response.data;
  },

  // Map Summary & Wind Stats
  getMapStats: async (lat?: number, lon?: number): Promise<MapSummaryStats> => {
    const params = lat !== undefined && lon !== undefined ? { lat, lon } : {};
    const response = await api.get<MapSummaryStats>('/map-stats', { params });
    return response.data;
  },

  // Analytics & Model Stats
  getStats: async (): Promise<SystemStats> => {
    const response = await api.get<{ statistics: SystemStats }>('/stats');
    return response.data.statistics;
  },

  // Diagnosis
  predictDisease: async (file: File, lat?: number, lon?: number, lang: string = 'en'): Promise<ScanResult> => {
    const formData = new FormData();
    formData.append('file', file);
    if (lat !== undefined) formData.append('latitude', lat.toString());
    if (lon !== undefined) formData.append('longitude', lon.toString());

    const response = await api.post<ScanResult>(`/predict?lang=${lang}`, formData, {
      headers: { 'Content-Type': 'multipart/form-data' },
    });
    return response.data;
  },

  getTreatment: async (disease: string, lang: string): Promise<TreatmentPlan> => {
    const response = await api.get<TreatmentPlan>('/treatment', { params: { disease, lang } });
    return response.data;
  },

  // Chat
  chatStream: async (
    message: string, 
    history: ChatHistoryEntry[], 
    onChunk: (chunk: string) => void,
    lang: string = 'en', 
    weather?: WeatherData | null, 
    context?: ChatContextPayload
  ) => {
    const response = await fetch(`${API_URL}/chat`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ message, history, lang, weather, context })
    });

    if (!response.body) return;
    const reader = response.body.getReader();
    const decoder = new TextDecoder();

    while (true) {
      const { done, value } = await reader.read();
      if (done) break;
      const text = decoder.decode(value, { stream: true });
      onChunk(text);
    }
  },
  
  // Geocoding (External)
  reverseGeocode: async (lat: number, lon: number) => {
    const response = await axios.get(`https://nominatim.openstreetmap.org/reverse?format=json&lat=${lat}&lon=${lon}`);
    return response.data;
  }
};
