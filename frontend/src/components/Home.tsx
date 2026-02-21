import { useEffect, useState } from 'react';
import { Sun, CloudRain, Wind, AlertTriangle, CheckCircle, Droplets, MapPin } from 'lucide-react';
import { useStore } from '../store/useStore';
import { FarmService } from '../services/api';

const Home = ({ setActiveTab }: { setActiveTab: (tab: string) => void }) => {
  const { mapData, location, weather, setWeather } = useStore();
  const [recentAlerts, setRecentAlerts] = useState<any[]>([]);

  useEffect(() => {
    const fetchWeather = async () => {
      // Only fetch if we don't have weather data yet
      if (weather) return;
      
      try {
        const data = await FarmService.getWeather(location?.lat, location?.lon);
        setWeather(data);
      } catch (e) {
        console.error("Weather error", e);
      }
    };
    fetchWeather();
    
    // Simulating "Recent Alerts" from map data
    if (mapData.length > 0) {
      setRecentAlerts(mapData.slice(0, 3));
    }
  }, [mapData, location, weather, setWeather]);

  return (
    <div className="space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-500">
      
      {/* Welcome Banner */}
      <div className="relative overflow-hidden rounded-3xl bg-gradient-to-r from-brand-800 to-brand-600 text-white p-8 shadow-xl">
        <div className="relative z-10">
          <h2 className="text-3xl font-bold mb-2">Good Morning, Farmer!</h2>
          <p className="text-brand-100 text-lg max-w-xl">
            {weather 
              ? (weather.risk_level === 'High' 
                  ? "⚠️ High disease risk detected today due to weather conditions. Please check your crops." 
                  : "Conditions look good today. Great day for field scouting.")
              : "Checking local weather conditions..."}
          </p>
          
          <button 
            onClick={() => setActiveTab('diagnose')}
            className="mt-6 bg-white text-brand-700 px-6 py-3 rounded-xl font-bold hover:bg-brand-50 transition-colors shadow-lg flex items-center gap-2"
          >
            <MapPin className="w-5 h-5" /> Scout & Scan Now
          </button>
        </div>
        
        {/* Decorative Background */}
        <div className="absolute right-0 top-0 h-full w-1/3 opacity-10 pointer-events-none">
           <Sun className="w-64 h-64 -mt-10 -mr-10" />
        </div>
      </div>

      <div className="grid md:grid-cols-3 gap-6">
        
        {/* Weather Card */}
        <div className="glass-card p-6 md:col-span-2">
           <h3 className="font-bold text-gray-800 mb-4 flex items-center gap-2">
             <Sun className="w-5 h-5 text-orange-500" /> Live Field Conditions
           </h3>
           
           {weather ? (
             <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
               <WeatherMetric 
                 label="Temperature" 
                 value={`${weather.temp}°C`} 
                 icon={<Sun className="text-orange-500" />} 
               />
               <WeatherMetric 
                 label="Humidity" 
                 value={`${weather.humidity}%`} 
                 icon={<Droplets className="text-blue-500" />} 
                 alert={weather.humidity > 80}
               />
               <WeatherMetric 
                 label="Rain Chance" 
                 value={`${weather.rain_prob}%`} 
                 icon={<CloudRain className="text-gray-500" />} 
               />
               <WeatherMetric 
                 label="Wind" 
                 value={`${weather.wind} km/h`} 
                 icon={<Wind className="text-teal-500" />} 
               />
             </div>
           ) : (
             <div className="grid grid-cols-2 md:grid-cols-4 gap-4 animate-pulse">
               {[...Array(4)].map((_, i) => (
                 <div key={i} className="h-32 bg-gray-100 rounded-2xl border border-gray-200"></div>
               ))}
             </div>
           )}

           {weather?.risk_message && (
             <div className={`mt-6 p-4 rounded-xl flex items-start gap-3 ${weather.risk_level === 'High' ? 'bg-red-50 text-red-700' : 'bg-green-50 text-green-700'}`}>
               <AlertTriangle className="w-5 h-5 flex-shrink-0 mt-0.5" />
               <div>
                 <strong className="block text-sm font-bold uppercase tracking-wide">Forecast Advisory</strong>
                 <span className="text-sm">{weather.risk_message}</span>
               </div>
             </div>
           )}
        </div>

        {/* Recent Reports */}
        <div className="glass-card p-6">
          <h3 className="font-bold text-gray-800 mb-4 flex items-center gap-2">
             <AlertTriangle className="w-5 h-5 text-amber-500" /> Recent Reports
          </h3>
          
          <div className="space-y-3">
             {recentAlerts.length > 0 ? recentAlerts.map((alert, idx) => (
               <div key={idx} className="flex items-center gap-3 p-3 bg-white/60 rounded-xl border border-white/50 shadow-sm">
                  <div className="w-10 h-10 rounded-full bg-red-100 flex items-center justify-center flex-shrink-0">
                     <AlertTriangle className="w-5 h-5 text-red-600" />
                  </div>
                  <div className="min-w-0">
                     <p className="text-sm font-bold text-gray-800 truncate">{alert.disease}</p>
                     <p className="text-xs text-gray-500">Reported recently</p>
                  </div>
               </div>
             )) : (
               <div className="text-center py-8 text-gray-500">
                 <CheckCircle className="w-12 h-12 text-green-400 mx-auto mb-2" />
                 <p>No recent outbreaks reported!</p>
               </div>
             )}
          </div>
        </div>
      </div>
    </div>
  );
};

const WeatherMetric = ({ label, value, icon, alert }: any) => (
  <div className={`p-4 rounded-2xl border ${alert ? 'bg-red-50 border-red-200' : 'bg-white/50 border-white/60'} flex flex-col items-center justify-center text-center shadow-sm`}>
    <div className="mb-2">{icon}</div>
    <div className={`text-2xl font-bold ${alert ? 'text-red-700' : 'text-gray-800'}`}>{value}</div>
    <div className="text-xs text-gray-500 uppercase font-semibold tracking-wider">{label}</div>
  </div>
);

export default Home;
