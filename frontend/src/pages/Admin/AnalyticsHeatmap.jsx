import React, { useEffect, useState } from 'react';
import { adminAPI } from '../../services/api';
import { useIssues } from '../../context/IssueContext';
import { IssuesMap } from '../../components/IssuesMap';
import { 
  Flame, 
  MapPin, 
  Layers, 
  TrendingUp, 
  AlertOctagon, 
  ShieldCheck 
} from 'lucide-react';

export const AnalyticsHeatmap = () => {
  const { issues, kpis } = useIssues();
  const [heatmapData, setHeatmapData] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const loadHeatmap = async () => {
      try {
        const res = await adminAPI.getHeatmap();
        setHeatmapData(res.data);
      } catch (err) {
        console.error('Heatmap load error:', err);
      } finally {
        setLoading(false);
      }
    };
    loadHeatmap();
  }, []);

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-white p-6 rounded-3xl border border-slate-200 shadow-sm">
        <div>
          <div className="flex items-center gap-2">
            <Flame className="w-4 h-4 text-rose-500" />
            <span className="text-xs font-bold uppercase tracking-wider text-rose-600">
              Geospatial Intelligence & Hotspots
            </span>
          </div>
          <h1 className="text-2xl font-black text-slate-900 mt-1">
            Ward 84 Infrastructure Density Map
          </h1>
          <p className="text-xs text-slate-500 mt-1">
            Identify recurring pothole clusters, drainage clogs, and dark spots across urban sectors.
          </p>
        </div>

        <div className="flex items-center gap-3">
          <div className="flex items-center gap-1.5 text-xs text-slate-600 font-bold bg-slate-100 px-3 py-1.5 rounded-xl border border-slate-200">
            <span className="w-2.5 h-2.5 rounded-full bg-red-500"></span> Critical Zone
          </div>
          <div className="flex items-center gap-1.5 text-xs text-slate-600 font-bold bg-slate-100 px-3 py-1.5 rounded-xl border border-slate-200">
            <span className="w-2.5 h-2.5 rounded-full bg-amber-500"></span> In Progress
          </div>
          <div className="flex items-center gap-1.5 text-xs text-slate-600 font-bold bg-slate-100 px-3 py-1.5 rounded-xl border border-slate-200">
            <span className="w-2.5 h-2.5 rounded-full bg-emerald-500"></span> Resolved
          </div>
        </div>
      </div>

      {/* Geospatial Map */}
      <div className="bg-white p-4 rounded-3xl border border-slate-200 shadow-sm space-y-4">
        <IssuesMap issues={issues} height="560px" zoom={14} />
      </div>

      {/* Analytics Breakdown */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="bg-white p-6 rounded-3xl border border-slate-200 shadow-sm space-y-3">
          <div className="flex items-center gap-2 text-slate-900 font-bold text-sm">
            <AlertOctagon className="w-4 h-4 text-rose-500" />
            <span>High-Frequency Complaint Zones</span>
          </div>
          <div className="space-y-2 text-xs">
            <div className="flex justify-between items-center p-2 rounded-xl bg-slate-50">
              <span className="font-semibold text-slate-700">100 Feet Road Corridor</span>
              <span className="px-2 py-0.5 rounded bg-rose-100 text-rose-700 font-bold">3 Issues (Potholes)</span>
            </div>
            <div className="flex justify-between items-center p-2 rounded-xl bg-slate-50">
              <span className="font-semibold text-slate-700">CMH Road 5th Cross</span>
              <span className="px-2 py-0.5 rounded bg-amber-100 text-amber-700 font-bold">1 Issue (Lighting)</span>
            </div>
            <div className="flex justify-between items-center p-2 rounded-xl bg-slate-50">
              <span className="font-semibold text-slate-700">Old Airport Road Jn</span>
              <span className="px-2 py-0.5 rounded bg-red-100 text-red-700 font-bold">1 Major Water Leak</span>
            </div>
          </div>
        </div>

        <div className="bg-white p-6 rounded-3xl border border-slate-200 shadow-sm space-y-3">
          <div className="flex items-center gap-2 text-slate-900 font-bold text-sm">
            <Layers className="w-4 h-4 text-brand-600" />
            <span>Department Volume Distribution</span>
          </div>
          <div className="space-y-2 text-xs">
            {kpis?.categoryCount && Object.entries(kpis.categoryCount).map(([cat, count]) => (
              <div key={cat} className="flex justify-between items-center p-2 rounded-xl bg-slate-50">
                <span className="font-semibold text-slate-700">{cat}</span>
                <span className="font-bold text-slate-900 font-mono">{count} complaints</span>
              </div>
            ))}
          </div>
        </div>

        <div className="bg-white p-6 rounded-3xl border border-slate-200 shadow-sm space-y-3">
          <div className="flex items-center gap-2 text-slate-900 font-bold text-sm">
            <ShieldCheck className="w-4 h-4 text-emerald-600" />
            <span>Zonal SLA Benchmark</span>
          </div>
          <div className="space-y-3 text-xs text-slate-600">
            <p>
              Average resolution turnaround in Ward 84 is currently <strong className="text-slate-900 font-mono">11.4 hours</strong> against the mandated 24-hour limit.
            </p>
            <div className="p-3 bg-emerald-50 rounded-2xl border border-emerald-200 text-emerald-800 font-medium">
              ✨ 92% of citizen complaints verified and rated 4+ stars.
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
