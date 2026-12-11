import React from 'react';
import { Scan, Map, LogOut, Sprout, Home as HomeIcon, BarChart3 } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { useStore } from '../store/useStore';
import LanguageSwitcher from './LanguageSwitcher';

interface SidebarProps {
  activeTab: string;
  setActiveTab: (tab: string) => void;
}

const Sidebar: React.FC<SidebarProps> = ({ activeTab, setActiveTab }) => {
  const { t } = useTranslation();
  const { setStarted } = useStore();

  const menuItems = [
    { id: 'home', icon: HomeIcon, label: t('dashboard.home') },
    { id: 'diagnose', icon: Scan, label: t('dashboard.diagnose') },
    { id: 'map', icon: Map, label: t('dashboard.map') },
    { id: 'stats', icon: BarChart3, label: t('dashboard.history') },
  ];

  return (
    <>
      {/* Desktop Sidebar */}
      <div className="hidden md:flex flex-col w-64 glass border-r-0 h-screen fixed left-0 top-0 z-30">
        <div 
          className="p-6 border-b border-white/20 flex items-center gap-3 cursor-pointer hover:bg-white/10 transition-colors"
          onClick={() => setActiveTab('home')}
        >
          <div className="bg-brand-100 p-1.5 rounded-lg">
            <Sprout className="h-8 w-8 text-brand-600" />
          </div>
          <span className="text-xl font-bold text-gray-900 tracking-tight">{t('app_name')}</span>
        </div>

        <nav className="flex-1 p-4 space-y-2">
          {menuItems.map((item) => (
            <button
              key={item.id}
              onClick={() => setActiveTab(item.id)}
              className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl transition-all ${
                activeTab === item.id
                  ? 'bg-brand-500/10 text-brand-800 font-bold shadow-sm ring-1 ring-brand-200 backdrop-blur-md'
                  : 'text-gray-600 hover:bg-white/40 hover:text-brand-700'
              }`}
            >
              <item.icon className={`h-5 w-5 ${activeTab === item.id ? 'text-brand-600' : 'text-gray-500'}`} />
              {item.label}
            </button>
          ))}
        </nav>

        <div className="p-4 space-y-3 border-t border-white/20">
          <div className="px-2">
            <LanguageSwitcher />
          </div>
          <button 
            onClick={() => setStarted(false)}
            className="w-full flex items-center gap-3 px-4 py-3 text-gray-600 hover:text-red-600 hover:bg-red-50 rounded-xl transition-colors"
          >
            <LogOut className="h-5 w-5" />
            {t('nav.logout')}
          </button>
        </div>
      </div>

      {/* Mobile Bottom Nav */}
      <div className="md:hidden fixed bottom-0 left-0 right-0 bg-white border-t border-gray-200 z-50 px-6 py-2 flex justify-between items-center shadow-[0_-4px_20px_rgba(0,0,0,0.05)]">
        {menuItems.slice(0, 4).map((item) => (
          <button
            key={item.id}
            onClick={() => setActiveTab(item.id)}
            className={`flex flex-col items-center gap-1 p-2 rounded-lg transition-colors ${
              activeTab === item.id ? 'text-brand-600' : 'text-gray-400'
            }`}
          >
            <item.icon className="h-6 w-6" />
            <span className="text-[10px] font-medium">{item.label}</span>
          </button>
        ))}
      </div>
    </>
  );
};

export default Sidebar;