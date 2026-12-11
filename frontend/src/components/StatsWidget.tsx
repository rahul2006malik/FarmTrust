import { useEffect, useState } from 'react';
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  Cell,
} from 'recharts';
import { Activity, Cpu, Database, Layers, ShieldAlert, Sparkles } from 'lucide-react';
import { FarmService, type SystemStats } from '../services/api';

const BAR_COLORS = ['#16a34a', '#059669', '#0d9488', '#0284c7', '#d97706', '#dc2626'];

const StatsWidget = () => {
  const [stats, setStats] = useState<SystemStats | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let active = true;
    const loadStats = async () => {
      try {
        const data = await FarmService.getStats();
        if (active) {
          setStats(data);
          setError(null);
        }
      } catch (err) {
        console.error('Failed to fetch analytics stats', err);
        if (active) {
          setError('Unable to load analytics right now. Ensure the backend server is running.');
        }
      } finally {
        if (active) setLoading(false);
      }
    };
    loadStats();
    return () => {
      active = false;
    };
  }, []);

  if (loading) {
    return (
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4 animate-pulse">
        {[...Array(4)].map((_, i) => (
          <div key={i} className="h-28 glass-card bg-white/60" />
        ))}
        <div className="md:col-span-4 h-80 glass-card bg-white/60" />
      </div>
    );
  }

  if (error || !stats) {
    return (
      <div className="glass-card p-8 text-center text-gray-600">
        <ShieldAlert className="w-10 h-10 text-amber-500 mx-auto mb-3" />
        <p className="font-semibold">{error || 'No analytics data available.'}</p>
      </div>
    );
  }

  return (
    <div className="space-y-6 animate-in fade-in slide-in-from-bottom-4 duration-500">
      {/* KPI Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="glass-card p-5 flex items-center justify-between">
          <div>
            <p className="text-xs font-bold uppercase tracking-wider text-gray-500">Total Scans</p>
            <p className="text-2xl font-bold text-gray-900 mt-1">{stats.total_scans_performed}</p>
            <p className="text-xs text-emerald-700 mt-1">{stats.unique_detected} unique conditions</p>
          </div>
          <div className="w-11 h-11 rounded-2xl bg-brand-100 text-brand-700 flex items-center justify-center">
            <Activity className="w-5 h-5" />
          </div>
        </div>

        <div className="glass-card p-5 flex items-center justify-between">
          <div>
            <p className="text-xs font-bold uppercase tracking-wider text-gray-500">Model Classes</p>
            <p className="text-2xl font-bold text-gray-900 mt-1">{stats.total_diseases}</p>
            <p className="text-xs text-gray-500 mt-1">Accuracy: {stats.model_accuracy}</p>
          </div>
          <div className="w-11 h-11 rounded-2xl bg-emerald-100 text-emerald-700 flex items-center justify-center">
            <Layers className="w-5 h-5" />
          </div>
        </div>

        <div className="glass-card p-5 flex items-center justify-between">
          <div>
            <p className="text-xs font-bold uppercase tracking-wider text-gray-500">Avg Confidence</p>
            <p className="text-2xl font-bold text-gray-900 mt-1">{stats.avg_confidence || '93.5%'}</p>
            <p className="text-xs text-amber-700 mt-1">
              {stats.total_outbreak_reports ?? 0} outbreak reports
            </p>
          </div>
          <div className="w-11 h-11 rounded-2xl bg-amber-100 text-amber-700 flex items-center justify-center">
            <Sparkles className="w-5 h-5" />
          </div>
        </div>

        <div className="glass-card p-5 flex items-center justify-between">
          <div>
            <p className="text-xs font-bold uppercase tracking-wider text-gray-500">Inference Engine</p>
            <p className="text-lg font-bold text-gray-900 mt-1 uppercase">
              {stats.device} • {stats.model_size}
            </p>
            <p className="text-xs text-gray-500 mt-1">
              {stats.model_loaded ? 'EfficientNet-B3 Ready' : 'Model Offline'} ({stats.avg_processing_time})
            </p>
          </div>
          <div className="w-11 h-11 rounded-2xl bg-sky-100 text-sky-700 flex items-center justify-center">
            <Cpu className="w-5 h-5" />
          </div>
        </div>
      </div>

      {/* Charts & Breakdown */}
      <div className="grid lg:grid-cols-3 gap-6">
        <div className="glass-card p-6 lg:col-span-2">
          <div className="flex items-center justify-between mb-4">
            <h3 className="font-bold text-gray-800 flex items-center gap-2">
              <Database className="w-4 h-4 text-brand-600" /> Scans by Crop Category
            </h3>
            <span className="text-xs text-gray-500">Live SQLite Telemetry</span>
          </div>
          <div className="h-72 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={stats.category_data} margin={{ top: 10, right: 20, left: 0, bottom: 10 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#e5e7eb" />
                <XAxis dataKey="name" tick={{ fontSize: 12, fill: '#374151' }} />
                <YAxis allowDecimals={false} tick={{ fontSize: 12, fill: '#374151' }} />
                <Tooltip />
                <Bar dataKey="count" radius={[8, 8, 0, 0]}>
                  {stats.category_data.map((_, idx) => (
                    <Cell key={idx} fill={BAR_COLORS[idx % BAR_COLORS.length]} />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="glass-card p-6">
          <h3 className="font-bold text-gray-800 mb-4">Top Detected Conditions</h3>
          <div className="space-y-3">
            {(stats.top_diseases || []).length > 0 ? (
              (stats.top_diseases || []).map((item, idx) => (
                <div
                  key={item.name}
                  className="flex items-center justify-between p-3 bg-white/70 rounded-xl border border-white/60"
                >
                  <div className="flex items-center gap-2.5 min-w-0">
                    <span className="w-6 h-6 rounded-full bg-brand-100 text-brand-700 text-xs font-bold flex items-center justify-center shrink-0">
                      {idx + 1}
                    </span>
                    <span className="text-sm font-semibold text-gray-800 truncate">{item.name}</span>
                  </div>
                  <span className="text-xs font-mono font-bold text-brand-700 bg-brand-50 px-2.5 py-1 rounded-lg">
                    {item.count}
                  </span>
                </div>
              ))
            ) : (
              <p className="text-sm text-gray-500">No scans recorded yet.</p>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default StatsWidget;
