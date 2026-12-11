import { useEffect, useMemo, type ReactNode } from 'react';
import { Sun, CloudRain, Wind, AlertTriangle, CheckCircle, Droplets, MapPin } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { useStore } from '../store/useStore';
import { FarmService } from '../services/api';

interface WeatherMetricProps {
  label: string;
  value: string;
  icon: ReactNode;
  alert?: boolean;
}

const Home = ({ setActiveTab }: { setActiveTab: (tab: string) => void }) => {
  const { mapData, location, weather, setWeather } = useStore();
  const { t } = useTranslation();

  useEffect(() => {
    let active = true;
    const fetchWeather = async () => {
      try {
        const data = await FarmService.getWeather(location?.lat, location?.lon);
        if (active && !data.error) {
          setWeather(data);
        }
      } catch (e) {
        console.error("Weather error", e);
      }
    };
    fetchWeather();
    return () => {
      active = false;
    };
  }, [location?.lat, location?.lon, setWeather]);

  const recentAlerts = useMemo(() => {
    if (!mapData || mapData.length === 0) return [];
    const infected = mapData.filter((f) => !f.is_healthy && (f.is_real || f.status === 'active_outbreak'));
    return (infected.length > 0 ? infected : mapData).slice(0, 3);
  }, [mapData]);

  return (
    <div className="space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-500">
      
      {/* Welcome Banner */}
      <div className="relative overflow-hidden rounded-3xl bg-gradient-to-r from-brand-800 to-brand-600 text-white p-8 shadow-xl">
        <div className="relative z-10">
          <h2 className="text-3xl font-bold mb-2">{t('dashboard.welcome')}</h2>
          <p className="text-brand-100 text-lg max-w-xl">
            {weather 
              ? (weather.risk_level === 'High' 
                  ? t('dashboard.risk_high')
                  : t('dashboard.risk_low'))
              : t('dashboard.checking_weather')}
          </p>
          
          <button 
            onClick={() => setActiveTab('diagnose')}
            className="mt-6 bg-white text-brand-700 px-6 py-3 rounded-xl font-bold hover:bg-brand-50 transition-colors shadow-lg flex items-center gap-2"
          >
            <MapPin className="w-5 h-5" /> {t('dashboard.scout_now')}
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
             <Sun className="w-5 h-5 text-orange-500" /> {t('dashboard.live_conditions')}
           </h3>
           
           {weather && weather.temp !== undefined ? (
             <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
               <WeatherMetric 
                 label={t('dashboard.temperature')}
                 value={`${weather.temp}°C`} 
                 icon={<Sun className="text-orange-500" />} 
               />
               <WeatherMetric 
                 label={t('dashboard.humidity')}
                 value={`${weather.humidity ?? 0}%`} 
                 icon={<Droplets className="text-blue-500" />} 
                 alert={(weather.humidity ?? 0) > 80}
               />
               <WeatherMetric 
                 label={t('dashboard.rain_chance')}
                 value={`${weather.rain_prob ?? 0}%`} 
                 icon={<CloudRain className="text-gray-500" />} 
               />
               <WeatherMetric 
                 label={t('dashboard.wind')}
                 value={`${weather.wind ?? 0} km/h`} 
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
                 <strong className="block text-sm font-bold uppercase tracking-wide">{t('dashboard.forecast_advisory')}</strong>
                 <span className="text-sm">{weather.risk_message}</span>
               </div>
             </div>
           )}
        </div>

        {/* Recent Reports */}
        <div className="glass-card p-6">
          <h3 className="font-bold text-gray-800 mb-4 flex items-center gap-2">
             <AlertTriangle className="w-5 h-5 text-amber-500" /> {t('dashboard.recent_reports')}
          </h3>
          
          <div className="space-y-3">
             {recentAlerts.length > 0 ? recentAlerts.map((alert) => (
               <button
                 key={alert.id}
                 type="button"
                 onClick={() => setActiveTab('map')}
                 className="w-full text-left flex items-center gap-3 p-3 bg-white/60 hover:bg-white rounded-xl border border-white/50 shadow-sm transition-colors"
               >
                  <div className="w-10 h-10 rounded-full bg-red-100 flex items-center justify-center flex-shrink-0">
                     <AlertTriangle className="w-5 h-5 text-red-600" />
                  </div>
                  <div className="min-w-0">
                     <p className="text-sm font-bold text-gray-800 truncate">{alert.disease}</p>
                     <p className="text-xs text-gray-500 truncate">
                       {alert.farm_name} • {alert.timestamp || alert.timestamp_str || 'Recent'}
                     </p>
                  </div>
               </button>
             )) : (
               <div className="text-center py-8 text-gray-500">
                 <CheckCircle className="w-12 h-12 text-green-400 mx-auto mb-2" />
                 <p>{t('dashboard.no_outbreaks')}</p>
               </div>
             )}
          </div>
        </div>
      </div>
    </div>
  );
};

const WeatherMetric = ({ label, value, icon, alert }: WeatherMetricProps) => (
  <div className={`p-4 rounded-2xl border ${alert ? 'bg-red-50 border-red-200' : 'bg-white/50 border-white/60'} flex flex-col items-center justify-center text-center shadow-sm`}>
    <div className="mb-2">{icon}</div>
    <div className={`text-2xl font-bold ${alert ? 'text-red-700' : 'text-gray-800'}`}>{value}</div>
    <div className="text-xs text-gray-500 uppercase font-semibold tracking-wider">{label}</div>
  </div>
);

export default Home;
