import { useState, useEffect } from 'react';
import Sidebar from './components/Sidebar';
import DiagnosisTool from './components/DiagnosisTool';
import MapWidget from './components/MapWidget';
import ChatWidget from './components/ChatWidget';
import Home from './components/Home';
import LandingPage from './components/LandingPage';
import StatsWidget from './components/StatsWidget';
import { useTranslation } from 'react-i18next';
import { useStore } from './store/useStore';
import { FarmService } from './services/api';
import { ToastProvider } from './components/ToastProvider';
import { useToast } from './hooks/useToast';
import './i18n';

// Inner component to use the toast hook
const DashboardContent = () => {
  const [activeTab, setActiveTab] = useState('home');
  const [isEditingFarm, setIsEditingFarm] = useState(false);
  const { t } = useTranslation();
  const { started, setStarted, farmName, setFarmName, setMapData, setLocation, address, setAddress, location } = useStore();
  const { showToast } = useToast();

  useEffect(() => {
    if (started) {
      // 1. Fetch Map Data
      const fetchMapData = async () => {
        try {
          const data = await FarmService.getMapData(location?.lat, location?.lon);
          setMapData(data);
        } catch (error) {
          console.error("Failed to fetch map data", error);
        }
      };
      fetchMapData();

      // 2. Detect Real Location (Only if not already detected to avoid toast spam)
      if ("geolocation" in navigator && !location) {
        navigator.geolocation.getCurrentPosition(async (position) => {
          const { latitude, longitude } = position.coords;
          setLocation({ lat: latitude, lon: longitude });
          
          try {
            const geoData = await FarmService.reverseGeocode(latitude, longitude);
            const city = geoData.address.city || geoData.address.town || geoData.address.village || "Unknown Location";
            const country = geoData.address.country || "";
            const newAddress = `${city}, ${country}`;
            setAddress(newAddress);
            showToast(`${t('dashboard.location_detected')} ${newAddress}`, 'success');
          } catch {
            setAddress("Location detected");
          }
        }, (err) => {
          console.error("Location error", err);
          setAddress("Location unavailable");
          // Fallback to a central coordinate if GPS fails
          setLocation({ lat: 20.5937, lon: 78.9629 }); 
          showToast(t('dashboard.location_unavailable'), 'info');
        });
      }
    }
  }, [started, setMapData, setLocation, setAddress, location, showToast, t]);

  if (!started) {
    return (
      <LandingPage
        onStart={() => setStarted(true)}
        onViewDemo={() => {
          setActiveTab('diagnose');
          setStarted(true);
        }}
      />
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-green-50 to-emerald-100 flex font-sans text-gray-800">
      <Sidebar activeTab={activeTab} setActiveTab={setActiveTab} />
      
      <main className="flex-1 md:ml-64 p-4 md:p-8 overflow-hidden h-screen overflow-y-auto pb-24 md:pb-8">
        <div className="max-w-7xl mx-auto space-y-8">
          
          {/* Header (Hidden on Home for cleaner look) */}
          {activeTab !== 'home' && (
            <header className="flex flex-col md:flex-row md:justify-between md:items-center gap-4 glass-card p-6 animate-in fade-in slide-in-from-top-4 duration-500">
              <div>
                <h1 className="text-3xl font-bold text-gray-900 capitalize tracking-tight">
                  {t(`dashboard.${activeTab}`, activeTab)}
                </h1>
                <p className="text-gray-500 mt-1 font-medium">
                  {activeTab === 'diagnose' ? t('dashboard.upload_instruction') : t('dashboard.manage_insights')}
                </p>
              </div>
              
              <div className="flex items-center gap-4">
                <div className="hidden md:flex items-center gap-2 bg-white/80 px-4 py-2.5 rounded-xl border border-white/60 shadow-sm backdrop-blur-md group relative">
                  <div className="w-2 h-2 rounded-full bg-brand-500 animate-pulse"></div>
                  <span className="text-sm font-semibold text-gray-600">{t('dashboard.farm_label')}:</span>
                  
                  {isEditingFarm ? (
                    <input 
                      autoFocus
                      className="text-sm font-bold text-gray-900 bg-brand-50/50 border-b border-brand-500 outline-none px-1"
                      value={farmName}
                      onChange={(e) => setFarmName(e.target.value)}
                      onBlur={() => {
                        setIsEditingFarm(false);
                        showToast(t('dashboard.farm_updated'), 'success');
                      }}
                      onKeyDown={(e) => {
                         if (e.key === 'Enter') {
                           setIsEditingFarm(false);
                           showToast(t('dashboard.farm_updated'), 'success');
                         }
                      }}
                    />
                  ) : (
                    <span 
                      className="text-sm font-bold text-gray-900 cursor-pointer hover:text-brand-600 transition-colors flex items-center gap-1"
                      onClick={() => setIsEditingFarm(true)}
                    >
                      {farmName} • {address}
                      <svg className="w-3 h-3 opacity-0 group-hover:opacity-100 transition-opacity" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M15.232 5.232l3.536 3.536m-2.036-5.036a2.5 2.5 0 113.536 3.536L6.5 21.036H3v-3.572L16.732 3.732z" /></svg>
                    </span>
                  )}
                </div>
              </div>
            </header>
          )}

          {/* Dynamic Content Area */}
          <div className="min-h-[500px]">
            {activeTab === 'home' && <Home setActiveTab={setActiveTab} />}
            {activeTab === 'diagnose' && <DiagnosisTool />}
            {activeTab === 'map' && <MapWidget />}
            {activeTab === 'stats' && <StatsWidget />}
          </div>
        </div>
      </main>

      {/* Floating Chat Widget */}
      <ChatWidget />
    </div>
  );
};

const Dashboard = () => (
  <ToastProvider>
    <DashboardContent />
  </ToastProvider>
);

export default Dashboard;
