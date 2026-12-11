import { useEffect, useState, useRef, useMemo, useCallback } from 'react';
import { MapContainer, TileLayer, Popup, Circle, Polygon, Marker, useMapEvents, useMap } from 'react-leaflet';
import { 
  Play, Pause, RotateCcw, Wind, Layers, AlertTriangle, 
  CheckCircle2, Compass, Crosshair, 
  Filter, Eye, Droplets, X
} from 'lucide-react';
import { useStore } from '../store/useStore';
import { FarmService } from '../services/api';
import type { FarmPlot, MapSummaryStats } from '../services/api';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';

// Fix Leaflet marker asset paths
import icon from 'leaflet/dist/images/marker-icon.png';
import iconShadow from 'leaflet/dist/images/marker-shadow.png';

const DefaultIcon = L.icon({
  iconUrl: icon,
  shadowUrl: iconShadow,
  iconSize: [25, 41],
  iconAnchor: [12, 41],
  popupAnchor: [1, -34]
});
L.Marker.prototype.options.icon = DefaultIcon;

// ============================================================================
// BASEMAP DEFINITIONS
// ============================================================================
const BASEMAPS = {
  satellite: {
    name: 'Esri Satellite',
    url: 'https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}',
    attribution: '&copy; Esri &mdash; Earthstar Geographics, USDA, USGS'
  },
  voyager: {
    name: 'Clean Topo',
    url: 'https://{s}.basemaps.cartocdn.com/rastertiles/voyager/{z}/{x}/{y}{r}.png',
    attribution: '&copy; OpenStreetMap contributors &copy; CARTO'
  },
  dark: {
    name: 'Dark Radar',
    url: 'https://{s}.basemaps.cartocdn.com/dark_all/{z}/{x}/{y}{r}.png',
    attribution: '&copy; OpenStreetMap contributors &copy; CARTO'
  }
};

// ============================================================================
// SLEEK CENTROID DOT & BEACON BUILDER
// ============================================================================
const createAgroIcon = (farm: FarmPlot, isEffectiveInfected: boolean) => {
  // If simulated timeline shows farm hasn't been infected yet, show as healthy
  if (!isEffectiveInfected) {
    return L.divIcon({
      className: 'custom-dot-icon',
      html: `<div style="background-color: #10b981; width: 10px; height: 10px; border-radius: 50%; border: 2px solid white; box-shadow: 0 1px 4px rgba(0,0,0,0.4);"></div>`,
      iconSize: [10, 10],
      iconAnchor: [5, 5],
      popupAnchor: [0, -6]
    });
  }

  let mainColor = '#10b981';
  if (farm.is_healthy) {
    mainColor = '#10b981';
  } else if (farm.status === 'active_outbreak') {
    const d = farm.disease.toLowerCase();
    if (d.includes('tomato')) mainColor = '#ef4444';
    else if (d.includes('potato')) mainColor = '#dc2626';
    else if (d.includes('corn') || d.includes('maize')) mainColor = '#eab308';
    else if (d.includes('peach') || d.includes('grape')) mainColor = '#f97316';
    else mainColor = '#ef4444';
  } else if (farm.status === 'under_treatment') {
    mainColor = '#f59e0b';
  } else {
    mainColor = '#3b82f6';
  }

  // Only epicenters have a subtle pulsing ring
  if (farm.is_epicenter && !farm.is_healthy) {
    return L.divIcon({
      className: 'custom-beacon-icon',
      html: `
        <div class="radar-beacon" style="width: 22px; height: 22px;">
          <div class="pulse-ring" style="background-color: ${mainColor}44; border: 1.5px solid ${mainColor};"></div>
          <div style="background-color: ${mainColor}; width: 12px; height: 12px; border-radius: 50%; border: 2px solid #ffffff; box-shadow: 0 0 8px ${mainColor}; z-index: 10;"></div>
        </div>
      `,
      iconSize: [22, 22],
      iconAnchor: [11, 11],
      popupAnchor: [0, -11]
    });
  }

  // Refined 11px centroid dot for standard parcels
  return L.divIcon({
    className: 'custom-dot-icon',
    html: `
      <div style="background-color: ${mainColor}; width: 11px; height: 11px; border-radius: 50%; border: 2px solid white; box-shadow: 0 1px 5px rgba(0,0,0,0.5);"></div>
    `,
    iconSize: [11, 11],
    iconAnchor: [5.5, 5.5],
    popupAnchor: [0, -7]
  });
};

// ============================================================================
// MACRO CLUSTER BADGE FOR ZOOM-OUT (Prevents clutter at country level)
// ============================================================================
const createMacroClusterIcon = (count: number, outbreaks: number) => {
  return L.divIcon({
    className: 'custom-macro-cluster',
    html: `
      <div style="background: rgba(15, 23, 42, 0.94); border: 2px solid #10b981; border-radius: 9999px; padding: 7px 16px; box-shadow: 0 10px 25px rgba(0,0,0,0.6); display: flex; align-items: center; gap: 8px; color: white; font-family: system-ui, sans-serif; cursor: pointer; white-space: nowrap; transform: translate(-50%, -50%); transition: transform 0.2s;">
        <span style="display: inline-block; width: 10px; height: 10px; border-radius: 50%; background: #ef4444; box-shadow: 0 0 8px #ef4444;"></span>
        <span style="font-weight: 700; font-size: 13px;">Agro Cluster (${count} Holdings)</span>
        <span style="background: rgba(239, 68, 68, 0.25); color: #fca5a5; font-size: 11px; padding: 2px 7px; border-radius: 6px; font-weight: 600;">${outbreaks} Outbreaks</span>
      </div>
    `,
    iconSize: [220, 36],
    iconAnchor: [0, 0]
  });
};

// ============================================================================
// REFINED SPORE CONE CALCULATOR (Subtle, localized plume ~1.6km)
// ============================================================================
const calculateDispersionCone = (
  lat: number, 
  lon: number, 
  windDirDeg: number, 
  lengthKm: number = 1.6, 
  spreadDeg: number = 18
): [number, number][] => {
  const points: [number, number][] = [[lat, lon]];
  const steps = 6;
  const startAngle = windDirDeg - spreadDeg;
  const endAngle = windDirDeg + spreadDeg;

  for (let i = 0; i <= steps; i++) {
    const angle = startAngle + (i / steps) * (endAngle - startAngle);
    const rad = (angle * Math.PI) / 180.0;
    const dLat = (lengthKm / 111.0) * Math.cos(rad);
    const dLon = (lengthKm / (111.0 * Math.cos((lat * Math.PI) / 180.0))) * Math.sin(rad);
    points.push([lat + dLat, lon + dLon]);
  }

  points.push([lat, lon]);
  return points;
};

// Helper Map Events & Zoom Level Tracker
const MapController = ({ 
  onMove, 
  onZoom 
}: { 
  onMove: () => void; 
  onZoom: (zoom: number) => void;
}) => {
  const map = useMapEvents({
    moveend: () => onMove(),
    zoomend: () => onZoom(map.getZoom())
  });
  return null;
};

const MapRecenter = ({ lat, lon, shouldRecenter }: { lat: number; lon: number; shouldRecenter: boolean }) => {
  const map = useMap();
  useEffect(() => {
    if (shouldRecenter) {
      map.setView([lat, lon], 13, { animate: true });
    }
  }, [lat, lon, map, shouldRecenter]);
  return null;
};

// Programmatic Zoom Trigger
const ZoomToCluster = ({ lat, lon, trigger }: { lat: number; lon: number; trigger: number }) => {
  const map = useMap();
  useEffect(() => {
    if (trigger > 0) {
      map.setView([lat, lon], 13, { animate: true });
    }
  }, [trigger, lat, lon, map]);
  return null;
};

// ============================================================================
// MAIN MAP WIDGET COMPONENT
// ============================================================================
const MapWidget = () => {
  const { mapData, setMapData, location } = useStore();
  const [mapStats, setMapStats] = useState<MapSummaryStats | null>(null);
  const [isFetching, setIsFetching] = useState(false);
  const [shouldRecenter, setShouldRecenter] = useState(true);

  // Map Zoom Level (13 = Local Farmland, <11 = Macro Regional)
  const [currentZoom, setCurrentZoom] = useState<number>(location ? 13 : 6);
  const [zoomTrigger, setZoomTrigger] = useState<number>(0);

  // Basemap & Cartography Layer State
  const [activeBasemap, setActiveBasemap] = useState<'satellite' | 'voyager' | 'dark'>('satellite');

  // Multi-Facet Filter States
  const [selectedCrop, setSelectedCrop] = useState<string>('all');
  const [selectedStatus, setSelectedStatus] = useState<string>('all');
  const [selectedThreat, setSelectedThreat] = useState<string>('all');

  // Layer Toggles (Cones & Halos OFF by default to eliminate visual noise)
  const [showParcels, setShowParcels] = useState<boolean>(true);
  const [showBeacons, setShowBeacons] = useState<boolean>(true);
  const [showCones, setShowCones] = useState<boolean>(false);
  const [showHalos, setShowHalos] = useState<boolean>(false);

  // 7-Day Outbreak Time-Lapse Player State
  // 0 = Day -7 (Origin Epicenter), 7 = Today (Full Live State)
  // Default is 7 (Today / Live Surveillance)
  const [timelineDay, setTimelineDay] = useState<number>(7);
  const [isPlaying, setIsPlaying] = useState<boolean>(false);
  const [playSpeed, setPlaySpeed] = useState<number>(1);
  const playTimerRef = useRef<ReturnType<typeof setInterval> | null>(null);

  // Treatment Drawer State
  const [selectedFarm, setSelectedFarm] = useState<FarmPlot | null>(null);

  // Real-Time Live Ticker Feed State
  const [tickerIndex, setTickerIndex] = useState(0);

  // Default coordinate center (Central India / user location)
  const centerLat = location ? location.lat : 20.5937;
  const centerLon = location ? location.lon : 78.9629;

  const fetchMapData = useCallback(async () => {
    if (!location) return;
    setIsFetching(true);
    try {
      const [farms, stats] = await Promise.all([
        FarmService.getMapData(location.lat, location.lon),
        FarmService.getMapStats(location.lat, location.lon).catch(() => null)
      ]);
      setMapData(farms);
      if (stats) setMapStats(stats);
    } catch (err) {
      console.error("Map data fetch error:", err);
    } finally {
      setIsFetching(false);
    }
  }, [location, setMapData]);

  // Initial Data Load
  useEffect(() => {
    if (location) {
      void fetchMapData();
    }
  }, [location, fetchMapData]);

  const handleMapMove = () => {
    setShouldRecenter(false);
  };

  const handleManualRecenter = () => {
    setShouldRecenter(true);
    fetchMapData();
    setTimeout(() => setShouldRecenter(false), 1000);
  };

  // 7-Day Time-Lapse Auto-Playback Loop (Steps from 0 -> 7)
  useEffect(() => {
    if (isPlaying) {
      const intervalMs = 1200 / playSpeed;
      playTimerRef.current = setInterval(() => {
        setTimelineDay((prev) => {
          if (prev >= 7) {
            setIsPlaying(false);
            return 7;
          }
          return prev + 1;
        });
      }, intervalMs);
    } else if (playTimerRef.current) {
      clearInterval(playTimerRef.current);
      playTimerRef.current = null;
    }

    return () => {
      if (playTimerRef.current) clearInterval(playTimerRef.current);
    };
  }, [isPlaying, playSpeed]);

  const togglePlayback = () => {
    if (!isPlaying && timelineDay >= 7) {
      // If at Today (7), restart contagion simulation from Day 0 (Origin)
      setTimelineDay(0);
      setIsPlaying(true);
    } else {
      setIsPlaying(!isPlaying);
    }
  };

  const resetTimeline = () => {
    setIsPlaying(false);
    setTimelineDay(7); // Return to Today (Live)
  };

  // Live Outbreak Ticker (ONLY pick local alerts within 20 km to prevent "1014 km away" bug)
  const tickerItems = useMemo(() => {
    if (!mapData || mapData.length === 0) return [];
    const localAlerts = (mapData as FarmPlot[]).filter(
      (f) => (f.status === 'active_outbreak' || f.is_real) && f.distance_km <= 20.0
    );
    if (localAlerts.length === 0) return [];
    return localAlerts.slice(0, 8).map((f) => ({
      id: f.id,
      text: `${f.farm_name}: ${f.disease} detected (${f.distance_km} km away)`,
      severity: f.severity,
      time: f.timestamp || 'Live'
    }));
  }, [mapData]);

  useEffect(() => {
    if (tickerItems.length === 0) return;
    const interval = setInterval(() => {
      setTickerIndex((prev) => (prev + 1) % tickerItems.length);
    }, 6000);
    return () => clearInterval(interval);
  }, [tickerItems]);

  // Dynamic Filtering based on Crop, Status, Threat & Timeline Scrubber
  const filteredFarms = useMemo(() => {
    if (!mapData) return [];

    return (mapData as FarmPlot[]).filter((farm) => {
      // 1. Crop filter
      if (selectedCrop !== 'all') {
        const cropKey = (farm.crop_category || farm.crop || '').toLowerCase();
        if (!cropKey.includes(selectedCrop.toLowerCase())) return false;
      }

      // 2. Status filter
      if (selectedStatus === 'outbreak' && farm.status !== 'active_outbreak') return false;
      if (selectedStatus === 'treatment' && farm.status !== 'under_treatment') return false;
      if (selectedStatus === 'healthy' && !farm.is_healthy) return false;

      // 3. Threat filter
      if (selectedThreat === 'critical' && farm.threat_level !== 'critical') return false;
      if (selectedThreat === 'elevated' && farm.threat_level !== 'elevated') return false;

      return true;
    });
  }, [mapData, selectedCrop, selectedStatus, selectedThreat]);

  // In timeline simulation:
  // timelineDay ranges 0 to 7:
  // 0: Day -7 (Epicenter origin only)
  // 7: Today (All infected farms)
  const isFarmInfectedAtTimeline = useCallback((farm: FarmPlot) => {
    if (farm.is_healthy) return false;
    // farm.days_ago: 0 is today, 7 is 7 days ago
    // If farm was infected `days_ago` days ago, it becomes infected when timeline reaches `7 - farm.days_ago`
    const infectionStep = 7 - (farm.days_ago ?? 0);
    return timelineDay >= infectionStep;
  }, [timelineDay]);

  // Parcel fill & stroke styling
  const getParcelStyle = (farm: FarmPlot) => {
    const isEffectiveInfected = isFarmInfectedAtTimeline(farm);

    if (!isEffectiveInfected || farm.is_healthy) {
      return { 
        color: '#10b981', 
        fillColor: '#10b981', 
        fillOpacity: 0.32, 
        weight: 1.5 
      };
    }
    if (farm.status === 'active_outbreak') {
      return { 
        color: '#ef4444', 
        fillColor: '#ef4444', 
        fillOpacity: 0.42, 
        weight: 2 
      };
    }
    if (farm.status === 'under_treatment') {
      return { 
        color: '#f59e0b', 
        fillColor: '#f59e0b', 
        fillOpacity: 0.35, 
        weight: 1.8, 
        dashArray: '4, 4' 
      };
    }
    return { 
      color: '#3b82f6', 
      fillColor: '#3b82f6', 
      fillOpacity: 0.28, 
      weight: 1.5 
    };
  };

  // Wind vector parameters from backend
  const windVector = mapStats?.wind_vector || {
    speed_kmh: 14.5,
    direction_deg: 48,
    heading_label: 'Northeast (SW Monsoon flow)',
    spore_hazard_risk: 'High (Airborne transport active)'
  };

  // Timeline Step Labels
  const getTimelineLabel = (step: number) => {
    switch (step) {
      case 0: return 'Day -7 • Origin Epicenter Detected';
      case 1: return 'Day -6 • Micro-zone Spore Release';
      case 2: return 'Day -5 • Secondary Inoculum Spread';
      case 3: return 'Day -4 • Downwind Field Contagion';
      case 4: return 'Day -3 • Boundary Row Transmission';
      case 5: return 'Day -2 • Protective Cover Initiated';
      case 6: return 'Day -1 • Treatment Response Active';
      default: return 'Today • Full Live Surveillance';
    }
  };

  // Calculate affected farms count at current timeline day
  const affectedCountAtTimeline = useMemo(() => {
    return filteredFarms.filter((f) => isFarmInfectedAtTimeline(f)).length;
  }, [filteredFarms, isFarmInfectedAtTimeline]);

  return (
    <div className="space-y-3 animate-in fade-in slide-in-from-bottom-3 duration-300 relative">
      
      {/* ==================================================================== */}
      {/* 1. COMPACT AGRO-INTELLIGENCE SUMMARY KPI CHIPS                       */}
      {/* ==================================================================== */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-2.5">
        <div className="glass-card px-3.5 py-2.5 border border-emerald-500/20 bg-gradient-to-r from-emerald-500/5 to-transparent flex items-center justify-between">
          <div>
            <span className="text-[10px] font-bold uppercase tracking-wider text-emerald-700">Holdings Monitored</span>
            <div className="text-lg font-bold text-gray-900 mt-0.5">{mapStats?.total_farms || mapData?.length || 44} Parcels</div>
          </div>
          <div className="w-8 h-8 rounded-lg bg-emerald-100 text-emerald-700 flex items-center justify-center font-bold">
            <CheckCircle2 className="w-4 h-4" />
          </div>
        </div>

        <div className="glass-card px-3.5 py-2.5 border border-rose-500/20 bg-gradient-to-r from-rose-500/5 to-transparent flex items-center justify-between">
          <div>
            <span className="text-[10px] font-bold uppercase tracking-wider text-rose-700">Active Outbreaks</span>
            <div className="text-lg font-bold text-rose-600 mt-0.5">{mapStats?.active_outbreaks || 15} Critical</div>
          </div>
          <div className="w-8 h-8 rounded-lg bg-rose-100 text-rose-600 flex items-center justify-center">
            <AlertTriangle className="w-4 h-4 animate-pulse" />
          </div>
        </div>

        <div className="glass-card px-3.5 py-2.5 border border-amber-500/20 bg-gradient-to-r from-amber-500/5 to-transparent flex items-center justify-between">
          <div>
            <span className="text-[10px] font-bold uppercase tracking-wider text-amber-700">Under Bio-Cover</span>
            <div className="text-lg font-bold text-amber-600 mt-0.5">{mapStats?.under_treatment || 18} Plots</div>
          </div>
          <div className="w-8 h-8 rounded-lg bg-amber-100 text-amber-700 flex items-center justify-center">
            <Droplets className="w-4 h-4" />
          </div>
        </div>

        <div className="glass-card px-3.5 py-2.5 border border-cyan-500/20 bg-gradient-to-r from-cyan-500/5 to-transparent flex items-center justify-between">
          <div>
            <span className="text-[10px] font-bold uppercase tracking-wider text-cyan-700">Spore Wind Vector</span>
            <div className="text-xs font-bold text-gray-900 mt-0.5 flex items-center gap-1">
              <Compass 
                className="w-3.5 h-3.5 text-cyan-600 inline" 
                style={{ transform: `rotate(${windVector.direction_deg}deg)` }} 
              />
              {windVector.speed_kmh} km/h • {windVector.heading_label.split(' ')[0]}
            </div>
          </div>
          <div className="w-8 h-8 rounded-lg bg-cyan-100 text-cyan-700 flex items-center justify-center">
            <Wind className="w-4 h-4" />
          </div>
        </div>
      </div>

      {/* ==================================================================== */}
      {/* 2. REFINED FILTER BAR                                                */}
      {/* ==================================================================== */}
      <div className="glass-card px-3.5 py-2 flex flex-wrap items-center justify-between gap-2 text-xs">
        <div className="flex flex-wrap items-center gap-1.5">
          <div className="flex items-center gap-1 text-gray-500 font-semibold mr-1">
            <Filter className="w-3.5 h-3.5 text-brand-600" />
            <span>Filter:</span>
          </div>

          {[
            { id: 'all', label: 'All Crops' },
            { id: 'tomato', label: '🍅 Tomato' },
            { id: 'potato', label: '🥔 Potato' },
            { id: 'corn', label: '🌽 Corn' },
            { id: 'peach', label: '🍑 Peach' },
            { id: 'grape', label: '🍇 Grape' }
          ].map((c) => (
            <button
              key={c.id}
              onClick={() => setSelectedCrop(c.id)}
              className={`px-2 py-0.5 rounded-md font-medium transition-all ${
                selectedCrop === c.id 
                  ? 'bg-brand-600 text-white shadow-xs' 
                  : 'bg-gray-100 hover:bg-gray-200 text-gray-700'
              }`}
            >
              {c.label}
            </button>
          ))}

          <div className="h-3.5 w-px bg-gray-300 mx-1" />

          {[
            { id: 'all', label: 'All Status' },
            { id: 'outbreak', label: '🔴 Outbreak' },
            { id: 'treatment', label: '🟡 Treatment' },
            { id: 'healthy', label: '🟢 Healthy' }
          ].map((s) => (
            <button
              key={s.id}
              onClick={() => setSelectedStatus(s.id)}
              className={`px-2 py-0.5 rounded-md font-medium transition-all ${
                selectedStatus === s.id 
                  ? 'bg-gray-900 text-white shadow-xs' 
                  : 'bg-gray-100 hover:bg-gray-200 text-gray-700'
              }`}
            >
              {s.label}
            </button>
          ))}

          <div className="h-3.5 w-px bg-gray-300 mx-1" />

          {[
            { id: 'all', label: 'All Range' },
            { id: 'critical', label: '🚨 Immediate (<2km)' },
            { id: 'elevated', label: '⚠️ Perimeter (<5km)' }
          ].map((t) => (
            <button
              key={t.id}
              onClick={() => setSelectedThreat(t.id)}
              className={`px-2 py-0.5 rounded-md font-medium transition-all ${
                selectedThreat === t.id 
                  ? 'bg-rose-600 text-white shadow-xs' 
                  : 'bg-gray-100 hover:bg-gray-200 text-gray-700'
              }`}
            >
              {t.label}
            </button>
          ))}
        </div>

        {/* View Details Link */}
        <div className="text-[11px] text-gray-500 font-medium ml-auto flex items-center gap-1">
          <span>Zoom: <strong className="text-gray-800">{currentZoom >= 11 ? 'Farm Level (1:1)' : 'Macro Overview'}</strong></span>
        </div>
      </div>

      {/* ==================================================================== */}
      {/* 3. INTERACTIVE LEAFLET SATELLITE MAP VIEWPORT                        */}
      {/* ==================================================================== */}
      <div className="glass-card p-1 overflow-hidden h-[580px] relative z-0 shadow-xl border border-gray-200/80">
        
        {/* Floating Live Alert Ticker (Local threats only, offset to avoid zoom/HUD collision) */}
        {tickerItems.length > 0 && (
          <div className="absolute top-16 left-3 lg:top-3 lg:left-14 z-[1000] bg-slate-900/90 backdrop-blur-md text-white px-3 py-1.5 rounded-xl shadow-lg border border-white/15 hidden sm:flex items-center gap-2 max-w-[260px] xl:max-w-sm animate-in fade-in duration-300">
            <span className="relative flex h-2 w-2 shrink-0">
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-rose-400 opacity-75"></span>
              <span className="relative inline-flex rounded-full h-2 w-2 bg-rose-500"></span>
            </span>
            <div className="text-[11px] leading-tight truncate">
              <span className="font-bold text-rose-400 mr-1 uppercase tracking-wide">Live Alert:</span>
              <span className="text-gray-200">{tickerItems[tickerIndex]?.text}</span>
            </div>
          </div>
        )}

        {/* Floating Top-Right Map Controls HUD (Basemap & Layer Toggles) */}
        <div className="absolute top-3 right-3 z-[1000] flex flex-wrap justify-end items-center gap-2 max-w-[calc(100%-3.75rem)]">
          {/* Basemap Switcher */}
          <div className="flex items-center bg-slate-900/85 backdrop-blur-md p-1 rounded-xl border border-white/15 text-[11px] font-semibold text-white shadow-lg">
            <button
              onClick={() => setActiveBasemap('satellite')}
              className={`px-2.5 py-1 rounded-lg transition-all flex items-center gap-1 ${
                activeBasemap === 'satellite' ? 'bg-brand-600 text-white shadow-xs' : 'text-gray-300 hover:text-white'
              }`}
            >
              🛰️ Satellite
            </button>
            <button
              onClick={() => setActiveBasemap('voyager')}
              className={`px-2.5 py-1 rounded-lg transition-all flex items-center gap-1 ${
                activeBasemap === 'voyager' ? 'bg-brand-600 text-white shadow-xs' : 'text-gray-300 hover:text-white'
              }`}
            >
              🗺️ Topo
            </button>
            <button
              onClick={() => setActiveBasemap('dark')}
              className={`px-2.5 py-1 rounded-lg transition-all flex items-center gap-1 ${
                activeBasemap === 'dark' ? 'bg-slate-700 text-white shadow-xs' : 'text-gray-300 hover:text-white'
              }`}
            >
              🌑 Dark
            </button>
          </div>

          {/* Layer Toggles */}
          <div className="flex items-center gap-2 bg-slate-900/85 backdrop-blur-md px-3 py-1.5 rounded-xl border border-white/15 text-[11px] font-medium text-white shadow-lg">
            <Layers className="w-3.5 h-3.5 text-gray-400" />
            <label className="flex items-center gap-1 cursor-pointer hover:text-brand-300 transition-colors">
              <input 
                type="checkbox" 
                checked={showParcels} 
                onChange={(e) => setShowParcels(e.target.checked)} 
                className="rounded text-brand-600 accent-brand-500" 
              />
              Parcels
            </label>
            <label className="flex items-center gap-1 cursor-pointer hover:text-brand-300 transition-colors">
              <input 
                type="checkbox" 
                checked={showBeacons} 
                onChange={(e) => setShowBeacons(e.target.checked)} 
                className="rounded text-brand-600 accent-brand-500" 
              />
              Dots
            </label>
            <label className="flex items-center gap-1 cursor-pointer hover:text-brand-300 transition-colors">
              <input 
                type="checkbox" 
                checked={showCones} 
                onChange={(e) => setShowCones(e.target.checked)} 
                className="rounded text-brand-600 accent-brand-500" 
              />
              Spore Cones
            </label>
            <label className="flex items-center gap-1 cursor-pointer hover:text-brand-300 transition-colors">
              <input 
                type="checkbox" 
                checked={showHalos} 
                onChange={(e) => setShowHalos(e.target.checked)} 
                className="rounded text-brand-600 accent-brand-500" 
              />
              Halos
            </label>
          </div>
        </div>

        <MapContainer 
          center={[centerLat, centerLon]} 
          zoom={location ? 13 : 6} 
          scrollWheelZoom={true}
          className="h-full w-full rounded-2xl z-0"
        >
          {/* Active Basemap Layer */}
          <TileLayer
            key={activeBasemap}
            url={BASEMAPS[activeBasemap].url}
            attribution={BASEMAPS[activeBasemap].attribution}
            maxZoom={19}
          />
          
          <MapController onMove={handleMapMove} onZoom={setCurrentZoom} />
          {location && <MapRecenter lat={location.lat} lon={location.lon} shouldRecenter={shouldRecenter} />}
          <ZoomToCluster lat={centerLat} lon={centerLon} trigger={zoomTrigger} />

          {/* ================================================================ */}
          {/* MACRO ZOOM VIEW (Zoom < 11): Simplified regional cluster badge    */}
          {/* ================================================================ */}
          {currentZoom < 11 && (
            <Marker
              position={[centerLat, centerLon]}
              icon={createMacroClusterIcon(filteredFarms.length, mapStats?.active_outbreaks || 15)}
              eventHandlers={{
                click: () => setZoomTrigger((prev) => prev + 1)
              }}
            >
              <Popup className="custom-agro-popup">
                <div className="p-3 text-white text-xs space-y-1">
                  <div className="font-bold text-sm text-emerald-400">Regional Agricultural Cluster</div>
                  <p className="text-gray-300">44 Cadastral holdings monitored in this district.</p>
                  <button
                    onClick={() => setZoomTrigger((prev) => prev + 1)}
                    className="mt-2 w-full py-1.5 bg-brand-600 text-white rounded font-semibold text-xs"
                  >
                    Zoom in to Farm Plots
                  </button>
                </div>
              </Popup>
            </Marker>
          )}

          {/* ================================================================ */}
          {/* LOCAL FARMLAND VIEW (Zoom >= 11): Detailed Cadastral Parcels     */}
          {/* ================================================================ */}
          {currentZoom >= 11 && (
            <>
              {/* 1. Cadastral Farm Parcel Boundary Polygons */}
              {showParcels && filteredFarms.map((farm) => {
                if (!farm.polygon || farm.polygon.length < 3) return null;
                const style = getParcelStyle(farm);
                return (
                  <Polygon 
                    key={`poly-${farm.id}`} 
                    positions={farm.polygon} 
                    pathOptions={style}
                    eventHandlers={{
                      click: () => setSelectedFarm(farm)
                    }}
                  >
                    <Popup className="custom-agro-popup">
                      <div className="p-3.5 min-w-[240px]">
                        <div className="flex items-center justify-between pb-2 border-b border-gray-700/60 mb-2">
                          <div className="font-bold text-white text-sm">{farm.farm_name}</div>
                          <span className="text-[10px] font-mono bg-emerald-500/20 text-emerald-300 px-2 py-0.5 rounded">
                            {farm.acreage} Ac
                          </span>
                        </div>
                        <div className="text-xs text-gray-300 space-y-1">
                          <p><span className="text-gray-400">Farmer:</span> {farm.farmer_name}</p>
                          <p><span className="text-gray-400">Crop:</span> {farm.crop}</p>
                          <p><span className="text-gray-400">Stage:</span> {farm.growth_stage}</p>
                          <p><span className="text-gray-400">Status:</span> <strong className={farm.is_healthy ? 'text-emerald-400' : 'text-rose-400'}>{farm.disease}</strong></p>
                        </div>
                      </div>
                    </Popup>
                  </Polygon>
                );
              })}

              {/* 2. Spore Dispersion Hazard Cones (ONLY for high-severity epicenters to prevent visual overlap) */}
              {showCones && filteredFarms.map((farm) => {
                if (!farm.is_epicenter || farm.is_healthy || farm.severity < 0.70) return null;
                const conePoints = calculateDispersionCone(farm.lat, farm.lon, windVector.direction_deg, 1.8, 18);
                return (
                  <Polygon
                    key={`cone-${farm.id}`}
                    positions={conePoints}
                    pathOptions={{
                      color: '#ef4444',
                      fillColor: '#f87171',
                      fillOpacity: 0.12,
                      weight: 1,
                      dashArray: '3, 5'
                    }}
                  />
                );
              })}

              {/* 3. Severity Halos (ONLY for Epicenters) */}
              {showHalos && filteredFarms.map((farm) => {
                if (!farm.is_epicenter || farm.is_healthy) return null;
                return (
                  <Circle
                    key={`halo-${farm.id}`}
                    center={[farm.lat, farm.lon]}
                    radius={800}
                    pathOptions={{
                      color: '#ef4444',
                      fillColor: '#ef4444',
                      fillOpacity: 0.08,
                      weight: 1,
                      dashArray: '3, 6'
                    }}
                  />
                );
              })}

              {/* 4. Sleek Centroid Dot Markers */}
              {showBeacons && filteredFarms.map((farm) => {
                const isEffectiveInfected = isFarmInfectedAtTimeline(farm);
                return (
                  <Marker 
                    key={`marker-${farm.id}`} 
                    position={[farm.lat, farm.lon]}
                    icon={createAgroIcon(farm, isEffectiveInfected)}
                  >
                    <Popup className="custom-agro-popup">
                      <div className="font-sans p-3.5 min-w-[260px] max-w-[290px] text-white">
                        {/* Header */}
                        <div className="flex items-start justify-between gap-2 pb-2 border-b border-gray-700/60 mb-2">
                          <div>
                            <div className="text-sm font-bold text-white leading-tight">{farm.farm_name}</div>
                            <div className="text-[11px] text-gray-400 mt-0.5">{farm.farmer_name} • {farm.soil_type}</div>
                          </div>
                          <span className="text-[10px] font-mono bg-white/10 text-emerald-400 px-2 py-0.5 rounded font-semibold shrink-0">
                            {farm.acreage} Ac
                          </span>
                        </div>

                        {/* Threat Meter Badge */}
                        <div className={`text-[10px] font-bold uppercase tracking-wider px-2.5 py-1 rounded-md flex items-center justify-between mb-2.5 ${
                          farm.is_healthy || !isEffectiveInfected
                            ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/30'
                            : farm.threat_level === 'critical'
                            ? 'bg-rose-500/25 text-rose-300 border border-rose-500/40 animate-pulse'
                            : 'bg-amber-500/20 text-amber-300 border border-amber-500/30'
                        }`}>
                          <span className="flex items-center gap-1">
                            {farm.is_healthy || !isEffectiveInfected ? <CheckCircle2 className="w-3 h-3" /> : <AlertTriangle className="w-3 h-3" />}
                            {farm.is_healthy || !isEffectiveInfected ? 'Safe Crop' : farm.threat_level === 'critical' ? 'Critical Perimeter Risk' : 'Elevated Vigilance'}
                          </span>
                          <span className="font-mono text-[9px]">{farm.distance_km} km away</span>
                        </div>

                        {/* Crop & Pathology Stats */}
                        <div className="space-y-1 text-xs text-gray-300">
                          <div className="flex items-center justify-between">
                            <span className="text-gray-400">Crop:</span>
                            <span className="font-semibold text-white">{farm.crop}</span>
                          </div>
                          <div className="flex items-center justify-between">
                            <span className="text-gray-400">Stage:</span>
                            <span className="font-medium">{farm.growth_stage}</span>
                          </div>
                          <div className="flex items-center justify-between">
                            <span className="text-gray-400">Diagnosis:</span>
                            <span className={`font-bold ${farm.is_healthy || !isEffectiveInfected ? 'text-emerald-400' : 'text-rose-400'}`}>
                              {isEffectiveInfected ? farm.disease : 'Healthy (Uninfected)'}
                            </span>
                          </div>

                          {isEffectiveInfected && !farm.is_healthy && (
                            <div className="pt-1.5 border-t border-gray-700/50">
                              <div className="flex items-center justify-between text-[11px] mb-1">
                                <span className="text-gray-400">Inoculum Pressure:</span>
                                <span className="font-mono font-bold text-amber-300">{Math.round(farm.severity * 100)}%</span>
                              </div>
                              <div className="w-full bg-gray-800 rounded-full h-1 overflow-hidden">
                                <div 
                                  className={`h-full rounded-full ${farm.severity > 0.7 ? 'bg-rose-500' : 'bg-amber-500'}`}
                                  style={{ width: `${Math.round(farm.severity * 100)}%` }}
                                />
                              </div>
                              <div className="text-[10px] text-gray-400 mt-1 leading-snug">
                                <span className="text-cyan-400">Vector:</span> {farm.contagion_vector}
                              </div>
                            </div>
                          )}
                        </div>

                        {/* View Treatment Action Button */}
                        <button
                          onClick={() => setSelectedFarm(farm)}
                          className="mt-3 w-full bg-brand-600 hover:bg-brand-500 text-white font-semibold text-xs py-1.5 px-3 rounded-md flex items-center justify-center gap-1.5 transition-all shadow-xs"
                        >
                          <Eye className="w-3.5 h-3.5" />
                          <span>View Treatment & Spray Plan</span>
                        </button>
                      </div>
                    </Popup>
                  </Marker>
                );
              })}

              {/* User Farm Location Radar Sweep */}
              {location && (
                <>
                  <Marker
                    position={[location.lat, location.lon]}
                    icon={L.divIcon({
                      className: 'user-farm-pin',
                      html: `
                        <div style="background-color: #16a34a; width: 18px; height: 18px; border-radius: 50%; border: 2.5px solid white; box-shadow: 0 0 12px #16a34a; display: flex; align-items: center; justify-content: center; color: white;">
                          <div style="width: 6px; height: 6px; background: white; border-radius: 50%;"></div>
                        </div>
                      `,
                      iconSize: [18, 18],
                      iconAnchor: [9, 9]
                    })}
                  >
                    <Popup className="custom-agro-popup">
                      <div className="p-2.5 text-white text-xs">
                        <strong className="text-emerald-400 text-sm block mb-0.5">Your Farm Base</strong>
                        <p className="text-gray-300">Surveillance Radius: 10.0 km</p>
                      </div>
                    </Popup>
                  </Marker>
                  
                  {/* 2km Immediate Threat Perimeter */}
                  <Circle 
                    center={[location.lat, location.lon]} 
                    pathOptions={{ color: '#ef4444', fillColor: '#ef4444', fillOpacity: 0.04, dashArray: '4, 8', weight: 1.2 }} 
                    radius={2000} 
                  />

                  {/* 10km Total Scouting Perimeter */}
                  <Circle 
                    center={[location.lat, location.lon]} 
                    pathOptions={{ color: '#16a34a', fillColor: '#16a34a', fillOpacity: 0.02, dashArray: '5, 10', weight: 1.2 }} 
                    radius={10000} 
                  />
                </>
              )}
            </>
          )}
        </MapContainer>
        
        {/* Loading Indicator */}
        {isFetching && (
          <div className="absolute top-3 left-1/2 -translate-x-1/2 bg-slate-900/90 backdrop-blur-md text-white px-3 py-1 rounded-full shadow-lg border border-white/20 z-[1000] flex items-center gap-1.5">
            <RotateCcw className="w-3 h-3 animate-spin text-brand-400" />
            <span className="text-[11px] font-medium">Syncing telemetry...</span>
          </div>
        )}

        {/* Recenter Button */}
        {location && (
          <button 
            onClick={handleManualRecenter}
            className="absolute bottom-20 right-4 bg-white/95 p-2.5 rounded-full shadow-lg border border-gray-200 z-[1000] hover:bg-brand-50 hover:text-brand-600 transition-all text-gray-700"
            title="Recenter on my farm"
          >
            <Crosshair className="w-4 h-4" />
          </button>
        )}

        {/* ==================================================================== */}
        {/* 4. REFINED 7-DAY TIME-LAPSE SCRUBBER DOCK                            */}
        {/* (Inset with right-24 to avoid colliding with chat bubble)           */}
        {/* ==================================================================== */}
        <div className="absolute bottom-3 left-3 right-20 z-[1000] bg-slate-950/92 backdrop-blur-md border border-white/15 rounded-xl px-3.5 py-2.5 shadow-2xl text-white">
          <div className="flex items-center justify-between gap-3">
            
            {/* Playback Controls */}
            <div className="flex items-center gap-1.5 shrink-0">
              <button
                onClick={togglePlayback}
                className="w-8 h-8 rounded-lg bg-brand-600 hover:bg-brand-500 text-white flex items-center justify-center transition-all shadow-xs"
                title={isPlaying ? "Pause contagion simulation" : "Play 7-day contagion wave"}
              >
                {isPlaying ? <Pause className="w-3.5 h-3.5" /> : <Play className="w-3.5 h-3.5 ml-0.5" />}
              </button>

              <button
                onClick={resetTimeline}
                className="w-8 h-8 rounded-lg bg-slate-800 hover:bg-slate-700 text-gray-300 flex items-center justify-center transition-all border border-white/10"
                title="Reset to Today"
              >
                <RotateCcw className="w-3.5 h-3.5" />
              </button>

              <div className="flex bg-slate-800 rounded-md p-0.5 border border-white/10 text-[10px] font-mono">
                {[1, 2, 4].map((s) => (
                  <button
                    key={s}
                    onClick={() => setPlaySpeed(s)}
                    className={`px-1.5 py-0.5 rounded font-semibold transition-all ${
                      playSpeed === s ? 'bg-brand-600 text-white' : 'text-gray-400 hover:text-white'
                    }`}
                  >
                    {s}x
                  </button>
                ))}
              </div>
            </div>

            {/* Interactive Timeline Scrubber Slider */}
            <div className="flex-1 min-w-[200px] px-1">
              <div className="flex items-center justify-between text-[10px] mb-1 font-medium">
                <span className="text-gray-400">Day -7 (Epicenter)</span>
                <span className="font-bold text-white text-[11px] px-2 py-0.5 bg-brand-600/30 border border-brand-500/40 rounded-full">
                  {getTimelineLabel(timelineDay)}
                </span>
                <span className="text-emerald-400 font-semibold">Today (Live)</span>
              </div>

              <input
                type="range"
                min="0"
                max="7"
                step="1"
                value={timelineDay}
                onChange={(e) => {
                  setIsPlaying(false);
                  setTimelineDay(parseInt(e.target.value));
                }}
                className="w-full accent-brand-500 h-1.5 bg-slate-800 rounded cursor-pointer"
              />
            </div>

            {/* Dynamic Outbreak Wave Status */}
            <div className="shrink-0 text-right pl-1">
              <div className="text-[9px] text-gray-400 uppercase tracking-wide">Infection Wave</div>
              <div className="text-xs font-bold text-white">
                <span className={affectedCountAtTimeline > 0 ? 'text-rose-400' : 'text-emerald-400'}>
                  {affectedCountAtTimeline}
                </span>
                <span className="text-gray-400 font-normal"> / {filteredFarms.length} Farms</span>
              </div>
            </div>

          </div>
        </div>
      </div>

      {/* ==================================================================== */}
      {/* 5. TREATMENT & SPRAY PROTOCOL MODAL / DRAWER                         */}
      {/* ==================================================================== */}
      {selectedFarm && (
        <div className="fixed inset-0 z-[2000] bg-black/60 backdrop-blur-xs flex items-center justify-center p-4 animate-in fade-in duration-200">
          <div className="bg-slate-900 border border-white/20 rounded-2xl max-w-md w-full p-5 text-white shadow-2xl relative max-h-[85vh] overflow-y-auto">
            
            <button
              onClick={() => setSelectedFarm(null)}
              className="absolute top-4 right-4 p-1.5 rounded-full bg-slate-800 hover:bg-slate-700 text-gray-400 hover:text-white transition-colors"
            >
              <X className="w-4 h-4" />
            </button>

            <div className="flex items-center gap-3 mb-3">
              <div className="w-10 h-10 rounded-xl bg-brand-500/20 border border-brand-500/30 flex items-center justify-center text-brand-400">
                <Eye className="w-5 h-5" />
              </div>
              <div>
                <h3 className="text-base font-bold text-white leading-tight">{selectedFarm.farm_name}</h3>
                <p className="text-xs text-gray-400 mt-0.5">
                  Farmer: <strong className="text-white">{selectedFarm.farmer_name}</strong> • {selectedFarm.acreage} Ac • {selectedFarm.soil_type}
                </p>
              </div>
            </div>

            <div className={`p-3 rounded-xl mb-3 border ${
              selectedFarm.is_healthy
                ? 'bg-emerald-500/10 border-emerald-500/30 text-emerald-300'
                : 'bg-rose-500/15 border-rose-500/30 text-rose-300'
            }`}>
              <div className="flex items-center justify-between mb-1">
                <span className="text-[10px] uppercase tracking-wider font-semibold">Pathology Assessment</span>
                <span className="text-[10px] font-mono font-bold bg-white/10 px-2 py-0.5 rounded">
                  {selectedFarm.pathogen_type} Pathogen
                </span>
              </div>
              <div className="text-sm font-bold text-white">{selectedFarm.disease}</div>
              <p className="text-[11px] text-gray-300 mt-1">
                Vector Transmission: <span className="text-cyan-300">{selectedFarm.contagion_vector}</span>
              </p>
            </div>

            <div className="space-y-2 mb-4">
              <h4 className="text-[11px] uppercase tracking-wider text-gray-400 font-semibold">Prescription & Containment Protocol</h4>
              
              <div className="p-2.5 bg-slate-800/80 rounded-lg border border-white/10 text-xs space-y-0.5">
                <strong className="text-emerald-400 block font-semibold">1. Field Sanitation & Pruning</strong>
                <p className="text-gray-300 text-[11px]">
                  {selectedFarm.treatment || "Inspect crop boundary rows. Remove heavily infected leaves with sterile shears. Suspend overhead sprinkler irrigation."}
                </p>
              </div>

              <div className="p-2.5 bg-slate-800/80 rounded-lg border border-white/10 text-xs space-y-0.5">
                <strong className="text-amber-400 block font-semibold">2. Bio-Chemical Cover Spray</strong>
                <p className="text-gray-300 text-[11px]">
                  Apply broad-spectrum copper oxychloride (50% WP @ 2.5g/L) or targeted systemic fungicide during calm morning hours (wind &lt; 8 km/h).
                </p>
              </div>

              <div className="p-2.5 bg-slate-800/80 rounded-lg border border-white/10 text-xs space-y-0.5">
                <strong className="text-cyan-400 block font-semibold">3. Downwind Spore Mitigation</strong>
                <p className="text-gray-300 text-[11px]">
                  Alert adjacent parcels in the {windVector.heading_label} vector. Spray organic neem oil formulation (1500 ppm @ 5ml/L) as a protective barrier.
                </p>
              </div>
            </div>

            <div className="flex items-center justify-end gap-2 pt-2 border-t border-gray-800">
              <button
                onClick={() => setSelectedFarm(null)}
                className="px-3 py-1.5 bg-slate-800 hover:bg-slate-700 text-gray-300 rounded-lg text-xs font-semibold"
              >
                Close
              </button>
              <button
                onClick={() => {
                  alert(`Containment alert dispatched for ${selectedFarm.farm_name}! Extension officer notified.`);
                  setSelectedFarm(null);
                }}
                className="px-3.5 py-1.5 bg-brand-600 hover:bg-brand-500 text-white rounded-lg text-xs font-semibold shadow-md flex items-center gap-1.5"
              >
                <CheckCircle2 className="w-3.5 h-3.5" />
                <span>Confirm Protocol</span>
              </button>
            </div>

          </div>
        </div>
      )}

    </div>
  );
};

export default MapWidget;