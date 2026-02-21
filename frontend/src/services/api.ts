import axios from 'axios';

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:8000';

const api = axios.create({
  baseURL: API_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});

export const FarmService = {
  // Weather
  getWeather: async (lat?: number, lon?: number) => {
    const params = lat && lon ? { lat, lon } : {};
    const response = await api.get('/weather', { params });
    return response.data;
  },

  // Map Data
  getMapData: async (lat?: number, lon?: number, bounds?: { north: number, south: number, east: number, west: number }) => {
    let params: any = {};
    if (lat && lon) {
       params = { lat, lon };
    }
    if (bounds) {
       params = { ...params, ...bounds };
    }
    const response = await api.get('/map-data', { params });
    return response.data;
  },

  // Diagnosis
  predictDisease: async (file: File, lat?: number, lon?: number, lang: string = 'en') => {
    const formData = new FormData();
    formData.append('file', file);
    if (lat) formData.append('latitude', lat.toString());
    if (lon) formData.append('longitude', lon.toString());

    const response = await api.post(`/predict?lang=${lang}`, formData, {
      headers: { 'Content-Type': 'multipart/form-data' },
    });
    return response.data;
  },

  getTreatment: async (disease: string, lang: string) => {
    const response = await api.get('/treatment', { params: { disease, lang } });
    return response.data;
  },

  getTreatment: async (disease: string, lang: string) => {
    const response = await api.get('/treatment', { params: { disease, lang } });
    return response.data;
  },

  // Chat
  chatStream: async (
    message: string, 
    history: any[], 
    onChunk: (chunk: string) => void,
    lang: string = 'en', 
    weather?: any, 
    context?: any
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
