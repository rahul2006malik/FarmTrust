import { useEffect, useState } from 'react';
import { MapContainer, TileLayer, Popup, Circle, Marker, useMapEvents, useMap } from 'react-leaflet';
import { Map as MapIcon, Info, RefreshCw, AlertTriangle, CheckCircle2 } from 'lucide-react';
import { useStore } from '../store/useStore';
import { FarmService } from '../services/api';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';

// Fix Leaflet icons
import icon from 'leaflet/dist/images/marker-icon.png';
import iconShadow from 'leaflet/dist/images/marker-shadow.png';

let DefaultIcon = L.icon({
  iconUrl: icon,
  shadowUrl: iconShadow,
  iconSize: [25, 41],
  iconAnchor: [12, 41],
  popupAnchor: [1, -34]
});
L.Marker.prototype.options.icon = DefaultIcon;

// Custom dot icon for better map visualization
const createDotIcon = (color: string) => {
  return L.divIcon({
    className: 'custom-dot-icon',
    // Slightly larger (18px) for easier clicking
    html: `<div style="background-color: ${color}; width: 18px; height: 18px; border-radius: 50%; border: 3px solid white; box-shadow: 0 2px 4px rgba(0,0,0,0.3); transition: transform 0.2s;"></div>`,
    iconSize: [18, 18],
    iconAnchor: [9, 9],
    popupAnchor: [0, -10]
  });
};

// Component to handle map movement
const MapController = ({ onMove }: { onMove: () => void }) => {
  useMapEvents({
    moveend: () => {
      onMove();
    }
  });
  return null;
};

// Component to handle programmatic center changes without full remount
const MapRecenter = ({ lat, lon, shouldRecenter }: { lat: number, lon: number, shouldRecenter: boolean }) => {
  const map = useMap();
  useEffect(() => {
    if (shouldRecenter) {
      map.setView([lat, lon], map.getZoom(), { animate: true });
    }
  }, [lat, lon, map, shouldRecenter]);
  return null;
};

const MapWidget = () => {
  const { mapData, setMapData, location } = useStore();
  const [isFetching, setIsFetching] = useState(false);
  const [shouldRecenter, setShouldRecenter] = useState(true);
  
  // Default center (Central India) if no location
  const centerLat = location ? location.lat : 20.5937;
  const centerLon = location ? location.lon : 78.9629;

  // Initial load: Fetch data around user only once
  useEffect(() => {
    if (location) {
      fetchArea();
    }
  }, [location?.lat, location?.lon]);

  // Disable auto-recentering after the first user interaction
  const handleMapMove = () => {
    setShouldRecenter(false);
  };

  const handleManualRecenter = () => {
    setShouldRecenter(true);
    fetchArea(); // Refresh data on manual recenter
    setTimeout(() => setShouldRecenter(false), 1000);
  };

  const fetchArea = async () => {
    if (!location) return;
    setIsFetching(true);
    try {
      // Always pass user location to get the fixed 10km radius simulation
      const data = await FarmService.getMapData(location.lat, location.lon);
      setMapData(data);
    } catch (e) {
      console.error("Map fetch error", e);
    } finally {
      setIsFetching(false);
    }
  };

  const getDiseaseColor = (disease: string) => {
    const d = disease.toLowerCase();
    if (d.includes('tomato')) return '#ef4444'; // Red
    if (d.includes('potato')) return '#78350f'; // Brown
    if (d.includes('corn') || d.includes('maize')) return '#eab308'; // Yellow
    if (d.includes('apple') || d.includes('grape')) return '#22c55e'; // Green
    if (d.includes('rice') || d.includes('wheat')) return '#f97316'; // Orange
    
    // Hash-based fallback for unknown diseases to ensure consistent colors
    let hash = 0;
    for (let i = 0; i < d.length; i++) {
      hash = d.charCodeAt(i) + ((hash << 5) - hash);
    }
    const c = (hash & 0x00FFFFFF).toString(16).toUpperCase();
    return '#' + '00000'.substring(0, 6 - c.length) + c;
  };

  return (
    <div className="space-y-6 animate-in fade-in slide-in-from-bottom-4 duration-500">
      <div className="glass-card p-1 overflow-hidden h-[600px] relative z-0 shadow-2xl">
        <MapContainer 
          center={[centerLat, centerLon]} 
          zoom={location ? 12 : 5} 
          scrollWheelZoom={true}
          className="h-full w-full rounded-2xl z-0"
        >
          <TileLayer
            url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
            attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
          />
          
          <MapController onMove={handleMapMove} />
          {location && <MapRecenter lat={location.lat} lon={location.lon} shouldRecenter={shouldRecenter} />}
          
          {mapData.map((pos, i) => (
            <Marker 
              key={`${pos.lat}-${pos.lon}-${i}`} 
              position={[pos.lat, pos.lon]}
              icon={createDotIcon(getDiseaseColor(pos.disease))}
            >
              <Popup>
                <div className="font-sans p-3 min-w-[200px]">
                  <div className="flex items-center gap-2 mb-3 pb-2 border-b border-gray-100">
                    <div className="w-3 h-3 rounded-full shadow-sm shrink-0" style={{ backgroundColor: getDiseaseColor(pos.disease) }}></div>
                    <strong className="text-gray-900 text-sm font-bold leading-tight">{pos.disease}</strong>
                  </div>
                  
                  <div className={`text-[10px] font-bold uppercase tracking-wider px-2.5 py-1.5 rounded-md inline-flex items-center gap-1.5 shadow-sm mb-3 w-full justify-center ${
                    pos.is_real ? 'bg-green-100 text-green-800 border border-green-200' : 'bg-amber-100 text-amber-800 border border-amber-200'
                  }`}>
                    {pos.is_real ? <CheckCircle2 className="w-3 h-3" /> : <AlertTriangle className="w-3 h-3" />}
                    {pos.is_real ? 'Verified Report' : 'Potential Risk'}
                  </div>

                  <div className="space-y-1.5">
                    <p className="text-xs text-gray-600 flex items-center justify-between">
                      <span className="text-gray-400">Detected:</span>
                      <span className="font-medium">{pos.timestamp || 'Recently'}</span>
                    </p>
                    {pos.confidence && (
                      <p className="text-xs text-gray-600 flex items-center justify-between">
                        <span className="text-gray-400">Confidence:</span>
                        <span className="font-medium">{pos.confidence}</span>
                      </p>
                    )}
                  </div>
                </div>
              </Popup>
            </Marker>
          ))}

          {location && (
            <Circle 
              center={[location.lat, location.lon]} 
              pathOptions={{ color: '#16a34a', fillColor: '#16a34a', fillOpacity: 0.1, dashArray: '5, 10' }} 
              radius={10000} 
            />
          )}
        </MapContainer>
        
        {/* Loading Indicator */}
        {isFetching && (
          <div className="absolute top-4 left-16 bg-white/90 backdrop-blur-md px-3 py-1.5 rounded-lg shadow-md border border-gray-200 z-[1000] flex items-center gap-2">
            <RefreshCw className="w-3 h-3 animate-spin text-brand-600" />
            <span className="text-xs font-medium text-gray-600">Updating map...</span>
          </div>
        )}
        
        {/* Recenter Button */}
        {location && !shouldRecenter && (
           <button 
             onClick={handleManualRecenter}
             className="absolute bottom-4 right-4 bg-white/90 p-3 rounded-full shadow-lg border border-gray-200 z-[1000] hover:bg-brand-50 transition-colors text-brand-600"
             title="Recenter on my location"
           >
             <RefreshCw className="w-5 h-5" />
           </button>
        )}

        {/* Overlay Legend */}
        <div className="absolute top-4 right-4 bg-white/90 backdrop-blur-md p-4 rounded-xl shadow-lg border border-white/50 z-[1000] max-w-xs">
           <h4 className="font-bold text-gray-800 flex items-center gap-2 mb-2">
              <MapIcon className="w-4 h-4 text-brand-600" /> Community Map
           </h4>
           <p className="text-xs text-gray-600 leading-relaxed">
              Real-time visualization of disease outbreaks. Pan to scan other regions.
           </p>
           <div className="mt-3 flex items-center gap-2 text-xs font-medium text-brand-700 bg-brand-50 px-2 py-1 rounded-lg">
              <Info className="w-3 h-3" />
              <span>Live community updates</span>
           </div>
        </div>
      </div>
    </div>
  );
};

export default MapWidget;