import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import type { FarmPlot, ScanResult, WeatherData } from '../services/api';

interface ChatMessage {
  role: 'user' | 'assistant';
  content: string;
}

interface AppState {
  started: boolean;
  farmName: string;
  location: { lat: number; lon: number } | null;
  address: string;
  weather: WeatherData | null;
  file: File | null;
  preview: string | null;
  scanResult: ScanResult | null;
  loading: boolean;
  mapData: FarmPlot[];
  chatHistory: ChatMessage[];
  persistChatHistory: boolean;
  completedSteps: number[]; // Store indices instead of strings
  isChatOpen: boolean;
  pendingChatMessage: string | null;
  
  setStarted: (started: boolean) => void;
  setFarmName: (name: string) => void;
  setLocation: (loc: { lat: number; lon: number } | null) => void;
  setAddress: (addr: string) => void;
  setWeather: (weather: WeatherData | null) => void;
  setFile: (file: File | null) => void;
  setPreview: (url: string | null) => void;
  setScanResult: (result: ScanResult | null) => void;
  setLoading: (loading: boolean) => void;
  setMapData: (data: FarmPlot[]) => void;
  addChatMessage: (msg: ChatMessage) => void;
  clearChat: () => void;
  setPersistChatHistory: (persist: boolean) => void;
  toggleStep: (index: number) => void;
  setIsChatOpen: (open: boolean) => void;
  setPendingChatMessage: (msg: string | null) => void;
}

export const useStore = create<AppState>()(
  persist(
    (set) => ({
      started: false,
      farmName: "Green Valley Farm",
      location: null,
      address: "Detecting location...",
      weather: null,
      file: null,
      preview: null,
      scanResult: null,
      loading: false,
      mapData: [],
      chatHistory: [],
      persistChatHistory: false,
      completedSteps: [],
      isChatOpen: false,
      pendingChatMessage: null,

      setStarted: (started) => set({ started }),
      setFarmName: (farmName) => set({ farmName }),
      setLocation: (location) => set({ location }),
      setAddress: (address) => set({ address }),
      setWeather: (weather) => set({ weather }),
      setFile: (file) => set({ file }),
      setPreview: (preview) => set({ preview }),
      setScanResult: (scanResult) => {
        set({ scanResult, completedSteps: [] }); // Reset steps on new scan
      },
      setLoading: (loading) => set({ loading }),
      setMapData: (mapData) => set({ mapData }),
      addChatMessage: (msg) => set((state) => ({ chatHistory: [...state.chatHistory, msg] })),
      clearChat: () => set({ chatHistory: [] }),
      setPersistChatHistory: (persistChatHistory) => set({ persistChatHistory }),
      toggleStep: (index) => set((state) => ({
        completedSteps: state.completedSteps.includes(index)
          ? state.completedSteps.filter(i => i !== index)
          : [...state.completedSteps, index]
      })),
      setIsChatOpen: (isChatOpen) => set({ isChatOpen }),
      setPendingChatMessage: (pendingChatMessage) => set({ pendingChatMessage }),
    }),
    {
      name: 'farmtrust-storage',
      partialize: (state) => ({ 
        started: state.started, 
        farmName: state.farmName,
        location: state.location,
        address: state.address,
        persistChatHistory: state.persistChatHistory,
        chatHistory: state.persistChatHistory ? state.chatHistory : [],
        completedSteps: state.completedSteps
      }),
    }
  )
);
